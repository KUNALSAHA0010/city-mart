
package com.citymart.dto;

public record StoreImageUploadResponse(
        Long storeId,
        String imageType,
        String imageUrl,
        String publicId,
        String message
) {}
