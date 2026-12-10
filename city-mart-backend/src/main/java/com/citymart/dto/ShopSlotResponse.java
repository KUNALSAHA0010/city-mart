
package com.citymart.dto;

import com.citymart.entity.ShopSlot;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class ShopSlotResponse {

    private Long id;
    private String status;
    private BigDecimal price;
    private String currency;
    private LocalDateTime createdAt;
    private LocalDateTime usedAt;

    public ShopSlotResponse(ShopSlot slot) {
        this.id = slot.getId();
        this.status = slot.getStatus().name();
        this.price = slot.getPrice();
        this.currency = slot.getCurrency();
        this.createdAt = slot.getCreatedAt();
        this.usedAt = slot.getUsedAt();
    }

    public Long getId() {
        return id;
    }

    public String getStatus() {
        return status;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public String getCurrency() {
        return currency;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUsedAt() {
        return usedAt;
    }
}
