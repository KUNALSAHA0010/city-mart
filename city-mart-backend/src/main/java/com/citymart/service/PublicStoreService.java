package com.citymart.service;

import com.citymart.dto.StoreResponse;
import com.citymart.entity.Store;
import com.citymart.entity.StoreStatus;
import com.citymart.repository.StoreRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class PublicStoreService {

    private final StoreRepository storeRepository;

    public PublicStoreService(StoreRepository storeRepository) {
        this.storeRepository = storeRepository;
    }

    public List<StoreResponse> getApprovedStores() {
        return storeRepository.findAllByStatus(StoreStatus.APPROVED)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public StoreResponse getApprovedStore(Long id) {
        Store store = storeRepository.findByIdAndStatus(
                id, StoreStatus.APPROVED
        );

        if (store == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Approved store not found"
            );
        }

        return mapToResponse(store);
    }

    private StoreResponse mapToResponse(Store store) {
        return new StoreResponse(
                store.getId(),
                store.getStoreName(),
                store.getDescription(),
                store.getPhoneNumber(),
                store.getAddress(),
                store.getCity(),
                store.getState(),
                store.getPostalCode(),
                store.getLogoUrl(),
                store.getCoverImageUrl(),
                store.getStatus(),
                store.getOwner().getId(),
                store.getCreatedAt(),
                "Store details retrieved successfully"
        );
    }
}