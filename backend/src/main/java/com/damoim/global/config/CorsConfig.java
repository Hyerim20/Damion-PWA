package com.damoim.global.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;
import java.util.ArrayList;

@Configuration
public class CorsConfig {
    @Bean
    public CorsConfigurationSource corsConfigurationSource(@org.springframework.beans.factory.annotation.Value("${damoim.public-base-url:http://localhost:8090}") String publicBase,
                                                           @org.springframework.beans.factory.annotation.Value("${damoim.quick-tunnel-enabled:false}") boolean quickTunnelEnabled) {
        CorsConfiguration configuration = new CorsConfiguration();
        var origins = new ArrayList<>(List.of("http://localhost:*", "http://127.0.0.1:*", publicBase));
        if (quickTunnelEnabled) origins.add("https://*.trycloudflare.com");
        configuration.setAllowedOriginPatterns(origins);
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
