
package com.citymart.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CategoryModuleRequest(

        @NotBlank(message = "Module key is required")
        @Size(max = 80)
        String moduleKey,

        @NotBlank(message = "Module name is required")
        @Size(max = 120)
        String moduleName,

        @Size(max = 500)
        String description,

        @NotNull(message = "Required status must be specified")
        Boolean required,

        @NotNull(message = "Active status must be specified")
        Boolean active,

        @NotNull(message = "Display order must be specified")
        Integer displayOrder

) {}

