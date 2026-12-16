
package com.citymart.security;

import com.citymart.entity.AppUser;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;

@Service
public class JwtService {

    private final SecretKey key;
    private final long expiration;

    public JwtService(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.expiration}") long expiration) {

        this.key = Keys.hmacShaKeyFor(
            Decoders.BASE64.decode(secret)
        );

        this.expiration = expiration;
    }

    // GENERATE JWT WITH BROWSER SESSION ID

    public String generateToken(
            AppUser user,
            String browserSessionId) {

        Date now = new Date();

        return Jwts.builder()
            .subject(user.getEmail())
            .claim("role", user.getRole().name())
            .claim("browserSessionId", browserSessionId)
            .issuedAt(now)
            .expiration(new Date(now.getTime() + expiration))
            .signWith(key)
            .compact();
    }

    // EXTRACT EMAIL

    public String extractEmail(String token) {

        return extractClaims(token).getSubject();
    }

    // EXTRACT BROWSER SESSION ID

    public String extractBrowserSessionId(String token) {

        return extractClaims(token)
            .get("browserSessionId", String.class);
    }

    // VALIDATE JWT AND BROWSER SESSION

    public boolean isTokenValid(
            String token,
            String browserSessionId) {

        try {

            Claims claims = extractClaims(token);

            String tokenBrowserSessionId =
                claims.get("browserSessionId", String.class);

            return claims.getSubject() != null
                && claims.getExpiration() != null
                && claims.getExpiration().after(new Date())
                && browserSessionId != null
                && !browserSessionId.isBlank()
                && browserSessionId.equals(tokenBrowserSessionId);

        } catch (Exception exception) {

            return false;
        }
    }

    // EXTRACT JWT CLAIMS

    private Claims extractClaims(String token) {

        return Jwts.parser()
            .verifyWith(key)
            .build()
            .parseSignedClaims(token)
            .getPayload();
    }
}
