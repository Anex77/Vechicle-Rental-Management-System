package com.vehiclerental.controller;

import com.vehiclerental.dao.VehicleDAO;
import com.vehiclerental.model.Vehicle;
import com.vehiclerental.model.VehicleType;
import com.vehiclerental.util.VehicleImageStorageService;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.sql.SQLException;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@RestController
@RequestMapping("/api/vehicles")
public class VehicleController {

    private final VehicleDAO vehicleDAO = new VehicleDAO();

    private final VehicleImageStorageService imageStorage =
            new VehicleImageStorageService();

    private static final Set<String> ALLOWED_STATUSES = Set.of(
            "Available",
            "Rented",
            "Maintenance",
            "Retired"
    );

    private static final Set<String> ALLOWED_FUEL_TYPES = Set.of(
            "Petrol",
            "Diesel",
            "Hybrid",
            "Electric",
            "CNG",
            "LPG"
    );

    private static final Set<String> ALLOWED_TRANSMISSIONS = Set.of(
            "Manual",
            "Automatic"
    );

    @GetMapping
    public ResponseEntity<?> getAllVehicles() {
        try {
            return ResponseEntity.ok(vehicleDAO.getAllVehicles());
        } catch (SQLException e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError()
                    .body("Database error while loading vehicles.");
        }
    }

    @GetMapping("/types")
    public List<VehicleType> getVehicleTypes() {
        return vehicleDAO.getAllVehicleTypes();
    }

