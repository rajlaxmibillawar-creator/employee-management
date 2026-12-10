package com.example.employee_management;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/**
 * The employee database must exist before Spring initializes JPA. Create it
 * in PostgreSQL before starting this application; a CommandLineRunner runs
 * too late to create the database it is configured to connect to.
 */
@Component
public class DatabaseCreator implements CommandLineRunner {

    @Override
    public void run(String... args) {
        // Database initialization is handled by PostgreSQL before application startup.
    }
}
