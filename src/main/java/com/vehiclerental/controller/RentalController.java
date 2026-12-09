package com.vehiclerental.controller;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import jakarta.servlet.http.HttpSession;

import com.vehiclerental.DBConnection;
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

import com.vehiclerental.dao.RentalDAO;
import com.vehiclerental.model.Rental;

@RestController
@RequestMapping("/api")
public class RentalController {


    private final RentalDAO rentalDAO =
            new RentalDAO();

    private void ensureRequestTablesExist() throws SQLException {
        String returnRequestSchema = """
                CREATE TABLE IF NOT EXISTS rental_return_request (
                  request_id INT NOT NULL AUTO_INCREMENT,
                  rental_id INT NOT NULL,
                  customer_id INT NOT NULL,
                  request_date DATE NOT NULL,
                  status ENUM('Pending', 'Accepted', 'Rejected') NOT NULL DEFAULT 'Pending',
                  processed_by VARCHAR(100) DEFAULT NULL,
                  processed_at TIMESTAMP NULL DEFAULT NULL,
                  rejection_reason TEXT DEFAULT NULL,
                  PRIMARY KEY (request_id),
                  KEY idx_rental_return_request_rental (rental_id),
                  KEY idx_rental_return_request_customer (customer_id),
                  KEY idx_rental_return_request_status (status),
                  CONSTRAINT fk_rental_return_request_rental FOREIGN KEY (rental_id) REFERENCES rental(rental_id),
                  CONSTRAINT fk_rental_return_request_customer FOREIGN KEY (customer_id) REFERENCES customer(customer_id)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
                """;

        String cancellationRequestSchema = """
                CREATE TABLE IF NOT EXISTS rental_cancellation_request (
                  request_id INT NOT NULL AUTO_INCREMENT,
                  rental_id INT NOT NULL,
                  customer_id INT NOT NULL,
                  request_date DATE NOT NULL,
                  status ENUM('Pending', 'Accepted', 'Rejected') NOT NULL DEFAULT 'Pending',
                  processed_by VARCHAR(100) DEFAULT NULL,
                  processed_at TIMESTAMP NULL DEFAULT NULL,
                  rejection_reason TEXT DEFAULT NULL,
                  PRIMARY KEY (request_id),
                  KEY idx_rental_cancellation_request_rental (rental_id),
                  KEY idx_rental_cancellation_request_customer (customer_id),
                  KEY idx_rental_cancellation_request_status (status),
                  CONSTRAINT fk_rental_cancellation_request_rental FOREIGN KEY (rental_id) REFERENCES rental(rental_id),
                  CONSTRAINT fk_rental_cancellation_request_customer FOREIGN KEY (customer_id) REFERENCES customer(customer_id)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
                """;

        try (Connection connection = DBConnection.getConnection()) {
            try (PreparedStatement statement = connection.prepareStatement(returnRequestSchema)) {
                statement.executeUpdate();
            }
            try (PreparedStatement statement = connection.prepareStatement(cancellationRequestSchema)) {
                statement.executeUpdate();
            }
        }
    }


    // =====================================================
    // DASHBOARD - RECENT RENTALS
    // =====================================================

    @GetMapping("/rentals")
    public ResponseEntity<?> getRecentRentals() {

        try {

            return ResponseEntity.ok(
                    rentalDAO.getRecentRentals()
            );

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(
                            HttpStatus.INTERNAL_SERVER_ERROR
                    )
                    .body(
                            "Database error while loading recent rentals: "
                            + e.getMessage()
                    );

        }

    }


    // =====================================================
    // RENTALS PAGE - ALL RENTALS
    // =====================================================

    @GetMapping("/rentals/all")
    public ResponseEntity<?> getAllRentals() {

        try {
            return ResponseEntity.ok(
                    rentalDAO.getAllRentals()
            );
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Database error while loading rentals: " + e.getMessage());
        }
    }

    @GetMapping("/rentals/mine")
    public ResponseEntity<?> getCustomerRentals(HttpSession session) {

        Object customerIdObject = session.getAttribute("customerId");
        if (!"CUSTOMER".equals(session.getAttribute("userRole"))
                || !(customerIdObject instanceof Integer customerId)) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("Please sign in as a customer to view rentals.");
        }

