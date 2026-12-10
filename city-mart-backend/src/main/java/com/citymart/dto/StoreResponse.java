
package com.citymart.dto;

import com.citymart.entity.StoreStatus;
import java.time.LocalDateTime;

public record StoreResponse(

        Long id,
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
        Long ownerId,
        LocalDateTime createdAt,
        String message,
        Double latitude,
        Double longitude,
        Double distanceKm

) {}
