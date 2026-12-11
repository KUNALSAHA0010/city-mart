
package com.citymart.dto;

import java.time.LocalDateTime;

public record ShopOwnerProfileResponse(
        Long userId,
        String name,
        String email,
        String phoneNumber,
        String profileImageUrl,
        String address,
        String city,
        String state,
        String postalCode,
        String country,
        String idType,
        String verificationStatus,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
