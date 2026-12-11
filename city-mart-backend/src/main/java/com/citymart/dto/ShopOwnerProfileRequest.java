
package com.citymart.dto;

public record ShopOwnerProfileRequest(
        String address,
        String city,
        String state,
        String postalCode,
        String country,
        String idType
) {
}
