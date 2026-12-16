
package com.citymart.service;

import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.citymart.dto.LoginRequest;
import com.citymart.dto.LoginResponse;
import com.citymart.dto.RegisterRequest;
import com.citymart.dto.RegisterResponse;
import com.citymart.entity.AppUser;
import com.citymart.entity.UserRole;
import com.citymart.repository.UserRepository;
import com.citymart.security.JwtService;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final PublicIdGenerator publicIdGenerator;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            PublicIdGenerator publicIdGenerator) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.publicIdGenerator = publicIdGenerator;
    }

    // CUSTOMER AND SHOP OWNER REGISTRATION

    public RegisterResponse register(RegisterRequest request) {

        String email = request.email().trim().toLowerCase();

        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException(
                "Email is already registered"
            );
        }

        if (request.role() == null ||
            request.role() == UserRole.ADMIN) {

            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Only customer and shop owner registration is allowed."
            );
        }

        AppUser user = new AppUser();

        user.setName(request.name().trim());
        user.setEmail(email);

        user.setPassword(
            passwordEncoder.encode(request.password())
        );

        user.setPhoneNumber(request.phoneNumber());
        user.setRole(request.role());

        user.setPublicId(
            publicIdGenerator.generate(request.role())
        );

        AppUser savedUser = userRepository.save(user);

        return new RegisterResponse(
            savedUser.getId(),
            savedUser.getPublicId(),
            savedUser.getName(),
            savedUser.getEmail(),
            savedUser.getRole().name(),
            "Registration successful!"
        );
    }

    // LOGIN

    public LoginResponse login(
            LoginRequest request,
            String browserSessionId) {

        if (browserSessionId == null ||
            browserSessionId.isBlank()) {

            throw new IllegalArgumentException(
                "Browser session is required."
            );
        }

        String email = request.email().trim().toLowerCase();

        AppUser user = userRepository.findByEmail(email);

        if (user == null ||
            !passwordEncoder.matches(
                request.password(),
                user.getPassword()
            )) {

            throw new IllegalArgumentException(
                "Invalid email or password"
            );
        }

        // Register this browser as the user's active browser.
        user.setActiveBrowserSessionId(browserSessionId);

        user = userRepository.save(user);

        // Generate JWT containing the browser session ID.
        String token = jwtService.generateToken(
            user,
            browserSessionId
        );

        return new LoginResponse(
            user.getId(),
            user.getPublicId(),
            user.getName(),
            user.getEmail(),
            user.getRole().name(),
            token,
            "Login successful!"
        );
    }

    // LOGOUT

    public void logout(
            String email,
            String browserSessionId) {

        if (email == null || browserSessionId == null) {
            return;
        }

        AppUser user = userRepository.findByEmail(
            email.trim().toLowerCase()
        );

        if (user == null) {
            return;
        }

        // Clear only this account's session.
        // Do not affect other accounts in the same browser.
        if (Objects.equals(
                user.getActiveBrowserSessionId(),
                browserSessionId)) {

            user.setActiveBrowserSessionId(null);

            userRepository.save(user);
        }
    }
}
