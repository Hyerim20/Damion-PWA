package com.damoim;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@org.springframework.scheduling.annotation.EnableScheduling
@SpringBootApplication
public class DamoimApplication {
    public static void main(String[] args) {
        SpringApplication.run(DamoimApplication.class, args);
    }
}
