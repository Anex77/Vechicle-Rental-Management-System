package com.vehiclerental.controller;

import java.time.LocalDate;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.vehiclerental.dao.MaintenanceDAO;
import com.vehiclerental.model.Maintenance;

@RestController
@RequestMapping("/api/maintenance")
public class MaintenanceController {


    private final MaintenanceDAO maintenanceDAO =
            new MaintenanceDAO();


    // =====================================================
    // GET ALL
    // =====================================================

    @GetMapping("/all")
    public ResponseEntity<?> getAllMaintenance() {

        try {

            return ResponseEntity.ok(
                    maintenanceDAO.getAllMaintenance()
            );

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(
                            HttpStatus.INTERNAL_SERVER_ERROR
                    )
                    .body(
                            "Database error while loading maintenance records: "
                            + e.getMessage()
                    );

        }

    }


    // =====================================================
    // GET BY ID
    // =====================================================

    @GetMapping("/{id}")
    public ResponseEntity<?> getMaintenanceById(
            @PathVariable int id
    ) {


        try {


            Maintenance maintenance =
                    maintenanceDAO.getMaintenanceById(
                            id
                    );


            if (maintenance == null) {

                return ResponseEntity
                        .notFound()
                        .build();

            }


            return ResponseEntity.ok(
                    maintenance
            );


        } catch (Exception e) {


            e.printStackTrace();


            return ResponseEntity
                    .status(
                            HttpStatus.INTERNAL_SERVER_ERROR
                    )
                    .body(
                            "Database error while loading maintenance record: "
                            + e.getMessage()
                    );

        }

    }


    // =====================================================
    // SEARCH
    // =====================================================

    @GetMapping("/search")
    public ResponseEntity<?> searchMaintenance(
            @RequestParam String keyword
    ) {


        try {

            return ResponseEntity.ok(
                    maintenanceDAO.searchMaintenance(
                            keyword
                    )
            );

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(
                            HttpStatus.INTERNAL_SERVER_ERROR
                    )
                    .body(
                            "Database error while searching maintenance records: "
                            + e.getMessage()
                    );

        }

    }


    // =====================================================
    // ADD
    // =====================================================

    @PostMapping
    public ResponseEntity<String> addMaintenance(
            @RequestBody Maintenance maintenance
    ) {


        if (
                maintenance.getVehicleId() <= 0 ||

                maintenance.getMaintenanceDate() == null ||

                maintenance.getDescription() == null ||
                maintenance.getDescription()
                        .trim()
                        .isEmpty() ||

                maintenance.getDescription()
                        .trim()
                        .length() > 255 ||

                maintenance.getCost() <= 0
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "Please provide a vehicle, date, description and valid cost."
                    );

        }


        try {


            LocalDate.parse(
                    maintenance.getMaintenanceDate()
            );


            boolean success =
                    maintenanceDAO.addMaintenance(
                            maintenance
                    );


            if (!success) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "The selected vehicle is not available. Only available vehicles can be placed into maintenance."
                        );

            }


            return ResponseEntity
                    .ok(
                            "Maintenance record added successfully. The vehicle is now under maintenance."
                    );


        } catch (Exception e) {


            e.printStackTrace();


            return ResponseEntity
                    .status(
                            HttpStatus.INTERNAL_SERVER_ERROR
                    )
                    .body(
                            "Database error while adding maintenance record: "
                            + e.getMessage()
                    );

        }

    }


    // =====================================================
    // UPDATE
    // =====================================================

    @PutMapping("/{id}")
    public ResponseEntity<String> updateMaintenance(
            @PathVariable int id,
            @RequestBody Maintenance maintenance
    ) {


        if (
                maintenance.getVehicleId() <= 0 ||

                maintenance.getMaintenanceDate() == null ||

                maintenance.getDescription() == null ||
                maintenance.getDescription()
                        .trim()
                        .isEmpty() ||

                maintenance.getDescription()
                        .trim()
                        .length() > 255 ||

                maintenance.getCost() <= 0
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "Please provide a vehicle, date, description and valid cost."
                    );

        }


        try {


            LocalDate.parse(
                    maintenance.getMaintenanceDate()
            );


            boolean success =
                    maintenanceDAO.updateMaintenance(
                            id,
                            maintenance
                    );


            if (!success) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "Unable to update maintenance record. The vehicle assigned to an existing maintenance record cannot be changed."
                        );

            }


            return ResponseEntity
                    .ok(
                            "Maintenance record updated successfully."
                    );


        } catch (Exception e) {


            e.printStackTrace();


            return ResponseEntity
                    .status(
                            HttpStatus.INTERNAL_SERVER_ERROR
                    )
                    .body(
                            "Database error while updating maintenance record: "
                            + e.getMessage()
                    );

        }

    }


    // =====================================================
    // COMPLETE MAINTENANCE
    // =====================================================

    @PutMapping("/{id}/complete")
    public ResponseEntity<String> completeMaintenance(
            @PathVariable int id
    ) {


        try {


            Maintenance maintenance =
                    maintenanceDAO.getMaintenanceById(
                            id
                    );


            if (maintenance == null) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "Maintenance record not found."
                        );

            }


            boolean success =
                    maintenanceDAO.completeMaintenance(
                            id
                    );


            if (!success) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "Unable to mark maintenance as completed. The vehicle may already be available, have an active rental, or this may not be its current maintenance record."
                        );

            }


            return ResponseEntity
                    .ok(
                            "Maintenance completed successfully. The vehicle is now available."
                    );


        } catch (Exception e) {


            e.printStackTrace();


            return ResponseEntity
                    .status(
                            HttpStatus.INTERNAL_SERVER_ERROR
                    )
                    .body(
                            "Database error while completing maintenance: "
                            + e.getMessage()
                    );

        }

    }


    // =====================================================
    // DELETE
    // =====================================================

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteMaintenance(
            @PathVariable int id
    ) {


        try {


            Maintenance maintenance =
                    maintenanceDAO.getMaintenanceById(
                            id
                    );


            if (maintenance == null) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "Maintenance record not found."
                        );

            }


            boolean currentActive =
                    maintenanceDAO
                            .isCurrentActiveMaintenance(
                                    id
                            );


            if (currentActive) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "This vehicle is currently under maintenance. Use 'Mark Done' to complete the maintenance instead of deleting the record."
                        );

            }


            boolean success =
                    maintenanceDAO.deleteMaintenance(
                            id
                    );


            if (!success) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "Maintenance record could not be deleted."
                        );

            }


            return ResponseEntity
                    .ok(
                            "Maintenance record deleted successfully."
                    );


        } catch (Exception e) {


            e.printStackTrace();


            return ResponseEntity
                    .status(
                            HttpStatus.INTERNAL_SERVER_ERROR
                    )
                    .body(
                            "Database error while deleting maintenance record: "
                            + e.getMessage()
                    );

        }

    }

}