
package com.citymart.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ProductResponse(

    Long id,

    Long storeId,

    String productName,

    String description,

    BigDecimal price,

    String imageUrl,

    Boolean available,

    LocalDateTime createdAt,

    LocalDateTime updatedAt

) {
}
