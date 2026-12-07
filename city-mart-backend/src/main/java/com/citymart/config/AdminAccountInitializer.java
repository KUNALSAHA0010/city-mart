package com.citymart.config;

import com.citymart.entity.AppUser;
import com.citymart.entity.UserRole;
import com.citymart.repository.UserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminAccountInitializer implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${CITYMART_ADMIN_EMAIL:}")
    private String adminEmail;

    @Value("${CITYMART_ADMIN_PASSWORD:}")
    private String adminPassword;

    public AdminAccountInitializer(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {

        if (adminEmail == null || adminEmail.isBlank()
                || adminPassword == null || adminPassword.isBlank()) {
            throw new IllegalStateException(
                    "Admin email and password environment variables are required."
            );
        }

        adminEmail = adminEmail.trim().toLowerCase();

        if (adminPassword.length() < 12
                || adminPassword.getBytes(
                        java.nio.charset.StandardCharsets.UTF_8).length > 72) {
            throw new IllegalStateException(
                    "Admin password must be at least 12 characters and no more than 72 UTF-8 bytes."
            );
        }

        AppUser existingUser = userRepository.findByEmail(adminEmail);

        if (existingUser != null) {
            if (existingUser.getRole() != UserRole.ADMIN) {
                throw new IllegalStateException(
                        "The configured admin email already belongs to a non-admin account."
                );
            }

            System.out.println("City Mart administrator account already exists.");
            return;
        }

        AppUser admin = new AppUser();
        admin.setName("City Mart Administrator");
        admin.setEmail(adminEmail);
        admin.setPassword(passwordEncoder.encode(adminPassword));
        admin.setRole(UserRole.ADMIN);

        userRepository.save(admin);

        System.out.println("City Mart administrator account created successfully.");
    }
}