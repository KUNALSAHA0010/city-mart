
package com.citymart.controller;

import java.util.Map;
import java.util.UUID;

import com.citymart.dto.RegisterRequest;
import com.citymart.dto.RegisterResponse;
import com.citymart.dto.LoginRequest;
import com.citymart.dto.LoginResponse;
import com.citymart.service.AuthService;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final String COOKIE_NAME =
        "CM_BROWSER_SESSION";

    private final AuthService authService;

    @Value("${app.cookie.secure:false}")
    private boolean secureCookie;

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

    // INITIALIZE OR REUSE BROWSER SESSION

    @PostMapping("/browser-session")
    public ResponseEntity<Void> initializeBrowserSession(
            HttpServletRequest request) {

        String browserSessionId =
            getBrowserSessionId(request);

        if (browserSessionId == null) {
            browserSessionId = UUID.randomUUID().toString();
        }

        ResponseCookie cookie = createBrowserCookie(
            browserSessionId
        );

        return ResponseEntity
            .noContent()
            .header(
                HttpHeaders.SET_COOKIE,
                cookie.toString()
            )
            .build();
    }

    // LOGIN API

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest) {

        String browserSessionId =
            getBrowserSessionId(httpRequest);

        if (browserSessionId == null) {
            browserSessionId = UUID.randomUUID().toString();
        }

        try {

            LoginResponse response =
                authService.login(
                    request,
                    browserSessionId
                );

            ResponseCookie cookie = createBrowserCookie(
                browserSessionId
            );

            return ResponseEntity
                .ok()
                .header(
                    HttpHeaders.SET_COOKIE,
                    cookie.toString()
                )
                .body(response);

        } catch (IllegalArgumentException exception) {

            return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(Map.of(
                    "message",
                    exception.getMessage()
                ));
        }
    }

    // LOGOUT API

    @PostMapping("/logout")
    public ResponseEntity<?> logout(
            Authentication authentication,
            HttpServletRequest request) {

        if (authentication == null ||
            !authentication.isAuthenticated()) {

            return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(Map.of(
                    "message",
                    "You are not logged in."
                ));
        }

        String browserSessionId =
            getBrowserSessionId(request);

        if (browserSessionId == null) {
            return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(Map.of(
                    "message",
                    "Browser session not found."
                ));
        }

        authService.logout(
            authentication.getName(),
            browserSessionId
        );

        // Do NOT clear the shared browser cookie here.
        // Other accounts in this browser may still be logged in.

        return ResponseEntity.ok(
            Map.of("message", "Logout successful!")
        );
    }

    // READ BROWSER SESSION COOKIE

    private String getBrowserSessionId(
            HttpServletRequest request) {

        Cookie[] cookies = request.getCookies();

        if (cookies == null) {
            return null;
        }

        for (Cookie cookie : cookies) {

            if (COOKIE_NAME.equals(cookie.getName())) {

                String value = cookie.getValue();

                if (value != null && !value.isBlank()) {
                    return value;
                }
            }
        }

        return null;
    }

    // CREATE HTTP-ONLY SESSION COOKIE

    private ResponseCookie createBrowserCookie(
            String browserSessionId) {

        return ResponseCookie
            .from(COOKIE_NAME, browserSessionId)
            .httpOnly(true)
            .secure(secureCookie)
            .path("/")
            .sameSite("Lax")
            .build();
    }
}
