
package com.citymart.dto;

public record CustomerProfileRequest(
        String address,
        String city,
        String state,
        String postalCode,
        String country
) {
}
