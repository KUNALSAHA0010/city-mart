
package com.citymart.service;

import com.citymart.dto.StoreResponse;
import com.citymart.entity.Store;
import com.citymart.repository.StoreRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class AdminStoreService {

    private final StoreRepository storeRepository;

    public AdminStoreService(StoreRepository storeRepository) {
        this.storeRepository = storeRepository;
    }

    // ==========================================
    // VIEW ALL STORES
    // ==========================================

    public List<StoreResponse> getAllStores() {

        return storeRepository.findAll()
                .stream()
                .map(store -> convertToResponse(
                        store,
                        "Store details"
                ))
                .toList();
    }

    // ==========================================
    // VIEW STORE BY ID
    // ==========================================

    public StoreResponse getStoreById(Long storeId) {

        Store store = storeRepository.findById(storeId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Store not found."
                ));

        return convertToResponse(
                store,
                "Store details retrieved successfully."
        );
    }

    // ==========================================
    // CONVERT STORE ENTITY TO RESPONSE
    // ==========================================

    private StoreResponse convertToResponse(
            Store store,
            String message) {

        return new StoreResponse(
                store.getId(),
                store.getPublicId(),
                store.getStoreName(),
                store.getDescription(),
                store.getPhoneNumber(),
                store.getAddress(),
                store.getCity(),
                store.getState(),
                store.getPostalCode(),
                store.getCountry(),
                store.getCategory().getId(),
                store.getCategory().getName(),
                store.getLogoUrl(),
                store.getCoverImageUrl(),
                store.getStatus(),
                store.isBasicSetupCompleted(),

                // Owner information
                store.getOwner().getId(),
                store.getOwner().getPublicId(),
                store.getOwner().getName(),
                store.getOwner().getEmail(),

                store.getCreatedAt(),
                message,
                store.getLatitude(),
                store.getLongitude(),
                null,
                store.getStoreEmail(),
                store.getImage1Url(),
                store.getImage2Url(),
                store.getImage3Url(),
                store.getImage4Url()
        );
    }
}
