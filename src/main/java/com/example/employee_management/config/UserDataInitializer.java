package com.example.employee_management.config;

import com.example.employee_management.entity.AppUser;
import com.example.employee_management.repository.AppUserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class UserDataInitializer {

    @Value("${app.users.hr.password}")
    private String hrPassword;

    @Value("${app.users.manager.password}")
    private String managerPassword;

    @Bean
    public CommandLineRunner createDefaultUsers(
            AppUserRepository repository,
            PasswordEncoder passwordEncoder) {

        return args -> {

            if (!repository.existsByEmail("hr@email.com")) {

                AppUser hr = new AppUser();

                hr.setName("HR Admin");
                hr.setEmail("hr@email.com");
                hr.setPassword(passwordEncoder.encode(hrPassword));
                hr.setRole("HR");

                repository.save(hr);
            }

            if (!repository.existsByEmail("manager@email.com")) {

                AppUser manager = new AppUser();

                manager.setName("Manager");
                manager.setEmail("manager@email.com");
                manager.setPassword(passwordEncoder.encode(managerPassword));
                manager.setRole("MANAGER");

                repository.save(manager);
            }
        };
    }
}
