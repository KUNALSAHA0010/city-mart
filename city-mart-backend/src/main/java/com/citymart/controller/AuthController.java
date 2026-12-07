
package com.citymart.controller;

import com.citymart.dto.RegisterRequest;
import com.citymart.dto.RegisterResponse;
import com.citymart.dto.LoginRequest;
import com.citymart.dto.LoginResponse;

import com.citymart.service.AuthService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    // REGISTRATION API

    @PostMapping("/register")
    public ResponseEntity<?> register(
            @Valid @RequestBody RegisterRequest request) {

        try {

            RegisterResponse response =
                authService.register(request);

            return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);

        } catch (IllegalArgumentException exception) {

            return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(Map.of(
                    "message",
                    exception.getMessage()
                ));
        }
    }

    // LOGIN API

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @Valid @RequestBody LoginRequest request) {

        try {

            LoginResponse response =
                authService.login(request);

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException exception) {

            return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(Map.of(
                    "message",
                    exception.getMessage()
                ));
        }
    }
}
