
package com.citymart.dto;

import java.time.LocalDateTime;

public record CustomerResponse(

        Long id,
        String publicId,
        String name,
        String email,
        String phoneNumber,
        LocalDateTime registeredAt

) {}
