
package com.citymart.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record StoreRequest(

        @NotBlank(message = "Store name is required")
        @Size(max = 150, message = "Store name cannot exceed 150 characters")
        String storeName,

        @Size(max = 1000, message = "Description cannot exceed 1000 characters")
        String description,

        @Size(max = 20)
        String phoneNumber,

        @Size(max = 255)
        String address,

        @Size(max = 100)
        String city,

        @Size(max = 100)
        String state,

        @Size(max = 15)
        String postalCode

) {}
