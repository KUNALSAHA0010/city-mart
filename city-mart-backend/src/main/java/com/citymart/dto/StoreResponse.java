
package com.citymart.dto;

import com.citymart.entity.StoreStatus;

import java.time.LocalDateTime;

public record StoreResponse(

        // Internal database ID
        Long id,

        // Public store ID
        String storePublicId,

        String storeName,

        String description,

        String phoneNumber,

        String address,

        String city,

        String state,

        String postalCode,

        String country,

        Long categoryId,

        String categoryName,

        String logoUrl,

        String coverImageUrl,

        StoreStatus status,

        boolean basicSetupCompleted,

        // Internal owner database ID
        Long ownerId,

        // Public owner ID
        String ownerPublicId,

        // Owner information
        String ownerName,

        String ownerEmail,

        LocalDateTime createdAt,

        String message,

        Double latitude,

        Double longitude,

        Double distanceKm,

        String storeEmail,

        String image1Url,

        String image2Url,

        String image3Url,

        String image4Url

) {}