        try {
            return ResponseEntity.ok(
                    rentalDAO.getRentalsByCustomerId(customerId)
            );
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Database error while loading your rentals.");
        }
    }


    // =====================================================
    // UPCOMING RETURNS
    // =====================================================

    @GetMapping("/upcoming-returns")
    public ResponseEntity<?> getUpcomingReturns() {

        try {

            return ResponseEntity.ok(
                    rentalDAO.getUpcomingReturns()
            );

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(
                            HttpStatus.INTERNAL_SERVER_ERROR
                    )
                    .body(
                            "Database error while loading upcoming returns: "
                            + e.getMessage()
                    );

        }

    }


    // =====================================================
    // GET RENTAL BY ID
    // =====================================================

    @GetMapping("/rentals/{id}")
    public ResponseEntity<?> getRentalById(
            @PathVariable int id
    ) {


        try {


            Rental rental =
                    rentalDAO.getRentalById(
                            id
                    );


            if (rental == null) {

                return ResponseEntity
                        .notFound()
                        .build();

            }


            return ResponseEntity.ok(
                    rental
            );


        } catch (Exception e) {


            e.printStackTrace();


            return ResponseEntity
                    .status(
                            HttpStatus.INTERNAL_SERVER_ERROR
                    )
                    .body(
                            "Database error while loading rental: "
                            + e.getMessage()
                    );

        }

    }


    // =====================================================
    // CREATE RENTAL
    // =====================================================

    @PostMapping("/rentals")
    public ResponseEntity<String> addRental(
            @RequestBody Rental rental,
            HttpSession session
    ) {

        if (rental == null
                || rental.getVehicleId() <= 0
                || rental.getRentalDate() == null
                || rental.getReturnDate() == null) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "Please provide a customer, vehicle and valid rental dates."
                    );

        }

        Object role = session.getAttribute("userRole");
        if ("CUSTOMER".equals(role)) {
            Object customerIdObject = session.getAttribute("customerId");
            if (!(customerIdObject instanceof Integer customerId)) {
                return ResponseEntity
                        .status(HttpStatus.UNAUTHORIZED)
                        .body("Your customer session is invalid. Please sign in again.");
            }
            rental.setCustomerId(customerId);
        } else if (!"ADMIN".equals(role) || rental.getCustomerId() <= 0) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("Please sign in before creating a rental.");
        }


        try {


            LocalDate rentalDate;
            LocalDate returnDate;
            try {
                rentalDate = LocalDate.parse(rental.getRentalDate());
                returnDate = LocalDate.parse(rental.getReturnDate());
            } catch (DateTimeParseException e) {
                return ResponseEntity
                        .badRequest()
                        .body("Rental dates must be valid calendar dates.");
            }

            if (rentalDate.isBefore(LocalDate.now())) {
                return ResponseEntity
                        .badRequest()
                        .body("Pick-up date cannot be in the past.");
            }


            if (
                    !returnDate.isAfter(
                            rentalDate
                    )
            ) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "Expected return date must be after rental date."
                        );

            }


            boolean success =
                    rentalDAO.addRental(
                            rental
                    );


            if (!success) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "Unable to create rental. The selected vehicle may not be available."
                        );

            }


            return ResponseEntity
                    .ok(
                            "Rental created successfully."
                    );


        } catch (Exception e) {


            e.printStackTrace();


            return ResponseEntity
                    .status(
                            HttpStatus.INTERNAL_SERVER_ERROR
                    )
                    .body(
                            "Database error while creating rental: "
                            + e.getMessage()
                    );

        }

    }


    // =====================================================
    // UPDATE RENTAL
    // =====================================================

    @PutMapping("/rentals/{id}")
    public ResponseEntity<String> updateRental(
            @PathVariable int id,
            @RequestBody Rental rental
    ) {


        if (
                rental.getCustomerId() <= 0 ||
                rental.getVehicleId() <= 0 ||
                rental.getRentalDate() == null ||
                rental.getReturnDate() == null
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "Please provide valid rental details."
                    );

        }


        try {


            LocalDate rentalDate =
                    LocalDate.parse(
                            rental.getRentalDate()
                    );


            LocalDate returnDate =
                    LocalDate.parse(
                            rental.getReturnDate()
                    );


            if (
                    !returnDate.isAfter(
                            rentalDate
                    )
            ) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "Expected return date must be after rental date."
                        );

            }


            boolean success =
                    rentalDAO.updateRental(
                            id,
                            rental
                    );


            if (!success) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "Unable to update rental. Completed rentals cannot be edited, or the selected vehicle is unavailable."
                        );

            }


            return ResponseEntity
                    .ok(
                            "Rental updated successfully."
                    );


        } catch (Exception e) {


            e.printStackTrace();


            return ResponseEntity
                    .status(
                            HttpStatus.INTERNAL_SERVER_ERROR
                    )
                    .body(
                            "Database error while updating rental: "
                            + e.getMessage()
                    );

        }

    }


    // =====================================================
    // COMPLETE RENTAL
    // =====================================================

    @PutMapping("/rentals/{id}/complete")
    public ResponseEntity<String> completeRental(
            @PathVariable int id,
            @RequestParam String actualReturnDate
    ) {


        try {


            LocalDate.parse(
                    actualReturnDate
            );


            boolean success =
                    rentalDAO.completeRental(
                            id,
                            actualReturnDate
                    );


            if (!success) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "Unable to complete rental. Check the return date and rental status."
                        );

            }


            return ResponseEntity
                    .ok(
                            "Rental completed successfully."
                    );


        } catch (Exception e) {


            e.printStackTrace();


            return ResponseEntity
                    .status(
                            HttpStatus.INTERNAL_SERVER_ERROR
                    )
                    .body(
                            "Database error while completing rental: "
                            + e.getMessage()
                    );

        }

    }


    // =====================================================
    // DELETE RENTAL
    // =====================================================

    @DeleteMapping("/rentals/{id}")
    public ResponseEntity<String> deleteRental(
            @PathVariable int id
    ) {


        try {


            boolean success =
                    rentalDAO.deleteRental(
                            id
                    );


            if (!success) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "Rental not found."
                        );

            }


            return ResponseEntity
                    .ok(
                            "Rental deleted successfully."
                    );


        } catch (Exception e) {


            e.printStackTrace();


            return ResponseEntity
                    .status(
                            HttpStatus.INTERNAL_SERVER_ERROR
                    )
                    .body(
                            "Database error while deleting rental: "
                            + e.getMessage()
                    );

        }

    }

    @GetMapping("/rentals/return-requests/mine")
    public ResponseEntity<?> getMyReturnRequests(HttpSession session) {
        Object customerIdObject = session.getAttribute("customerId");
        if (!"CUSTOMER".equals(session.getAttribute("userRole"))
                || !(customerIdObject instanceof Integer customerId)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please sign in as a customer to view return requests.");
        }

        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(
                     "SELECT request_id, rental_id, customer_id, request_date, status, processed_by, processed_at, rejection_reason " +
                             "FROM rental_return_request WHERE customer_id = ? ORDER BY request_date DESC, request_id DESC")) {
            statement.setInt(1, customerId);
            try (ResultSet resultSet = statement.executeQuery()) {
                List<Map<String, Object>> requests = new ArrayList<>();
                while (resultSet.next()) {
                    Map<String, Object> request = new HashMap<>();
                    request.put("requestId", resultSet.getInt("request_id"));
                    request.put("rentalId", resultSet.getInt("rental_id"));
                    request.put("customerId", resultSet.getInt("customer_id"));
                    request.put("requestDate", resultSet.getDate("request_date") == null ? null : resultSet.getDate("request_date").toString());
                    request.put("status", resultSet.getString("status"));
                    request.put("processedBy", resultSet.getObject("processed_by"));
                    request.put("processedAt", resultSet.getTimestamp("processed_at") == null ? null : resultSet.getTimestamp("processed_at").toString());
                    request.put("rejectionReason", resultSet.getString("rejection_reason"));
                    requests.add(request);
                }
                return ResponseEntity.ok(requests);
            }
        } catch (SQLException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Database error while loading return requests.");
        }
    }

    @GetMapping("/rentals/cancellation-requests/mine")
    public ResponseEntity<?> getMyCancellationRequests(HttpSession session) {
        Object customerIdObject = session.getAttribute("customerId");
        if (!"CUSTOMER".equals(session.getAttribute("userRole"))
                || !(customerIdObject instanceof Integer customerId)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please sign in as a customer to view cancellation requests.");
        }

        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(
                     "SELECT request_id, rental_id, customer_id, request_date, status, processed_by, processed_at, rejection_reason " +
                             "FROM rental_cancellation_request WHERE customer_id = ? ORDER BY request_date DESC, request_id DESC")) {
            statement.setInt(1, customerId);
            try (ResultSet resultSet = statement.executeQuery()) {
                List<Map<String, Object>> requests = new ArrayList<>();
                while (resultSet.next()) {
                    Map<String, Object> request = new HashMap<>();
                    request.put("requestId", resultSet.getInt("request_id"));
                    request.put("rentalId", resultSet.getInt("rental_id"));
                    request.put("customerId", resultSet.getInt("customer_id"));
                    request.put("requestDate", resultSet.getDate("request_date") == null ? null : resultSet.getDate("request_date").toString());
                    request.put("status", resultSet.getString("status"));
                    request.put("processedBy", resultSet.getObject("processed_by"));
                    request.put("processedAt", resultSet.getTimestamp("processed_at") == null ? null : resultSet.getTimestamp("processed_at").toString());
                    request.put("rejectionReason", resultSet.getString("rejection_reason"));
                    requests.add(request);
                }
                return ResponseEntity.ok(requests);
            }
        } catch (SQLException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Database error while loading cancellation requests.");
        }
    }

    @PostMapping("/rentals/{id}/return-request")
    public ResponseEntity<?> requestVehicleReturn(@PathVariable int id, HttpSession session) {
        Object customerIdObject = session.getAttribute("customerId");
        if (!"CUSTOMER".equals(session.getAttribute("userRole"))
                || !(customerIdObject instanceof Integer customerId)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please sign in as a customer to request a vehicle return.");
        }

        try {
            ensureRequestTablesExist();

            Rental rental = rentalDAO.getRentalById(id);
            if (rental == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body("Rental not found.");
            }
            if (rental.getCustomerId() != customerId) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("This rental does not belong to your account.");
            }
            if (!"Active".equalsIgnoreCase(rental.getStatus())) {
                return ResponseEntity.badRequest()
                        .body("Return requests are only available for active rentals.");
            }
            if (hasPendingReturnRequest(id)) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body("A return request is already pending for this rental.");
            }

            try (Connection connection = DBConnection.getConnection();
                 PreparedStatement statement = connection.prepareStatement(
                         "INSERT INTO rental_return_request (rental_id, customer_id, request_date, status) VALUES (?, ?, CURDATE(), 'Pending')")) {
                statement.setInt(1, id);
                statement.setInt(2, customerId);
                int rows = statement.executeUpdate();
                if (rows == 0) {
                    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                            .body("Unable to submit vehicle return request.");
                }
                return ResponseEntity.ok("Your vehicle return request has been submitted successfully. Please wait for administrator approval.");
            }
        } catch (SQLException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Database error while creating return request.");
        }
    }

    @PostMapping("/rentals/{id}/cancellation-request")
    public ResponseEntity<?> requestCancellation(@PathVariable int id, HttpSession session) {
        Object customerIdObject = session.getAttribute("customerId");
        if (!"CUSTOMER".equals(session.getAttribute("userRole"))
                || !(customerIdObject instanceof Integer customerId)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please sign in as a customer to request a booking cancellation.");
        }

        try {
            ensureRequestTablesExist();

            Rental rental = rentalDAO.getRentalById(id);
            if (rental == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body("Rental not found.");
            }
            if (rental.getCustomerId() != customerId) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("This booking does not belong to your account.");
            }
            if (!"Active".equalsIgnoreCase(rental.getStatus())) {
                return ResponseEntity.badRequest()
                        .body("Cancellation requests are only available for upcoming bookings.");
            }
            if (rental.getRentalDate() == null) {
                return ResponseEntity.badRequest()
                        .body("Rental start date is unavailable.");
            }
            LocalDate rentalDate = LocalDate.parse(rental.getRentalDate());
            if (!rentalDate.isAfter(LocalDate.now())) {
                return ResponseEntity.badRequest()
                        .body("Cancellation requests are only available for upcoming bookings.");
            }
            if (hasPendingCancellationRequest(id)) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body("A cancellation request is already pending for this booking.");
            }

            try (Connection connection = DBConnection.getConnection();
                 PreparedStatement statement = connection.prepareStatement(
                         "INSERT INTO rental_cancellation_request (rental_id, customer_id, request_date, status) VALUES (?, ?, CURDATE(), 'Pending')")) {
                statement.setInt(1, id);
                statement.setInt(2, customerId);
                int rows = statement.executeUpdate();
                if (rows == 0) {
                    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                            .body("Unable to submit cancellation request.");
                }
                return ResponseEntity.ok("Your cancellation request has been submitted successfully. Please wait for administrator approval.");
            }
        } catch (SQLException | DateTimeParseException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Database error while creating cancellation request.");
        }
    }

    @GetMapping("/rentals/return-requests")
    public ResponseEntity<?> getAllReturnRequests(HttpSession session) {
        if (!"ADMIN".equals(session.getAttribute("userRole"))) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Administrator access required.");
        }

        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(
                     "SELECT rr.request_id, rr.rental_id, rr.customer_id, c.first_name, c.last_name, c.phone, c.email, " +
                             "v.brand, v.model, v.registration_number, r.rental_date, r.return_date, rr.request_date, rr.status, rr.processed_by, rr.processed_at, rr.rejection_reason " +
                             "FROM rental_return_request rr " +
                             "JOIN customer c ON c.customer_id = rr.customer_id " +
                             "JOIN rental r ON r.rental_id = rr.rental_id " +
                             "JOIN vehicle v ON v.vehicle_id = r.vehicle_id " +
                             "ORDER BY rr.request_date DESC, rr.request_id DESC")) {
            try (ResultSet resultSet = statement.executeQuery()) {
                List<Map<String, Object>> requests = new ArrayList<>();
                while (resultSet.next()) {
                    Map<String, Object> record = new HashMap<>();
                    record.put("requestId", resultSet.getInt("request_id"));
                    record.put("rentalId", resultSet.getInt("rental_id"));
                    record.put("customerName", resultSet.getString("first_name") + " " + resultSet.getString("last_name"));
                    record.put("phone", resultSet.getString("phone"));
                    record.put("email", resultSet.getString("email"));
                    record.put("vehicleBrand", resultSet.getString("brand"));
                    record.put("vehicleModel", resultSet.getString("model"));
                    record.put("registrationNumber", resultSet.getString("registration_number"));
                    record.put("rentalDate", resultSet.getDate("rental_date") == null ? null : resultSet.getDate("rental_date").toString());
                    record.put("returnDate", resultSet.getDate("return_date") == null ? null : resultSet.getDate("return_date").toString());
                    record.put("requestDate", resultSet.getDate("request_date") == null ? null : resultSet.getDate("request_date").toString());
                    record.put("status", resultSet.getString("status"));
                    requests.add(record);
                }
                return ResponseEntity.ok(requests);
            }
        } catch (SQLException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Database error while loading return requests.");
        }
    }

    @GetMapping("/rentals/cancellation-requests")
    public ResponseEntity<?> getAllCancellationRequests(HttpSession session) {
        if (!"ADMIN".equals(session.getAttribute("userRole"))) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Administrator access required.");
        }

        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(
                     "SELECT cr.request_id, cr.rental_id, cr.customer_id, c.first_name, c.last_name, v.brand, v.model, v.registration_number, r.rental_date, r.return_date, cr.request_date, cr.status " +
                             "FROM rental_cancellation_request cr " +
                             "JOIN customer c ON c.customer_id = cr.customer_id " +
                             "JOIN rental r ON r.rental_id = cr.rental_id " +
                             "JOIN vehicle v ON v.vehicle_id = r.vehicle_id " +
                             "ORDER BY cr.request_date DESC, cr.request_id DESC")) {
            try (ResultSet resultSet = statement.executeQuery()) {
                List<Map<String, Object>> requests = new ArrayList<>();
                while (resultSet.next()) {
                    Map<String, Object> record = new HashMap<>();
                    record.put("requestId", resultSet.getInt("request_id"));
                    record.put("rentalId", resultSet.getInt("rental_id"));
                    record.put("customerName", resultSet.getString("first_name") + " " + resultSet.getString("last_name"));
                    record.put("vehicleBrand", resultSet.getString("brand"));
                    record.put("vehicleModel", resultSet.getString("model"));
                    record.put("registrationNumber", resultSet.getString("registration_number"));
                    record.put("rentalDate", resultSet.getDate("rental_date") == null ? null : resultSet.getDate("rental_date").toString());
                    record.put("returnDate", resultSet.getDate("return_date") == null ? null : resultSet.getDate("return_date").toString());
                    record.put("requestDate", resultSet.getDate("request_date") == null ? null : resultSet.getDate("request_date").toString());
                    record.put("status", resultSet.getString("status"));
                    requests.add(record);
                }
                return ResponseEntity.ok(requests);
            }
        } catch (SQLException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Database error while loading cancellation requests.");
        }
    }

    @PutMapping("/rentals/return-requests/{requestId}/accept")
    public ResponseEntity<?> acceptReturnRequest(@PathVariable int requestId, HttpSession session) {
        if (!"ADMIN".equals(session.getAttribute("userRole"))) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Administrator access required.");
        }
        Connection connection = null;
        try {
            connection = DBConnection.getConnection();
            connection.setAutoCommit(false);
            String requestSql = "SELECT request_id, rental_id, customer_id, status FROM rental_return_request WHERE request_id = ? FOR UPDATE";
            RentalRequestState requestState = null;
            try (PreparedStatement requestStatement = connection.prepareStatement(requestSql)) {
                requestStatement.setInt(1, requestId);
                try (ResultSet resultSet = requestStatement.executeQuery()) {
                    if (!resultSet.next()) {
                        connection.rollback();
                        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                                .body("Return request not found.");
                    }
                    requestState = new RentalRequestState(resultSet.getInt("request_id"), resultSet.getInt("rental_id"), resultSet.getString("status"));
                }
            }
            if (!"Pending".equalsIgnoreCase(requestState.status())) {
                connection.rollback();
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body("Only pending return requests can be approved.");
            }

            String rentalSql = "SELECT rental_id, vehicle_id, status FROM rental WHERE rental_id = ? FOR UPDATE";
            try (PreparedStatement rentalStatement = connection.prepareStatement(rentalSql)) {
                rentalStatement.setInt(1, requestState.rentalId());
                try (ResultSet rentalSet = rentalStatement.executeQuery()) {
                    if (!rentalSet.next()) {
                        connection.rollback();
                        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                                .body("Rental not found.");
                    }
                    if (!"Active".equalsIgnoreCase(rentalSet.getString("status"))) {
                        connection.rollback();
                        return ResponseEntity.status(HttpStatus.CONFLICT)
                                .body("This rental is no longer active.");
                    }
                    int vehicleId = rentalSet.getInt("vehicle_id");
                    try (PreparedStatement updateRequest = connection.prepareStatement(
                            "UPDATE rental_return_request SET status = 'Accepted', processed_by = ?, processed_at = NOW(), rejection_reason = NULL WHERE request_id = ?")) {
                        updateRequest.setString(1, String.valueOf(session.getAttribute("adminUsername") != null ? session.getAttribute("adminUsername") : "admin"));
                        updateRequest.setInt(2, requestId);
                        updateRequest.executeUpdate();
                    }
                    try (PreparedStatement updateRental = connection.prepareStatement(
                            "UPDATE rental SET status = 'Completed', actual_return_date = CURDATE() WHERE rental_id = ?")) {
                        updateRental.setInt(1, requestState.rentalId());
                        updateRental.executeUpdate();
                    }
                    try (PreparedStatement updateVehicle = connection.prepareStatement(
                            "UPDATE vehicle SET status = 'Available' WHERE vehicle_id = ? AND status <> 'Maintenance'")) {
                        updateVehicle.setInt(1, vehicleId);
                        updateVehicle.executeUpdate();
                    }
                }
            }
            connection.commit();
            return ResponseEntity.ok("Vehicle return request approved successfully.");
        } catch (SQLException e) {
            e.printStackTrace();
            if (connection != null) {
                try {
                    connection.rollback();
                } catch (SQLException ignored) {}
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Database error while approving return request.");
        } finally {
            if (connection != null) {
                try {
                    connection.setAutoCommit(true);
                    connection.close();
                } catch (SQLException ignored) {}
            }
        }
    }

    @PutMapping("/rentals/return-requests/{requestId}/reject")
    public ResponseEntity<?> rejectReturnRequest(@PathVariable int requestId, @RequestParam(required = false) String rejectionReason, HttpSession session) {
        if (!"ADMIN".equals(session.getAttribute("userRole"))) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Administrator access required.");
        }
        Connection connection = null;
        try {
            connection = DBConnection.getConnection();
            connection.setAutoCommit(false);
            try (PreparedStatement selectStatement = connection.prepareStatement("SELECT request_id, status FROM rental_return_request WHERE request_id = ? FOR UPDATE")) {
                selectStatement.setInt(1, requestId);
                try (ResultSet resultSet = selectStatement.executeQuery()) {
                    if (!resultSet.next()) {
                        connection.rollback();
                        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                                .body("Return request not found.");
                    }
                    if (!"Pending".equalsIgnoreCase(resultSet.getString("status"))) {
                        connection.rollback();
                        return ResponseEntity.status(HttpStatus.CONFLICT)
                                .body("Only pending return requests can be rejected.");
                    }
                    try (PreparedStatement updateStatement = connection.prepareStatement(
                            "UPDATE rental_return_request SET status = 'Rejected', processed_by = ?, processed_at = NOW(), rejection_reason = ? WHERE request_id = ?")) {
                        updateStatement.setString(1, String.valueOf(session.getAttribute("adminUsername") != null ? session.getAttribute("adminUsername") : "admin"));
                        updateStatement.setString(2, rejectionReason == null || rejectionReason.trim().isEmpty() ? "Rejected by administrator." : rejectionReason.trim());
                        updateStatement.setInt(3, requestId);
                        updateStatement.executeUpdate();
                    }
                }
            }
            connection.commit();
            return ResponseEntity.ok("Vehicle return request rejected.");
        } catch (SQLException e) {
            e.printStackTrace();
            if (connection != null) {
                try {
                    connection.rollback();
                } catch (SQLException ignored) {}
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Database error while rejecting return request.");
        } finally {
            if (connection != null) {
                try {
                    connection.setAutoCommit(true);
                    connection.close();
                } catch (SQLException ignored) {}
            }
        }
    }

    @PutMapping("/rentals/cancellation-requests/{requestId}/accept")
    public ResponseEntity<?> acceptCancellationRequest(@PathVariable int requestId, HttpSession session) {
        if (!"ADMIN".equals(session.getAttribute("userRole"))) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Administrator access required.");
        }
        Connection connection = null;
        try {
            connection = DBConnection.getConnection();
            connection.setAutoCommit(false);
            String requestSql = "SELECT request_id, rental_id, status FROM rental_cancellation_request WHERE request_id = ? FOR UPDATE";
            try (PreparedStatement requestStatement = connection.prepareStatement(requestSql)) {
                requestStatement.setInt(1, requestId);
                try (ResultSet resultSet = requestStatement.executeQuery()) {
                    if (!resultSet.next()) {
                        connection.rollback();
                        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                                .body("Cancellation request not found.");
                    }
                    if (!"Pending".equalsIgnoreCase(resultSet.getString("status"))) {
                        connection.rollback();
                        return ResponseEntity.status(HttpStatus.CONFLICT)
                                .body("Only pending cancellation requests can be approved.");
                    }
                    int rentalId = resultSet.getInt("rental_id");
                    try (PreparedStatement rentalStatement = connection.prepareStatement("SELECT rental_id, vehicle_id, status FROM rental WHERE rental_id = ? FOR UPDATE")) {
                        rentalStatement.setInt(1, rentalId);
                        try (ResultSet rentalSet = rentalStatement.executeQuery()) {
                            if (!rentalSet.next()) {
                                connection.rollback();
                                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                                        .body("Rental not found.");
                            }
                            if (!"Active".equalsIgnoreCase(rentalSet.getString("status"))) {
                                connection.rollback();
                                return ResponseEntity.status(HttpStatus.CONFLICT)
                                        .body("This booking is no longer eligible for cancellation.");
                            }
                            int vehicleId = rentalSet.getInt("vehicle_id");
                            try (PreparedStatement updateRequest = connection.prepareStatement(
                                    "UPDATE rental_cancellation_request SET status = 'Accepted', processed_by = ?, processed_at = NOW(), rejection_reason = NULL WHERE request_id = ?")) {
                                updateRequest.setString(1, String.valueOf(session.getAttribute("adminUsername") != null ? session.getAttribute("adminUsername") : "admin"));
                                updateRequest.setInt(2, requestId);
                                updateRequest.executeUpdate();
                            }
                            try (PreparedStatement updateRental = connection.prepareStatement(
                                    "UPDATE rental SET status = 'Cancelled' WHERE rental_id = ?")) {
                                updateRental.setInt(1, rentalId);
                                updateRental.executeUpdate();
                            }
                            try (PreparedStatement updateVehicle = connection.prepareStatement(
                                    "UPDATE vehicle SET status = 'Available' WHERE vehicle_id = ? AND status <> 'Maintenance'")) {
                                updateVehicle.setInt(1, vehicleId);
                                updateVehicle.executeUpdate();
                            }
                        }
                    }
                }
            }
            connection.commit();
            return ResponseEntity.ok("Booking cancellation request approved successfully.");
        } catch (SQLException e) {
            e.printStackTrace();
            if (connection != null) {
                try {
                    connection.rollback();
                } catch (SQLException ignored) {}
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Database error while approving cancellation request.");
        } finally {
            if (connection != null) {
                try {
                    connection.setAutoCommit(true);
                    connection.close();
                } catch (SQLException ignored) {}
            }
        }
    }

    @PutMapping("/rentals/cancellation-requests/{requestId}/reject")
    public ResponseEntity<?> rejectCancellationRequest(@PathVariable int requestId, @RequestParam(required = false) String rejectionReason, HttpSession session) {
        if (!"ADMIN".equals(session.getAttribute("userRole"))) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Administrator access required.");
        }
        Connection connection = null;
        try {
            connection = DBConnection.getConnection();
            connection.setAutoCommit(false);
            try (PreparedStatement selectStatement = connection.prepareStatement("SELECT request_id, status FROM rental_cancellation_request WHERE request_id = ? FOR UPDATE")) {
                selectStatement.setInt(1, requestId);
                try (ResultSet resultSet = selectStatement.executeQuery()) {
                    if (!resultSet.next()) {
                        connection.rollback();
                        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                                .body("Cancellation request not found.");
                    }
                    if (!"Pending".equalsIgnoreCase(resultSet.getString("status"))) {
                        connection.rollback();
                        return ResponseEntity.status(HttpStatus.CONFLICT)
                                .body("Only pending cancellation requests can be rejected.");
                    }
                    try (PreparedStatement updateStatement = connection.prepareStatement(
                            "UPDATE rental_cancellation_request SET status = 'Rejected', processed_by = ?, processed_at = NOW(), rejection_reason = ? WHERE request_id = ?")) {
                        updateStatement.setString(1, String.valueOf(session.getAttribute("adminUsername") != null ? session.getAttribute("adminUsername") : "admin"));
                        updateStatement.setString(2, rejectionReason == null || rejectionReason.trim().isEmpty() ? "Rejected by administrator." : rejectionReason.trim());
                        updateStatement.setInt(3, requestId);
                        updateStatement.executeUpdate();
                    }
                }
            }
            connection.commit();
            return ResponseEntity.ok("Booking cancellation request rejected.");
        } catch (SQLException e) {
            e.printStackTrace();
            if (connection != null) {
                try {
                    connection.rollback();
                } catch (SQLException ignored) {}
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Database error while rejecting cancellation request.");
        } finally {
            if (connection != null) {
                try {
                    connection.setAutoCommit(true);
                    connection.close();
                } catch (SQLException ignored) {}
            }
        }
    }

    private boolean hasPendingReturnRequest(int rentalId) throws SQLException {
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(
                     "SELECT COUNT(*) FROM rental_return_request WHERE rental_id = ? AND status = 'Pending'")) {
            statement.setInt(1, rentalId);
            try (ResultSet resultSet = statement.executeQuery()) {
                if (resultSet.next()) {
                    return resultSet.getInt(1) > 0;
                }
            }
        }
        return false;
    }

    private boolean hasPendingCancellationRequest(int rentalId) throws SQLException {
        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(
                     "SELECT COUNT(*) FROM rental_cancellation_request WHERE rental_id = ? AND status = 'Pending'")) {
            statement.setInt(1, rentalId);
            try (ResultSet resultSet = statement.executeQuery()) {
                if (resultSet.next()) {
                    return resultSet.getInt(1) > 0;
                }
            }
        }
        return false;
    }

    private record RentalRequestState(int requestId, int rentalId, String status) {
    }

}