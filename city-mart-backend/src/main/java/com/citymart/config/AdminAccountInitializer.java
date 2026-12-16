
package com.citymart.config;

import com.citymart.entity.AppUser;
import com.citymart.entity.UserRole;
import com.citymart.repository.UserRepository;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.io.Console;
import java.nio.charset.StandardCharsets;
import java.util.Scanner;

@Component
public class AdminAccountInitializer implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminAccountInitializer(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {

        // Check whether an administrator already exists.
        if (userRepository.existsByRole(UserRole.ADMIN)) {
            System.out.println(
                    "City Mart administrator already exists. Skipping setup."
            );
            return;
        }

        System.out.println("\n==================================");
        System.out.println("   CITY MART ADMIN INITIAL SETUP");
        System.out.println("==================================");

        Console console = System.console();
        Scanner scanner = null;

        String email;
        String password;

        try {
            if (console != null) {
                email = console.readLine("Enter Admin Email: ");
                char[] passwordChars =
                        console.readPassword("Enter Admin Password: ");

                password = passwordChars == null
                        ? ""
                        : new String(passwordChars);

                java.util.Arrays.fill(passwordChars == null
                        ? new char[0] : passwordChars, '\0');

            } else {
                // Fallback for IDE consoles where System.console() is null.
                scanner = new Scanner(System.in);

                System.out.print("Enter Admin Email: ");
                email = scanner.nextLine();

                System.out.print("Enter Admin Password: ");
                password = scanner.nextLine();

                System.out.println(
                        "Note: Password input may be visible in this console."
                );
            }

        } catch (Exception e) {
            throw new IllegalStateException(
                    "Unable to read admin credentials.", e
            );
        }

        email = email == null ? "" : email.trim().toLowerCase();

        if (email.isBlank() || !email.contains("@")) {
            throw new IllegalStateException(
                    "Please enter a valid admin email."
            );
        }

        if (password == null || password.length() < 12
                || password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new IllegalStateException(
                    "Admin password must be at least 12 characters "
                    + "and no more than 72 UTF-8 bytes."
            );
        }

        // Prevent using an email already registered to another role.
        AppUser existingUser = userRepository.findByEmail(email);

        if (existingUser != null) {
            throw new IllegalStateException(
                    "This email already belongs to another account."
            );
        }

        AppUser admin = new AppUser();
        admin.setName("City Mart Administrator");
        admin.setEmail(email);
        admin.setPassword(passwordEncoder.encode(password));
        admin.setRole(UserRole.ADMIN);

        userRepository.save(admin);

        System.out.println(
                "\nCity Mart administrator account created successfully."
        );
        System.out.println("Backend startup can continue.");
    }
}
