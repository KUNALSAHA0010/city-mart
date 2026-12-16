
package com.citymart.dto;

import com.citymart.entity.ShopOwnerVerificationStatus;
import java.time.LocalDateTime;

public record ShopOwnerProfileResponse(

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
        String idType,

        boolean emailVerified,
        boolean phoneVerified,
        boolean identityDocumentUploaded,

        ShopOwnerVerificationStatus verificationStatus,
        String rejectionReason,

        LocalDateTime createdAt,
        LocalDateTime updatedAt

) {
}
