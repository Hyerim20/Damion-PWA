package com.damoim.global.config;

import com.damoim.auth.security.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {
    @Bean
    org.springframework.boot.web.servlet.FilterRegistrationBean<JwtAuthenticationFilter> jwtRegistration(JwtAuthenticationFilter filter) {
        var bean = new org.springframework.boot.web.servlet.FilterRegistrationBean<>(filter);
        bean.setEnabled(false);
        return bean;
    }

    @Bean
    org.springframework.boot.web.servlet.FilterRegistrationBean<com.damoim.traffic.TrafficGate> trafficRegistration(com.damoim.traffic.TrafficGate gate) {
        var bean = new org.springframework.boot.web.servlet.FilterRegistrationBean<>(gate);
        bean.setEnabled(false);
        return bean;
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, JwtAuthenticationFilter jwtFilter, com.damoim.traffic.TrafficGate trafficGate) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .cors(Customizer.withDefaults())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(ex -> ex.authenticationEntryPoint((request, response, authException) -> response.sendError(401)))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/auth/**", "/actuator/**", "/ws", "/ws/**", "/api/sync/**").permitAll()
                        .requestMatchers("/api/surveys/responses/**").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/surveys/*/responses").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/events/**", "/api/notices/**", "/api/calendar/**", "/api/surveys/**", "/api/spending/**").permitAll()
                        .requestMatchers("/api/chat/**", "/api/chatbot/**", "/api/payments/**", "/api/queue/**").authenticated()
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        .requestMatchers("/api/users/**", "/api/favorites/**", "/api/participations/**", "/api/notifications/**").authenticated()
                        .anyRequest().permitAll()
                )
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
                .addFilterAfter(trafficGate, JwtAuthenticationFilter.class);
        return http.build();
    }
}
