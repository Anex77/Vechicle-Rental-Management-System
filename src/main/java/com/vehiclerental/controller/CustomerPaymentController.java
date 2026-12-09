package com.vehiclerental.controller;

import java.util.Map;

import jakarta.servlet.http.HttpSession;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.vehiclerental.dao.CustomerPaymentDAO;

/**
 * Customer payment endpoints.
 *
 * <p>Every endpoint resolves the customer from the HTTP session and never
 * accepts a customer id from the browser. Rental ownership and payment
 * amounts are re-validated on the server.</p>
 */
@RestController
@RequestMapping("/api/customer")
public class CustomerPaymentController {

    private final CustomerPaymentDAO customerPaymentDAO =
            new CustomerPaymentDAO();

    // =====================================================
    // DASHBOARD SUMMARY (Total Spent)
    // =====================================================

    @GetMapping("/payments/summary")
    public ResponseEntity<?> getPaymentSummary(HttpSession session) {

        Integer customerId = currentCustomerId(session);

        if (customerId == null) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("Please sign in as a customer to view payments.");
        }

        try {
            return ResponseEntity.ok(
                    customerPaymentDAO.getPaymentSummary(customerId)
            );
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Database error while loading your payment summary.");
        }
    }

    // =====================================================
    // MY RENTALS + PAYMENT STATUS
    // =====================================================

    @GetMapping("/rentals")
    public ResponseEntity<?> getCustomerRentals(HttpSession session) {

        Integer customerId = currentCustomerId(session);

        if (customerId == null) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("Please sign in as a customer to view rentals.");
        }

        try {
            return ResponseEntity.ok(
                    customerPaymentDAO.getCustomerRentals(customerId)
            );
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Database error while loading your rentals.");
        }
    }

    // =====================================================
    // PAYMENT PAGE DETAIL
    // =====================================================

    @GetMapping("/rentals/{rentalId}/payment")
    public ResponseEntity<?> getRentalPayment(
            @PathVariable int rentalId,
            HttpSession session
    ) {

        Integer customerId = currentCustomerId(session);

        if (customerId == null) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("Please sign in as a customer to continue.");
        }

        try {

            Map<String, Object> rental =
                    customerPaymentDAO.getRentalPaymentDetail(
                            customerId,
                            rentalId
                    );

            if (rental == null) {
                return ResponseEntity
                        .status(HttpStatus.NOT_FOUND)
                        .body("This rental does not belong to your account.");
            }

            return ResponseEntity.ok(rental);

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Database error while loading the payment details.");
        }
    }

    // =====================================================
    // SUBMIT SPLIT PAYMENT
    // =====================================================

    @PostMapping("/rentals/{rentalId}/payment")
    public ResponseEntity<?> submitPayment(
            @PathVariable int rentalId,
            @RequestBody(required = false) SplitPaymentRequest request,
            HttpSession session
    ) {

        Integer customerId = currentCustomerId(session);

        if (customerId == null) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("Please sign in as a customer to continue.");
        }

        if (request == null) {
            return ResponseEntity
                    .badRequest()
                    .body("Payment details are required.");
        }

        try {

            customerPaymentDAO.submitSplitPayment(
                    customerId,
                    rentalId,
                    amountOrZero(request.cardAmount()),
                    amountOrZero(request.upiAmount()),
                    amountOrZero(request.cashAmount())
            );

            return ResponseEntity.ok(
                    "Payment submitted successfully. "
                    + "It will be confirmed once an administrator approves it."
            );

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Database error while submitting your payment.");
        }
    }

    // =====================================================
    // HELPERS
    // =====================================================

    private Integer currentCustomerId(HttpSession session) {

        Object role = session.getAttribute("userRole");
        Object customerId = session.getAttribute("customerId");

        if (!"CUSTOMER".equals(role) || !(customerId instanceof Integer id)) {
            return null;
        }

        return id;
    }

    private double amountOrZero(Double amount) {

        if (amount == null
                || Double.isNaN(amount)
                || Double.isInfinite(amount)) {

            return 0;
        }

        return amount;
    }

    public record SplitPaymentRequest(
            Double cardAmount,
            Double upiAmount,
            Double cashAmount
    ) {
    }
}
