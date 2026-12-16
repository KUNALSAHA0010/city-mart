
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

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class StoreService {

    private static final Logger log =
            LoggerFactory.getLogger(StoreService.class);

    private final StoreRepository storeRepository;
    private final UserRepository userRepository;
    private final ShopSlotRepository shopSlotRepository;
    private final CategoryRepository categoryRepository;
    private final CloudinaryService cloudinaryService;
    private final StoreModuleService storeModuleService;
    private final PublicIdGenerator publicIdGenerator;

    public StoreService(
            StoreRepository storeRepository,
            UserRepository userRepository,
            ShopSlotRepository shopSlotRepository,
            CategoryRepository categoryRepository,
            CloudinaryService cloudinaryService,
            StoreModuleService storeModuleService,
            PublicIdGenerator publicIdGenerator) {

        this.storeRepository = storeRepository;
        this.userRepository = userRepository;
        this.shopSlotRepository = shopSlotRepository;
        this.categoryRepository = categoryRepository;
        this.cloudinaryService = cloudinaryService;
        this.storeModuleService = storeModuleService;
        this.publicIdGenerator = publicIdGenerator;
    }

    // ==========================================
    // CREATE STORE
    // ==========================================

    @Transactional
    public StoreResponse createStore(
            StoreRequest request,
            Authentication authentication) {

        AppUser owner = getAuthenticatedOwner(authentication);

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

        // Find an available slot belonging to this owner.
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

        Store store = new Store();

        // Automatically generate an immutable public store ID.
        store.setPublicId(publicIdGenerator.generateStorePublicId());
        
        store.setStoreName(request.storeName());
        store.setDescription(request.description());
        store.setPhoneNumber(request.phoneNumber());
        store.setStoreEmail(request.storeEmail());
        store.setAddress(request.address());
        store.setCity(request.city());
        store.setState(request.state());
        store.setPostalCode(request.postalCode());
        store.setCountry(request.country());

        store.setOwner(owner);
        store.setCategory(category);

        // Store starts in BUILDING status.
        store.setStatus(StoreStatus.BUILDING);

        // Basic setup starts incomplete.
        store.setBasicSetupCompleted(false);

        // Assign purchased slot to store.
        store.setSlot(slot);

        // Consume slot immediately after successful creation.
        slot.setStatus(SlotStatus.USED);
        slot.setUsedAt(LocalDateTime.now());

        shopSlotRepository.save(slot);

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
    // UPDATE STORE DETAILS
    // ==========================================

    @Transactional
    public StoreResponse updateStore(
            Long storeId,
            StoreRequest request,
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

        // Prevent changing category after basic setup.
        // Module assignments depend on the original category.
        if (store.isBasicSetupCompleted()
                && !store.getCategory().getId().equals(category.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Store category cannot be changed after basic setup is completed."
            );
        }

        // Update existing store details.
        store.setStoreName(request.storeName());
        store.setDescription(request.description());
        store.setPhoneNumber(request.phoneNumber());
        store.setStoreEmail(request.storeEmail());
        store.setAddress(request.address());
        store.setCity(request.city());
        store.setState(request.state());
        store.setPostalCode(request.postalCode());
        store.setCountry(request.country());
        store.setCategory(category);

        // Do not change slot, status, or setup completion.
        Store updatedStore = storeRepository.save(store);

        return convertToResponse(
                updatedStore,
                "Store details updated successfully."
        );
    }

    // ==========================================
    // COMPLETE BASIC STORE SETUP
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

        // Store is already published.
        if (store.getStatus() == StoreStatus.COMPLETED) {
            return convertToResponse(
                    store,
                    "Store is already published."
            );
        }

        // Basic setup already completed.
        // Ensure category modules are initialized.
        if (store.isBasicSetupCompleted()) {

            storeModuleService.getStoreModules(
                    storeId,
                    authentication
            );

            return convertToResponse(
                    store,
                    "Basic setup is already completed. Continue with your store modules."
            );
        }

        // Logo and cover are mandatory.
        // Gallery images are optional.
        if (!store.isStoreDetailsComplete()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please complete all required store details and upload your store logo and cover image."
            );
        }

        // Complete only basic setup.
        store.setBasicSetupCompleted(true);

        // Keep status BUILDING.
        // Publishing happens after category modules are completed.
        Store savedStore = storeRepository.save(store);

        // Automatically initialize category modules for this store.
        storeModuleService.getStoreModules(
                savedStore.getId(),
                authentication
        );

        return convertToResponse(
                savedStore,
                "Basic setup completed successfully. Your store modules are ready."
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
	            store.getOwner().getId(),
	            store.getOwner().getName(),
	            store.getOwner().getEmail(),
	            store.getOwner().getPublicId(),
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

        validateImageType(imageType);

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
            String publicId = uploaded.get("publicId");

            if (imageUrl == null || imageUrl.isBlank()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "Image upload did not return a valid URL."
                );
            }

            // Keep the previous Cloudinary public ID for cleanup.
            String oldPublicId = getImagePublicId(store, imageType);

            // Update image URL and public ID.
            setImageData(store, imageType, imageUrl, publicId);

            storeRepository.save(store);

            // Delete the previous image only after DB commit.
            if (oldPublicId != null &&
                    !oldPublicId.isBlank() &&
                    !oldPublicId.equals(publicId)) {

                deleteCloudinaryImageAfterCommit(oldPublicId);
            }

            return new StoreImageUploadResponse(
                    storeId,
                    imageType,
                    imageUrl,
                    publicId,
                    "Image uploaded successfully."
            );

        } catch (IOException e) {
            log.error("Store image upload failed.", e);

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Image upload failed."
            );
        }
    }

    // ==========================================
    // DELETE STORE IMAGE
    // ==========================================

    @Transactional
    public Map<String, String> deleteStoreImage(
            Long storeId,
            String imageType,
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

        validateImageType(imageType);

        String oldPublicId = getImagePublicId(store, imageType);

        // Clear image URL and public ID from database.
        setImageData(store, imageType, null, null);

        storeRepository.save(store);

        // Remove Cloudinary image after DB commit.
        if (oldPublicId != null && !oldPublicId.isBlank()) {
            deleteCloudinaryImageAfterCommit(oldPublicId);
        }

        return Map.of(
                "message",
                "Image removed successfully."
        );
    }

    // ==========================================
    // VALIDATE IMAGE TYPE
    // ==========================================

    private void validateImageType(String imageType) {

        if (imageType == null || !List.of(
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
    }

    // ==========================================
    // GET IMAGE PUBLIC ID
    // ==========================================

    private String getImagePublicId(
            Store store,
            String imageType) {

        return switch (imageType) {
            case "logo" -> store.getLogoPublicId();
            case "cover" -> store.getCoverImagePublicId();
            case "image1" -> store.getImage1PublicId();
            case "image2" -> store.getImage2PublicId();
            case "image3" -> store.getImage3PublicId();
            case "image4" -> store.getImage4PublicId();

            default -> throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid image type."
            );
        };
    }

    // ==========================================
    // SET IMAGE URL AND PUBLIC ID
    // ==========================================

    private void setImageData(
            Store store,
            String imageType,
            String imageUrl,
            String publicId) {

        switch (imageType) {

            case "logo" -> {
                store.setLogoUrl(imageUrl);
                store.setLogoPublicId(publicId);
            }

            case "cover" -> {
                store.setCoverImageUrl(imageUrl);
                store.setCoverImagePublicId(publicId);
            }

            case "image1" -> {
                store.setImage1Url(imageUrl);
                store.setImage1PublicId(publicId);
            }

            case "image2" -> {
                store.setImage2Url(imageUrl);
                store.setImage2PublicId(publicId);
            }

            case "image3" -> {
                store.setImage3Url(imageUrl);
                store.setImage3PublicId(publicId);
            }

            case "image4" -> {
                store.setImage4Url(imageUrl);
                store.setImage4PublicId(publicId);
            }

            default -> throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid image type."
            );
        }
    }

    // ==========================================
    // DELETE OLD CLOUDINARY IMAGE AFTER DB COMMIT
    // ==========================================

    private void deleteCloudinaryImageAfterCommit(String publicId) {

        if (!TransactionSynchronizationManager.isSynchronizationActive()) {
            log.warn(
                    "No active transaction synchronization. Cloudinary cleanup skipped for {}",
                    publicId
            );
            return;
        }

        TransactionSynchronizationManager.registerSynchronization(
                new TransactionSynchronization() {

                    @Override
                    public void afterCommit() {
                        try {
                            cloudinaryService.deleteImage(publicId);

                        } catch (Exception e) {
                            log.error(
                                    "Unable to delete old Cloudinary image: {}",
                                    publicId,
                                    e
                            );
                        }
                    }
                }
        );
    }
}
