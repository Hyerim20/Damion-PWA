package com.damoim.participation.service;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Makes new waitlist states compatible with databases created from the legacy enum schema.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class ParticipationStatusSchemaMigration implements ApplicationRunner {
    private final JdbcTemplate jdbc;

    public ParticipationStatusSchemaMigration(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public void run(ApplicationArguments args) {
        List<String> types = jdbc.queryForList("""
                select column_type from information_schema.columns
                where table_schema=database() and table_name='participations' and column_name='status'
                """, String.class);
        if (!types.isEmpty() && types.getFirst().toLowerCase().startsWith("enum(")) {
            jdbc.execute("alter table participations modify column status varchar(20) not null");
        }
    }
}
