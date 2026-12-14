package com.citymart.dto;

public record RegisterResponse(

        Long id,
        String publicId,
        String name,
        String email,
        String role,
        String message

) {
}