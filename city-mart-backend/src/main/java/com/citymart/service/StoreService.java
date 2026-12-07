package com.citymart.service;

import com.citymart.dto.StoreRequest;
import com.citymart.dto.StoreResponse;
import com.citymart.entity.AppUser;
import com.citymart.entity.Store;
import com.citymart.entity.StoreStatus;
import com.citymart.entity.UserRole;
import com.citymart.repository.StoreRepository;
import com.citymart.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class StoreService {

    private final StoreRepository storeRepository;
    private final UserRepository userRepository;

    public StoreService(StoreRepository storeRepository,
                        UserRepository userRepository) {
        this.storeRepository = storeRepository;
        this.userRepository = userRepository;
    }

    public StoreResponse createStore(StoreRequest request,
                                     Authentication authentication) {

        AppUser owner = getAuthenticatedOwner(authentication);

        Store store = new Store();

        store.setStoreName(request.storeName());
        store.setDescription(request.description());
        store.setPhoneNumber(request.phoneNumber());
        store.setAddress(request.address());
        store.setCity(request.city());
        store.setState(request.state());
        store.setPostalCode(request.postalCode());

        store.setOwner(owner);
        store.setStatus(StoreStatus.PENDING);

        Store savedStore = storeRepository.save(store);

        return convertToResponse(
                savedStore,
                "Store created successfully. Waiting for admin approval."
        );
    }

    public List<StoreResponse> getMyStores(Authentication authentication) {

        AppUser owner = getAuthenticatedOwner(authentication);

        return storeRepository.findAllByOwner_Id(owner.getId())
                .stream()
                .map(store -> convertToResponse(store, "Store details"))
                .toList();
    }

    public StoreResponse getMyStore(Long storeId,
                                    Authentication authentication) {

        AppUser owner = getAuthenticatedOwner(authentication);

        Store store = storeRepository.findByIdAndOwner_Id(
                storeId, owner.getId()
        );

        if (store == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Store not found."
            );
        }

        return convertToResponse(store, "Store details");
    }

    private AppUser getAuthenticatedOwner(Authentication authentication) {

        AppUser user = userRepository.findByEmail(authentication.getName());

        if (user == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User not found."
            );
        }

        if (user.getRole() != UserRole.SHOP_OWNER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only shop owners can manage stores."
            );
        }

        return user;
    }

    private StoreResponse convertToResponse(Store store, String message) {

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
                message
        );
    }
}