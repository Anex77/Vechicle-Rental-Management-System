package com.vehiclerental.util;

import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardOpenOption;
import java.util.UUID;

public class VehicleImageStorageService {

    public static final String WEB_PATH_PREFIX = "/vehicle-images/";

    public static final Path UPLOAD_DIRECTORY =
            Paths.get(
                    System.getProperty("user.dir"),
                    "uploads",
                    "vehicles"
            ).toAbsolutePath().normalize();

    private static final long MAX_FILE_SIZE =
            5L * 1024L * 1024L;

    public String save(MultipartFile file) throws IOException {

        if (file == null || file.isEmpty()) {
            return null;
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException(
                    "Vehicle images must be 5 MB or smaller."
            );
        }

        byte[] bytes = file.getBytes();

        String extension = detectImageExtension(bytes);

        if (extension == null) {
            throw new IllegalArgumentException(
                    "Upload a valid JPEG, PNG, or WebP image."
            );
        }

        Files.createDirectories(UPLOAD_DIRECTORY);

        String filename = UUID.randomUUID() + extension;

        Path target = UPLOAD_DIRECTORY.resolve(filename)
                .normalize();

        if (!target.startsWith(UPLOAD_DIRECTORY)) {
            throw new IOException("Invalid image destination.");
        }

        Files.write(
                target,
                bytes,
                StandardOpenOption.CREATE_NEW,
                StandardOpenOption.WRITE
        );

        return WEB_PATH_PREFIX + filename;
    }

    private String detectImageExtension(byte[] bytes) {

        if (bytes == null) {
            return null;
        }

        // JPEG: FF D8 FF
        if (bytes.length >= 3
                && unsigned(bytes[0]) == 0xFF
                && unsigned(bytes[1]) == 0xD8
                && unsigned(bytes[2]) == 0xFF) {
            return ".jpg";
        }

        // PNG signature
        if (bytes.length >= 8
                && unsigned(bytes[0]) == 0x89
                && bytes[1] == 0x50
                && bytes[2] == 0x4E
                && bytes[3] == 0x47
                && bytes[4] == 0x0D
                && bytes[5] == 0x0A
                && bytes[6] == 0x1A
                && bytes[7] == 0x0A) {
            return ".png";
        }

        // WebP: RIFF....WEBP
        if (bytes.length >= 12
                && bytes[0] == 'R'
                && bytes[1] == 'I'
                && bytes[2] == 'F'
                && bytes[3] == 'F'
                && bytes[8] == 'W'
                && bytes[9] == 'E'
                && bytes[10] == 'B'
                && bytes[11] == 'P') {
            return ".webp";
        }

        return null;
    }

    private int unsigned(byte value) {
        return value & 0xFF;
    }

    public void deleteImage(String imagePath) {

        if (imagePath == null
                || !imagePath.startsWith(WEB_PATH_PREFIX)) {
            return;
        }

        String filename =
                imagePath.substring(WEB_PATH_PREFIX.length());

        // Generated filenames are UUIDs followed by an allowed extension.
        if (!filename.matches(
                "[a-fA-F0-9-]+\\.(jpg|png|webp)"
        )) {
            return;
        }

        Path target = UPLOAD_DIRECTORY.resolve(filename)
                .normalize();

        if (!target.startsWith(UPLOAD_DIRECTORY)) {
            return;
        }

        try {
            Files.deleteIfExists(target);
        } catch (IOException e) {
            // A stale image file is less harmful than failing a database action.
            e.printStackTrace();
        }
    }
}