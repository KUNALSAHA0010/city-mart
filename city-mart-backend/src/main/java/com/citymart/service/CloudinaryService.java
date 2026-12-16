
package com.citymart.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Map;

@Service
public class CloudinaryService {

    private final Cloudinary cloudinary;

    public CloudinaryService(Cloudinary cloudinary) {
        this.cloudinary = cloudinary;
    }

    // ==========================================
    // PUBLIC PROFILE-PICTURE UPLOAD
    // ==========================================

    public Map<String, String> uploadImage(
            MultipartFile file,
            String folder
    ) throws IOException {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException(
                    "Please select an image."
            );
        }

        if (file.getSize() > 5 * 1024 * 1024) {
            throw new IllegalArgumentException(
                    "Image size must not exceed 5 MB."
            );
        }

        String contentType = file.getContentType();

        if (contentType == null ||
                !contentType.matches("image/(jpeg|png|webp)")) {

            throw new IllegalArgumentException(
                    "Only JPG, PNG and WEBP images are allowed."
            );
        }

        Map<?, ?> result = cloudinary.uploader().upload(
                file.getBytes(),
                ObjectUtils.asMap(
                        "folder", "citymart/" + folder,
                        "resource_type", "image"
                )
        );

        return Map.of(
                "url", result.get("secure_url").toString(),
                "publicId", result.get("public_id").toString()
        );
    }
    
	 // ==========================================
	 // DELETE STORE IMAGE
	 // ==========================================
	
	 public void deleteImage(String publicId) throws Exception {
	
	     if (publicId == null || publicId.isBlank()) {
	         return;
	     }
	
	     Map<?, ?> result = cloudinary.uploader().destroy(
	             publicId,
	             ObjectUtils.asMap(
	                     "resource_type", "image",
	                     "invalidate", true
	             )
	     );
	
	     Object deletionStatus = result.get("result");
	
	     if (!"ok".equals(deletionStatus)
	             && !"not found".equals(deletionStatus)) {
	
	         throw new IllegalStateException(
	                 "Unable to delete image from Cloudinary."
	         );
	     }
	 }

    // ==========================================
    // PRIVATE IDENTITY-DOCUMENT UPLOAD
    // ==========================================

    public Map<String, String> uploadIdentityDocument(
            MultipartFile file,
            String folder
    ) throws IOException {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException(
                    "Please select an identity document."
            );
        }

        // Standardized to 5 MB
        if (file.getSize() > 5 * 1024 * 1024) {
            throw new IllegalArgumentException(
                    "Identity document size must not exceed 5 MB."
            );
        }

        String contentType = file.getContentType();

        if (contentType == null ||
                !(contentType.equals("image/jpeg")
                || contentType.equals("image/png")
                || contentType.equals("application/pdf"))) {

            throw new IllegalArgumentException(
                    "Only JPG, PNG and PDF documents are allowed."
            );
        }

        Map<?, ?> result = cloudinary.uploader().upload(
                file.getBytes(),
                ObjectUtils.asMap(
                        "folder", "citymart/" + folder,
                        "resource_type", "auto",
                        "type", "authenticated"
                )
        );

        return Map.of(
                "publicId", result.get("public_id").toString(),
                "resourceType", result.get("resource_type").toString(),
                "format", result.get("format").toString()
        );
    }

    // ==========================================
    // PRIVATE IDENTITY-DOCUMENT DOWNLOAD
    // ==========================================

    /**
     * Downloads an authenticated Cloudinary asset.
     *
     * The signed Cloudinary URL is generated and used
     * internally by the backend. It is never returned
     * to the frontend.
     */
    public byte[] downloadIdentityDocument(
            String publicId,
            String resourceType,
            String format
    ) throws IOException {

        if (publicId == null || publicId.isBlank()) {
            throw new IllegalArgumentException(
                    "Identity document not found."
            );
        }

        if (!"image".equals(resourceType) &&
                !"raw".equals(resourceType)) {

            throw new IllegalArgumentException(
                    "Invalid identity document resource type."
            );
        }

        if (!"jpg".equalsIgnoreCase(format) &&
                !"jpeg".equalsIgnoreCase(format) &&
                !"png".equalsIgnoreCase(format) &&
                !"pdf".equalsIgnoreCase(format)) {

            throw new IllegalArgumentException(
                    "Unsupported identity document format."
            );
        }

        String signedUrl = cloudinary.url()
                .resourceType(resourceType)
                .type("authenticated")
                .format(format)
                .signed(true)
                .secure(true)
                .generate(publicId);

        HttpURLConnection connection =
                (HttpURLConnection) new URL(signedUrl)
                        .openConnection();

        connection.setRequestMethod("GET");
        connection.setConnectTimeout(10000);
        connection.setReadTimeout(20000);

        try {
            int responseCode = connection.getResponseCode();

            if (responseCode != HttpURLConnection.HTTP_OK) {
                throw new IOException(
                        "Unable to retrieve identity document from Cloudinary."
                );
            }

            try (InputStream input = connection.getInputStream();
                 ByteArrayOutputStream output =
                         new ByteArrayOutputStream()) {

                byte[] buffer = new byte[8192];
                int bytesRead;
                int totalBytes = 0;

                while ((bytesRead = input.read(buffer)) != -1) {

                    totalBytes += bytesRead;

                    if (totalBytes > 5 * 1024 * 1024) {
                        throw new IOException(
                                "Identity document exceeds the allowed size."
                        );
                    }

                    output.write(buffer, 0, bytesRead);
                }

                return output.toByteArray();
            }

        } finally {
            connection.disconnect();
        }
    }

    // ==========================================
    // IDENTITY-DOCUMENT CONTENT TYPE
    // ==========================================

    public String getIdentityDocumentContentType(String format) {

        if ("pdf".equalsIgnoreCase(format)) {
            return "application/pdf";
        }

        if ("png".equalsIgnoreCase(format)) {
            return "image/png";
        }

        if ("jpg".equalsIgnoreCase(format) ||
                "jpeg".equalsIgnoreCase(format)) {

            return "image/jpeg";
        }

        throw new IllegalArgumentException(
                "Unsupported identity document format."
        );
    }
}
