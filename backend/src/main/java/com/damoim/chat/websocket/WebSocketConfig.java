package com.damoim.chat.websocket;

import com.damoim.auth.security.JwtTokenProvider;
import io.jsonwebtoken.Claims;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

import java.util.List;
import java.util.ArrayList;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {
    @org.springframework.beans.factory.annotation.Value("${damoim.public-base-url:http://localhost:8090}")
    private String publicBase;
    @org.springframework.beans.factory.annotation.Value("${damoim.quick-tunnel-enabled:false}")
    private boolean quickTunnelEnabled;
    private final JwtTokenProvider jwt;
    private final com.damoim.chat.service.ChatService chats;
    private final org.springframework.data.redis.core.StringRedisTemplate redis;

    public WebSocketConfig(JwtTokenProvider jwt, com.damoim.chat.service.ChatService chats, org.springframework.data.redis.core.StringRedisTemplate redis) {
        this.jwt = jwt;
        this.chats = chats;
        this.redis = redis;
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        registry.enableSimpleBroker("/topic");
        registry.setApplicationDestinationPrefixes("/app");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        var origins = new ArrayList<>(List.of("http://localhost:*", "http://127.0.0.1:*", publicBase));
        if (quickTunnelEnabled) origins.add("https://*.trycloudflare.com");
        registry.addEndpoint("/ws").setAllowedOriginPatterns(origins.toArray(String[]::new));
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.interceptors(new ChannelInterceptor() {
            @Override
            public Message<?> preSend(Message<?> message, MessageChannel channel) {
                StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
                if (accessor != null && StompCommand.CONNECT.equals(accessor.getCommand())) {
                    String header = accessor.getFirstNativeHeader("Authorization");
                    if (header == null || !header.startsWith("Bearer "))
                        throw new IllegalStateException("WebSocket 인증이 필요합니다.");
                    String token = header.substring(7);
                    Claims claims = jwt.parse(token);
                    if (!"access".equals(claims.get("type")) || claims.get("sid") == null || !Boolean.TRUE.equals(redis.hasKey("auth:session:" + claims.get("sid"))))
                        throw new IllegalStateException("로그인이 만료되었습니다.");
                    accessor.getSessionAttributes().put("authToken", token);
                    Long userId = Long.valueOf(claims.getSubject());
                    String role = String.valueOf(claims.get("role"));
                    accessor.setUser(new UsernamePasswordAuthenticationToken(userId, null, List.of(new SimpleGrantedAuthority("ROLE_" + role))));
                }
                if (accessor != null && (StompCommand.SUBSCRIBE.equals(accessor.getCommand()) || StompCommand.SEND.equals(accessor.getCommand()))) {
                    String token = (String) accessor.getSessionAttributes().get("authToken");
                    Claims claims = jwt.parse(token);
                    if (!Boolean.TRUE.equals(redis.hasKey("auth:session:" + claims.get("sid"))))
                        throw new IllegalStateException("로그인이 만료되었습니다.");
                    boolean admin = "ADMIN".equals(claims.get("role"));
                    String destination = accessor.getDestination();
                    if (StompCommand.SUBSCRIBE.equals(accessor.getCommand())) {
                        if ("/topic/admin/inquiries".equals(destination)) {
                            if (!admin) throw new IllegalStateException("관리자 전용입니다.");
                        } else if (destination != null && destination.matches("/topic/chat/[0-9]+")) {
                            Long conversationId = Long.valueOf(destination.substring("/topic/chat/".length()));
                            if (!chats.canAccess(conversationId, Long.valueOf(claims.getSubject()), admin))
                                throw new IllegalStateException("상담 접근 권한이 없습니다.");
                        } else throw new IllegalStateException("허용되지 않은 구독입니다.");
                    }
                }
                return message;
            }
        });
    }
}
