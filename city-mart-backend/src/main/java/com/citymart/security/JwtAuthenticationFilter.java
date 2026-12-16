
package com.citymart.security;

import com.citymart.entity.AppUser;
import com.citymart.repository.UserRepository;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final String COOKIE_NAME =
        "CM_BROWSER_SESSION";

    private final JwtService jwtService;
    private final UserRepository userRepository;

    public JwtAuthenticationFilter(
            JwtService jwtService,
            UserRepository userRepository) {

        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String authHeader =
            request.getHeader("Authorization");

        if (authHeader == null ||
            !authHeader.startsWith("Bearer ")) {

            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7);
        String browserSessionId =
            getBrowserSessionId(request);

        try {

            // Browser cookie is mandatory.
            if (browserSessionId == null ||
                browserSessionId.isBlank()) {

                SecurityContextHolder.clearContext();

                filterChain.doFilter(request, response);
                return;
            }

            // Validate JWT and its browser session ID.
            if (SecurityContextHolder.getContext()
                    .getAuthentication() == null
                    && jwtService.isTokenValid(
                        token,
                        browserSessionId
                    )) {

                String email =
                    jwtService.extractEmail(token);

                AppUser user =
                    userRepository.findByEmail(email);

                // Confirm that this browser is still
                // the active browser for this account.
                if (user != null &&
                    user.getActiveBrowserSessionId() != null &&
                    browserSessionId.equals(
                        user.getActiveBrowserSessionId()
                    )) {

                    String role = user.getRole().name();

                    UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(
                            user.getEmail(),
                            null,
                            List.of(
                                new SimpleGrantedAuthority(
                                    "ROLE_" + role
                                )
                            )
                        );

                    SecurityContextHolder.getContext()
                        .setAuthentication(authentication);

                } else {

                    SecurityContextHolder.clearContext();
                }

            } else {

                SecurityContextHolder.clearContext();
            }

        } catch (Exception exception) {

            SecurityContextHolder.clearContext();
        }

        filterChain.doFilter(request, response);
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
}
