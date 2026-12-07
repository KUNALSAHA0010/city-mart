
package com.citymart.service;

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

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // CUSTOMER AND SHOP OWNER REGISTRATION

    public RegisterResponse register(RegisterRequest request) {

        String email = request.email().trim().toLowerCase();

        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException(
                "Email is already registered"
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

        if (request.role() == UserRole.ADMIN) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Admin registration is not allowed."
            );
        }
        
        AppUser savedUser = userRepository.save(user);

        return new RegisterResponse(
            savedUser.getId(),
            savedUser.getName(),
            savedUser.getEmail(),
            savedUser.getRole().name(),
            "Registration successful!"
        );
    }

    // CUSTOMER AND SHOP OWNER LOGIN

    public LoginResponse login(LoginRequest request) {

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

        String token = jwtService.generateToken(user);

        return new LoginResponse(
            user.getId(),
            user.getName(),
            user.getEmail(),
            user.getRole().name(),
            token,
            "Login successful!"
        );
    }
}
