
package com.citymart.dto;

import com.citymart.entity.ShopOwnerVerificationStatus;
import java.time.LocalDateTime;

public record AdminShopOwnerResponse(

        Long ownerId,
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
        boolean emailVerified,
        boolean phoneVerified,
        ShopOwnerVerificationStatus verificationStatus,
        LocalDateTime registeredAt

) {
}
