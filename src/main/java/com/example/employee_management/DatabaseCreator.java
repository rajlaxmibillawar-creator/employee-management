package com.example.employee_management;



import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;

    @Component
    public class DatabaseCreator implements CommandLineRunner {

        @Value("${spring.datasource.url}")
        private String url;

        @Value("${spring.datasource.username}")
        private String username;

        @Value("${spring.datasource.password}")
        private String password;

        @Override
        public void run(String... args) throws Exception {

            try (Connection connection =
                         DriverManager.getConnection(url, username, password)) {

                String checkDatabase =
                        "SELECT 1 FROM pg_database WHERE datname = ?";

                try (PreparedStatement ps =
                             connection.prepareStatement(checkDatabase)) {

                    ps.setString(1, "employee_management");

                    try (ResultSet rs = ps.executeQuery()) {

                        if (rs.next()) {
                            System.out.println("Database already exists!");
                        } else {

                            try (Statement statement =
                                         connection.createStatement()) {

                                statement.executeUpdate(
                                        "CREATE DATABASE employee_management"
                                );

                                System.out.println(
                                        "Database created successfully!"
                                );
                            }
                        }
                    }
                }
            }
        }
    }

