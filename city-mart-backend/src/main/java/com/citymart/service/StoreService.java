
package com.citymart.service;

import com.citymart.dto.StoreRequest;
import com.citymart.dto.StoreResponse;
import com.citymart.dto.StoreImageUploadResponse;

import com.citymart.entity.AppUser;
import com.citymart.entity.ShopSlot;
import com.citymart.entity.SlotStatus;
import com.citymart.entity.Store;
import com.citymart.entity.StoreStatus;
import com.citymart.entity.UserRole;
import com.citymart.entity.Category;

import com.citymart.repository.ShopSlotRepository;
import com.citymart.repository.StoreRepository;
import com.citymart.repository.UserRepository;
import com.citymart.repository.CategoryRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class StoreService {

    private final StoreRepository storeRepository;
    private final UserRepository userRepository;
    private final ShopSlotRepository shopSlotRepository;
    private final CategoryRepository categoryRepository;
    private final CloudinaryService cloudinaryService;

    public StoreService(
            StoreRepository storeRepository,
            UserRepository userRepository,
            ShopSlotRepository shopSlotRepository,
            CategoryRepository categoryRepository,
            CloudinaryService cloudinaryService) {

        this.storeRepository = storeRepository;
        this.userRepository = userRepository;
        this.shopSlotRepository = shopSlotRepository;
        this.categoryRepository = categoryRepository;
        this.cloudinaryService = cloudinaryService;
    }

    // ==========================================
    // CREATE STORE
    // ==========================================

    @Transactional
    public StoreResponse createStore(
            StoreRequest request,
            Authentication authentication) {

        AppUser owner = getAuthenticatedOwner(authentication);

        // Validate category
        Category category = categoryRepository
                .findById(request.categoryId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Selected category does not exist."
                ));

        if (!category.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Selected category is not active."
            );
        }

        // Find an available slot belonging to this owner
        ShopSlot slot =
                shopSlotRepository
                        .findFirstByOwner_IdAndStatusOrderByCreatedAtAsc(
                                owner.getId(),
                                SlotStatus.AVAILABLE
                        );

        if (slot == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "No available shop slots. Please acquire a slot first."
            );
        }

        // Create store
        Store store = new Store();

        store.setStoreName(request.storeName());
        store.setDescription(request.description());
        store.setPhoneNumber(request.phoneNumber());
        store.setAddress(request.address());
        store.setCity(request.city());
        store.setState(request.state());
        store.setPostalCode(request.postalCode());
        store.setCountry(request.country());

        store.setOwner(owner);
        store.setCategory(category);

        // Store starts in BUILDING status.
        // No admin approval is required.
        store.setStatus(StoreStatus.BUILDING);

        // Assign purchased slot to store
        store.setSlot(slot);

        // Consume the slot immediately after successful creation
        slot.setStatus(SlotStatus.USED);
        slot.setUsedAt(LocalDateTime.now());

        shopSlotRepository.save(slot);

        // Save store
        Store savedStore = storeRepository.save(store);

        return convertToResponse(
                savedStore,
                "Store created successfully. Complete your store details."
        );
    }

    // ==========================================
    // GET ALL STORES OF LOGGED-IN OWNER
    // ==========================================

    public List<StoreResponse> getMyStores(
            Authentication authentication) {

        AppUser owner = getAuthenticatedOwner(authentication);

        return storeRepository
                .findAllByOwner_Id(owner.getId())
                .stream()
                .map(store -> convertToResponse(
                        store,
                        "Store details"
                ))
                .toList();
    }

    // ==========================================
    // GET SINGLE STORE
    // ==========================================

    public StoreResponse getMyStore(
            Long storeId,
            Authentication authentication) {

        AppUser owner = getAuthenticatedOwner(authentication);

        Store store = storeRepository.findByIdAndOwner_Id(
                storeId,
                owner.getId()
        );

        if (store == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Store not found."
            );
        }

        return convertToResponse(
                store,
                "Store details"
        );
    }

    // ==========================================
    // COMPLETE STORE
    // ==========================================

    @Transactional
    public StoreResponse completeStore(
            Long storeId,
            Authentication authentication) {

        AppUser owner = getAuthenticatedOwner(authentication);

        Store store = storeRepository.findByIdAndOwner_Id(
                storeId,
                owner.getId()
        );

        if (store == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Store not found."
            );
        }

        // Check if already completed
        if (store.getStatus() == StoreStatus.COMPLETED) {
            return convertToResponse(
                    store,
                    "Store is already completed."
            );
        }

        // Validate required store details and images
        boolean detailsComplete =
                store.getStoreName() != null &&
                !store.getStoreName().isBlank() &&

                store.getDescription() != null &&
                !store.getDescription().isBlank() &&

                store.getPhoneNumber() != null &&
                !store.getPhoneNumber().isBlank() &&

                store.getAddress() != null &&
                !store.getAddress().isBlank() &&

                store.getCity() != null &&
                !store.getCity().isBlank() &&

                store.getState() != null &&
                !store.getState().isBlank() &&

                store.getPostalCode() != null &&
                !store.getPostalCode().isBlank() &&

                store.getCountry() != null &&
                !store.getCountry().isBlank() &&

                store.getCategory() != null &&

                store.getLogoUrl() != null &&
                !store.getLogoUrl().isBlank() &&

                store.getCoverImageUrl() != null &&
                !store.getCoverImageUrl().isBlank() &&

                store.hasAllGalleryImages();

        if (!detailsComplete) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please complete all required store details and upload all required images."
            );
        }

        // Complete store without admin approval
        store.setStatus(StoreStatus.COMPLETED);

        Store completedStore = storeRepository.save(store);

        return convertToResponse(
                completedStore,
                "Congratulations! Your store is now completed and publicly visible."
        );
    }

    // ==========================================
    // AUTHENTICATED SHOP OWNER
    // ==========================================

    private AppUser getAuthenticatedOwner(
            Authentication authentication) {

        if (authentication == null ||
                authentication.getName() == null) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User is not authenticated."
            );
        }

        AppUser user = userRepository.findByEmail(
                authentication.getName()
        );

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

    // ==========================================
    // CONVERT STORE ENTITY TO RESPONSE
    // ==========================================

    private StoreResponse convertToResponse(
            Store store,
            String message) {

        return new StoreResponse(
                store.getId(),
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
                store.getOwner().getId(),
                store.getCreatedAt(),
                message,
                store.getLatitude(),
                store.getLongitude(),
                null
        );
    }

    // ==========================================
    // UPLOAD STORE IMAGES
    // ==========================================

    @Transactional
    public StoreImageUploadResponse uploadStoreImage(
            Long storeId,
            String imageType,
            MultipartFile file,
            Authentication authentication) {

        AppUser owner = getAuthenticatedOwner(authentication);

        Store store = storeRepository.findByIdAndOwner_Id(
                storeId,
                owner.getId()
        );

        if (store == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Store not found."
            );
        }

        // Validate image type
        if (!List.of(
                "logo",
                "cover",
                "image1",
                "image2",
                "image3",
                "image4"
        ).contains(imageType)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid image type."
            );
        }

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select an image to upload."
            );
        }

        try {
            Map<String, String> uploaded =
                    cloudinaryService.uploadImage(
                            file,
                            "stores/" + storeId
                    );

            String imageUrl = uploaded.get("url");

            if (imageUrl == null || imageUrl.isBlank()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "Image upload did not return a valid URL."
                );
            }

            switch (imageType) {

                case "logo" ->
                        store.setLogoUrl(imageUrl);

                case "cover" ->
                        store.setCoverImageUrl(imageUrl);

                case "image1" ->
                        store.setImage1Url(imageUrl);

                case "image2" ->
                        store.setImage2Url(imageUrl);

                case "image3" ->
                        store.setImage3Url(imageUrl);

                case "image4" ->
                        store.setImage4Url(imageUrl);
            }

            storeRepository.save(store);

            return new StoreImageUploadResponse(
                    storeId,
                    imageType,
                    imageUrl,
                    uploaded.get("publicId"),
                    "Image uploaded successfully."
            );

        } catch (IOException e) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Image upload failed."
            );
        }
    }
}
