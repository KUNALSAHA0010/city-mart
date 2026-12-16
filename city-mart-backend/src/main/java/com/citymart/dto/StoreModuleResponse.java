
package com.citymart.dto;

import com.citymart.entity.StoreModuleStatus;

import java.time.LocalDateTime;

public record StoreModuleResponse(

        Long id,

        Long storeId,

        Long categoryModuleId,

        String moduleKey,

        String moduleName,

        String description,

        boolean required,

        StoreModuleStatus status,

        LocalDateTime completedAt,

        Integer displayOrder

) {}
