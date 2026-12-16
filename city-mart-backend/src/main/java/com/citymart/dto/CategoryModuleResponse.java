
package com.citymart.dto;

import java.time.LocalDateTime;

public record CategoryModuleResponse(

        Long id,

        Long categoryId,

        String categoryName,

        String moduleKey,

        String moduleName,

        String description,

        boolean required,

        boolean active,

        Integer displayOrder,

        LocalDateTime createdAt,

        LocalDateTime updatedAt

) {}