    @GetMapping("/search")
    public List<Vehicle> searchVehicles(
            @RequestParam String keyword
    ) {
        return vehicleDAO.searchVehicles(keyword);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Vehicle> getVehicleById(
            @PathVariable int id
    ) {
        Vehicle vehicle = vehicleDAO.getVehicleById(id);

        if (vehicle == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(vehicle);
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<String> addVehicle(
            @ModelAttribute Vehicle vehicle,
            @RequestParam(value = "image", required = false)
            MultipartFile image
    ) {
        String validationError = validateVehicle(vehicle);

        if (validationError != null) {
            return ResponseEntity.badRequest().body(validationError);
        }

        if (vehicleDAO.registrationExists(
                vehicle.getRegistrationNumber(), 0
        )) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("A vehicle with this registration number already exists.");
        }

        String savedImagePath = null;

        try {
            savedImagePath = imageStorage.save(image);
            vehicle.setImagePath(savedImagePath);

            boolean success = vehicleDAO.addVehicle(vehicle);

            if (!success) {
                imageStorage.deleteImage(savedImagePath);

                return ResponseEntity.internalServerError()
                        .body("Unable to add vehicle. Please check the database and registration number.");
            }

            return ResponseEntity.ok("Vehicle added successfully.");

        } catch (IllegalArgumentException e) {
            imageStorage.deleteImage(savedImagePath);

            return ResponseEntity.badRequest().body(e.getMessage());

        } catch (IOException e) {
            imageStorage.deleteImage(savedImagePath);
            e.printStackTrace();

            return ResponseEntity.internalServerError()
                    .body("The vehicle image could not be saved.");
        }
    }

    @PutMapping(
            value = "/{id}",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<String> updateVehicle(
            @PathVariable int id,
            @ModelAttribute Vehicle vehicle,
            @RequestParam(value = "image", required = false)
            MultipartFile image
    ) {
        Vehicle existingVehicle = vehicleDAO.getVehicleById(id);

        if (existingVehicle == null) {
            return ResponseEntity.notFound().build();
        }

        String validationError = validateVehicle(vehicle);

        if (validationError != null) {
            return ResponseEntity.badRequest().body(validationError);
        }

        if (vehicleDAO.registrationExists(
                vehicle.getRegistrationNumber(), id
        )) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("Another vehicle already uses this registration number.");
        }

        String oldImagePath = existingVehicle.getImagePath();
        String newImagePath = null;

        try {
            vehicle.setVehicleId(id);

            // Preserve the current image unless a replacement is uploaded.
            vehicle.setImagePath(oldImagePath);

            if (image != null && !image.isEmpty()) {
                newImagePath = imageStorage.save(image);
                vehicle.setImagePath(newImagePath);
            }

            boolean success = vehicleDAO.updateVehicle(id, vehicle);

            if (!success) {
                imageStorage.deleteImage(newImagePath);

                return ResponseEntity.internalServerError()
                        .body("Unable to update vehicle.");
            }

            // Remove the old file only after the database update succeeds.
            if (newImagePath != null) {
                imageStorage.deleteImage(oldImagePath);
            }

            return ResponseEntity.ok("Vehicle updated successfully.");

        } catch (IllegalArgumentException e) {
            imageStorage.deleteImage(newImagePath);

            return ResponseEntity.badRequest().body(e.getMessage());

        } catch (IOException e) {
            imageStorage.deleteImage(newImagePath);
            e.printStackTrace();

            return ResponseEntity.internalServerError()
                    .body("The replacement image could not be saved.");
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteVehicle(
            @PathVariable int id
    ) {
        Vehicle vehicle = vehicleDAO.getVehicleById(id);

        if (vehicle == null) {
            return ResponseEntity.notFound().build();
        }

        boolean success = vehicleDAO.deleteVehicle(id);

        if (!success) {
            return ResponseEntity.internalServerError()
                    .body("Unable to delete vehicle. It may be linked to an existing rental.");
        }

        imageStorage.deleteImage(vehicle.getImagePath());

        return ResponseEntity.ok("Vehicle deleted successfully.");
    }

    private String validateVehicle(Vehicle vehicle) {

        if (vehicle == null) {
            return "Vehicle details are required.";
        }

        // Support resolving the type if the caller supplies its name only.
        if (vehicle.getVehicleTypeId() <= 0
                && vehicle.getVehicleTypeName() != null) {

            vehicle.setVehicleTypeId(
                    vehicleDAO.getVehicleTypeIdByName(
                            vehicle.getVehicleTypeName()
                    )
            );
        }

        if (!vehicleDAO.isVehicleTypeValid(vehicle.getVehicleTypeId())) {
            return "Please select a valid vehicle type.";
        }

        if (vehicle.getBrand() == null
                || vehicle.getBrand().trim().isEmpty()) {
            return "Vehicle brand is required.";
        }

        if (vehicle.getModel() == null
                || vehicle.getModel().trim().isEmpty()) {
            return "Vehicle model is required.";
        }

        if (vehicle.getRegistrationNumber() == null
                || vehicle.getRegistrationNumber().trim().isEmpty()) {
            return "Registration number is required.";
        }

        if (!Double.isFinite(vehicle.getDailyRate())
                || vehicle.getDailyRate() <= 0) {
            return "Daily rate must be greater than zero.";
        }

        if (vehicle.getSeats() < 1 || vehicle.getSeats() > 15) {
            return "Seating capacity must be between 1 and 15.";
        }

        if (vehicle.getFuelType() == null) {
            return "Fuel type is required.";
        }

        String fuelType = canonicalChoice(
                vehicle.getFuelType(),
                ALLOWED_FUEL_TYPES
        );

        if (fuelType == null) {
            return "Select a supported fuel type.";
        }

        if (vehicle.getTransmission() == null) {
            return "Transmission is required.";
        }

        String transmission = canonicalChoice(
                vehicle.getTransmission(),
                ALLOWED_TRANSMISSIONS
        );

        if (transmission == null) {
            return "Select Manual or Automatic transmission.";
        }

        if (vehicle.getLuggageCapacity() == null
                || vehicle.getLuggageCapacity().trim().isEmpty()) {
            return "Luggage capacity is required.";
        }

        if (vehicle.getLuggageCapacity().trim().length() > 30) {
            return "Luggage capacity must not exceed 30 characters.";
        }

        vehicle.setBrand(vehicle.getBrand().trim());
        vehicle.setModel(vehicle.getModel().trim());

        vehicle.setRegistrationNumber(
                vehicle.getRegistrationNumber()
                        .trim()
                        .toUpperCase(Locale.ROOT)
        );

        vehicle.setFuelType(fuelType);
        vehicle.setTransmission(transmission);

        vehicle.setLuggageCapacity(
                vehicle.getLuggageCapacity().trim()
        );

        if (vehicle.getStatus() == null
                || vehicle.getStatus().trim().isEmpty()) {
            vehicle.setStatus("Available");
        }

        if (!ALLOWED_STATUSES.contains(vehicle.getStatus())) {
            return "Select a valid vehicle status.";
        }

        return null;
    }

    private String canonicalChoice(
            String suppliedValue,
            Set<String> allowedValues
    ) {
        if (suppliedValue == null) {
            return null;
        }

        String trimmed = suppliedValue.trim();

        for (String allowedValue : allowedValues) {
            if (allowedValue.equalsIgnoreCase(trimmed)) {
                return allowedValue;
            }
        }

        return null;
    }
}