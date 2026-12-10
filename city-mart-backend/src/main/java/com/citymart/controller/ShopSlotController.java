
package com.citymart.controller;

import com.citymart.dto.ShopSlotResponse;
import com.citymart.entity.AppUser;
import com.citymart.entity.ShopSlot;
import com.citymart.repository.UserRepository;
import com.citymart.service.ShopSlotService;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/shop-owner/slots")
public class ShopSlotController {

    private final ShopSlotService shopSlotService;
    private final UserRepository userRepository;

    public ShopSlotController(
            ShopSlotService shopSlotService,
            UserRepository userRepository
    ) {
        this.shopSlotService = shopSlotService;
        this.userRepository = userRepository;
    }

    // Acquire free slots
    @PostMapping
    public List<ShopSlotResponse> acquireSlots(
            @AuthenticationPrincipal String email,
            @RequestParam(defaultValue = "1") int quantity
    ) {

        AppUser owner = getAuthenticatedOwner(email);

        List<ShopSlot> slots =
                shopSlotService.acquireFreeSlots(owner.getId(), quantity);

        return slots.stream()
                .map(ShopSlotResponse::new)
                .toList();
    }

    // View all slots belonging to the logged-in owner
    @GetMapping("/my")
    public List<ShopSlotResponse> getMySlots(
            @AuthenticationPrincipal String email
    ) {

        AppUser owner = getAuthenticatedOwner(email);

        return shopSlotService.getOwnerSlots(owner.getId())
                .stream()
                .map(ShopSlotResponse::new)
                .toList();
    }

    // Get the authenticated shop owner
    private AppUser getAuthenticatedOwner(String email) {

        AppUser owner = userRepository.findByEmail(email);

        if (owner == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Authenticated user not found"
            );
        }

        return owner;
    }
}
