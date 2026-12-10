
package com.citymart.service;

import com.citymart.entity.AppUser;
import com.citymart.entity.ShopSlot;
import com.citymart.entity.SlotStatus;
import com.citymart.entity.UserRole;
import com.citymart.repository.ShopSlotRepository;
import com.citymart.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
public class ShopSlotService {

    private final ShopSlotRepository shopSlotRepository;
    private final UserRepository userRepository;

    public ShopSlotService(
            ShopSlotRepository shopSlotRepository,
            UserRepository userRepository
    ) {
        this.shopSlotRepository = shopSlotRepository;
        this.userRepository = userRepository;
    }

    // Acquire free shop slots
    @Transactional
    public List<ShopSlot> acquireFreeSlots(Long ownerId, int quantity) {

        if (quantity <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Slot quantity must be greater than zero"
            );
        }

        AppUser owner = userRepository.findById(ownerId).orElse(null);

        if (owner == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Shop owner not found"
            );
        }

        if (owner.getRole() != UserRole.SHOP_OWNER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only shop owners can acquire slots"
            );
        }

        List<ShopSlot> slots = new ArrayList<>();

        for (int i = 0; i < quantity; i++) {

            ShopSlot slot = new ShopSlot();

            slot.setOwner(owner);
            slot.setStatus(SlotStatus.AVAILABLE);
            slot.setPrice(BigDecimal.ZERO);
            slot.setCurrency("INR");

            slots.add(slot);
        }

        return shopSlotRepository.saveAll(slots);
    }

    // Get all slots belonging to an owner
    public List<ShopSlot> getOwnerSlots(Long ownerId) {

        return shopSlotRepository
                .findAllByOwner_IdOrderByCreatedAtDesc(ownerId);
    }

    // Count available slots
    public long getAvailableSlotCount(Long ownerId) {

        return shopSlotRepository.countByOwner_IdAndStatus(
                ownerId,
                SlotStatus.AVAILABLE
        );
    }

    // Count used slots
    public long getUsedSlotCount(Long ownerId) {

        return shopSlotRepository.countByOwner_IdAndStatus(
                ownerId,
                SlotStatus.USED
        );
    }
}
