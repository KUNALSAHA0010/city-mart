
package com.citymart.dto;

public record LoginResponse(

        Long id,
        String publicId,
        String name,
        String email,
        String role,
        String token,
        String message

) {
}
