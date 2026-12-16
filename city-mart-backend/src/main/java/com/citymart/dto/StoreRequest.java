
package com.citymart.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record StoreRequest(

        @NotBlank(message = "Store name is required")
        @Size(max = 150, message = "Store name cannot exceed 150 characters")
        String storeName,

        @NotNull(message = "Category is required")
        Long categoryId,

        @Size(max = 1000)
        String description,

        @Size(max = 20)
        String phoneNumber,

        // Optional store email address
        @Email(message = "Please enter a valid store email address")
        @Size(max = 150, message = "Store email cannot exceed 150 characters")
        String storeEmail,

        @Size(max = 255)
        String address,

        @Size(max = 100)
        String city,

        @Size(max = 100)
        String state,

        @Size(max = 15)
        String postalCode,

        @Size(max = 100)
        String country

) {}
