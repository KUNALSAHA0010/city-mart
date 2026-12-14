
package com.citymart.dto;

import java.time.LocalDateTime;

public record CustomerProfileResponse(

        Long userId,

        String publicId,

        String name,

        String email,

        String phoneNumber,

        String profileImageUrl,

        String address,

        String city,

        String state,

        String postalCode,

        String country,

        LocalDateTime createdAt,

        LocalDateTime updatedAt

) {

}
