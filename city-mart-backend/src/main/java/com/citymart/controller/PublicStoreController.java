package com.citymart.controller;

import com.citymart.dto.StoreResponse;
import com.citymart.service.PublicStoreService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stores")
@CrossOrigin(origins = "http://localhost:5173")
public class PublicStoreController {

    private final PublicStoreService publicStoreService;

    public PublicStoreController(PublicStoreService publicStoreService) {
        this.publicStoreService = publicStoreService;
    }

    @GetMapping
    public List<StoreResponse> getApprovedStores() {
        return publicStoreService.getApprovedStores();
    }

    @GetMapping("/{id}")
    public StoreResponse getApprovedStore(@PathVariable Long id) {
        return publicStoreService.getApprovedStore(id);
    }
}