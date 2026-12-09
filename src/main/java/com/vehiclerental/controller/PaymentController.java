package com.vehiclerental.controller;

import java.time.LocalDate;
import java.util.List;

import jakarta.servlet.http.HttpSession;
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

import com.vehiclerental.dao.PaymentDAO;
import com.vehiclerental.model.Payment;
import com.vehiclerental.util.PaymentSchema;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {


    private final PaymentDAO paymentDAO =
            new PaymentDAO();


    // =====================================================
    // GET ALL PAYMENTS
    // =====================================================

    @GetMapping("/all")
    public ResponseEntity<?> getAllPayments() {

        try {
            PaymentSchema.ensure();
            return ResponseEntity.ok(
                    paymentDAO.getAllPayments()
            );
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Database error while loading payments: " + e.getMessage());
        }
    }

    @GetMapping("/mine")
    public ResponseEntity<?> getCustomerPayments(HttpSession session) {

        Object customerIdObject = session.getAttribute("customerId");
        if (!"CUSTOMER".equals(session.getAttribute("userRole"))
                || !(customerIdObject instanceof Integer customerId)) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("Please sign in as a customer to view payments.");
        }

        try {
            return ResponseEntity.ok(
                    paymentDAO.getPaymentsByCustomerId(customerId)
            );
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Database error while loading your payments.");
        }
    }

    // =====================================================
    // GET PAYMENT BY ID
    // =====================================================

    @GetMapping("/{id}")
    public ResponseEntity<?> getPaymentById(
            @PathVariable int id
    ) {

        try {

            Payment payment =
                    paymentDAO.getPaymentById(
                            id
                    );


            if (payment == null) {

                return ResponseEntity
                        .notFound()
                        .build();

            }


            return ResponseEntity.ok(
                    payment
            );

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(
                            HttpStatus.INTERNAL_SERVER_ERROR
                    )
                    .body(
                            "Database error while loading payment: "
                            + e.getMessage()
                    );

        }

    }


    // =====================================================
    // SEARCH
    // =====================================================

    @GetMapping("/search")
    public ResponseEntity<?> searchPayments(
            @RequestParam String keyword
    ) {

        try {

            return ResponseEntity.ok(
                    paymentDAO.searchPayments(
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
                            "Database error while searching payments: "
                            + e.getMessage()
                    );

        }

    }


    // =====================================================
    // GET RENTAL REMAINING AMOUNT
    // =====================================================

    @GetMapping("/rental/{rentalId}/remaining")
    public ResponseEntity<?> getRentalRemainingAmount(
            @PathVariable int rentalId
    ) {

        try {

            double rentalTotal =
                    paymentDAO.getRentalTotal(
                            rentalId
                    );


            if (
                    rentalTotal <= 0
            ) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "Rental not found."
                        );

            }


            double allocatedAmount =
                    paymentDAO.getRentalAllocatedAmount(
                            rentalId
                    );


            double remainingAmount =
                    paymentDAO.getRentalRemainingAmount(
                            rentalId
                    );


            return ResponseEntity.ok(
                    new RentalPaymentSummary(
                            rentalTotal,
                            allocatedAmount,
                            remainingAmount
                    )
            );

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(
                            HttpStatus.INTERNAL_SERVER_ERROR
                    )
                    .body(
                            "Database error while checking rental payment balance: "
                            + e.getMessage()
                    );

        }

    }


    // =====================================================
    // ADD SINGLE PAYMENT
    // =====================================================

    @PostMapping
    public ResponseEntity<String> addPayment(
            @RequestBody Payment payment
    ) {


        String validationError =
                validatePayment(
                        payment
                );


        if (
                validationError != null
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            validationError
                    );

        }


        try {

            boolean success =
                    paymentDAO.addPayment(
                            payment
                    );


            if (!success) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "Unable to add payment. The selected rental does not exist."
                        );

            }


            return ResponseEntity
                    .ok(
                            "Payment added successfully."
                    );

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            e.getMessage()
                    );

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(
                            HttpStatus.INTERNAL_SERVER_ERROR
                    )
                    .body(
                            "Database error while adding payment: "
                            + e.getMessage()
                    );

        }

    }


    // =====================================================
    // ADD SPLIT PAYMENT
    // =====================================================

    @PostMapping("/split")
    public ResponseEntity<String> addSplitPayment(
            @RequestBody List<Payment> payments
    ) {


        if (
                payments == null ||
                payments.isEmpty()
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "At least one payment is required."
                    );

        }


        for (
                Payment payment :
                payments
        ) {


            String validationError =
                    validatePayment(
                            payment
                    );


            if (
                    validationError != null
            ) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                validationError
                        );

            }

        }


        int rentalId =
                payments.get(0)
                        .getRentalId();


        String paymentDate =
                payments.get(0)
                        .getPaymentDate();


        for (
                Payment payment :
                payments
        ) {


            if (
                    payment.getRentalId()
                    != rentalId
            ) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "All split payments must belong to the same rental."
                        );

            }


            if (
                    !paymentDate.equals(
                            payment.getPaymentDate()
                    )
            ) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "All split payments must use the same payment date."
                        );

            }

        }


        try {

            boolean success =
                    paymentDAO.addSplitPayment(
                            payments
                    );


            if (!success) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "Unable to save split payment."
                        );

            }


            return ResponseEntity
                    .ok(
                            "Split payment added successfully."
                    );

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            e.getMessage()
                    );

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(
                            HttpStatus.INTERNAL_SERVER_ERROR
                    )
                    .body(
                            "Database error while adding split payment: "
                            + e.getMessage()
                    );

        }

    }


    // =====================================================
    // UPDATE PAYMENT
    // =====================================================

    @PutMapping("/{id}")
    public ResponseEntity<String> updatePayment(
            @PathVariable int id,
            @RequestBody Payment payment
    ) {


        String validationError =
                validatePayment(
                        payment
                );


        if (
                validationError != null
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            validationError
                    );

        }


        try {

            boolean success =
                    paymentDAO.updatePayment(
                            id,
                            payment
                    );


            if (!success) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "Unable to update payment."
                        );

            }


            return ResponseEntity
                    .ok(
                            "Payment updated successfully."
                    );

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            e.getMessage()
                    );

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(
                            HttpStatus.INTERNAL_SERVER_ERROR
                    )
                    .body(
                            "Database error while updating payment: "
                            + e.getMessage()
                    );

        }

    }


    // =====================================================
    // ADMIN - APPROVE PENDING PAYMENT
    // =====================================================

    @PostMapping("/{id}/approve")
    public ResponseEntity<String> approvePayment(
            @PathVariable int id,
            HttpSession session
    ) {

        if (!"ADMIN".equals(session.getAttribute("userRole"))) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("Administrator access required.");
        }

        return changePaymentStatus(id, "Paid");
    }


    // =====================================================
    // ADMIN - REJECT PENDING PAYMENT
    // =====================================================

    @PostMapping("/{id}/reject")
    public ResponseEntity<String> rejectPayment(
            @PathVariable int id,
            HttpSession session
    ) {

        if (!"ADMIN".equals(session.getAttribute("userRole"))) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("Administrator access required.");
        }

        return changePaymentStatus(id, "Rejected");
    }


    private ResponseEntity<String> changePaymentStatus(
            int paymentId,
            String newStatus
    ) {

        try {

            String result =
                    paymentDAO.changePendingPaymentStatus(
                            paymentId,
                            newStatus
                    );

            return switch (result) {

                case "OK" -> ResponseEntity.ok(
                        "Paid".equals(newStatus)
                                ? "Payment approved successfully."
                                : "Payment rejected."
                );

                case "NOT_FOUND" -> ResponseEntity
                        .status(HttpStatus.NOT_FOUND)
                        .body("Payment not found.");

                case "NOT_PENDING" -> ResponseEntity
                        .status(HttpStatus.CONFLICT)
                        .body("Only pending payments can be updated.");

                case "EXCEEDS" -> ResponseEntity
                        .status(HttpStatus.CONFLICT)
                        .body("Approving this payment would exceed the rental amount.");

                default -> ResponseEntity
                        .badRequest()
                        .body("Unsupported payment status.");
            };

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Database error while updating the payment status.");
        }
    }


    // =====================================================
    // DELETE PAYMENT
    // =====================================================

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deletePayment(
            @PathVariable int id
    ) {

        try {

            boolean success =
                    paymentDAO.deletePayment(
                            id
                    );


            if (!success) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "Payment not found."
                        );

            }


            return ResponseEntity
                    .ok(
                            "Payment deleted successfully."
                    );

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(
                            HttpStatus.INTERNAL_SERVER_ERROR
                    )
                    .body(
                            "Database error while deleting payment: "
                            + e.getMessage()
                    );

        }

    }


    // =====================================================
    // COMMON PAYMENT VALIDATION
    // =====================================================

    private String validatePayment(
            Payment payment
    ) {


        if (
                payment == null
        ) {

            return "Payment details are required.";

        }


        if (
                payment.getRentalId() <= 0
        ) {

            return "Please select a valid rental.";

        }


        if (
                payment.getPaymentDate() == null ||
                payment.getPaymentDate().isBlank()
        ) {

            return "Please provide a payment date.";

        }


        try {

            LocalDate.parse(
                    payment.getPaymentDate()
            );

        } catch (Exception e) {

            return "Invalid payment date.";

        }


        if (
                payment.getAmount() <= 0
        ) {

            return "Payment amount must be greater than zero.";

        }


        if (
                !isValidPaymentMethod(
                        payment.getPaymentMethod()
                )
        ) {

            return "Invalid payment method.";

        }


        if (
                !isValidPaymentStatus(
                        payment.getPaymentStatus()
                )
        ) {

            return "Invalid payment status.";

        }


        return null;

    }


    // =====================================================
    // PAYMENT METHOD VALIDATION
    // =====================================================

    private boolean isValidPaymentMethod(
            String paymentMethod
    ) {


        return "Cash".equals(
                    paymentMethod
                )
                ||
                "UPI".equals(
                    paymentMethod
                )
                ||
                "Card".equals(
                    paymentMethod
                );

    }


    // =====================================================
    // PAYMENT STATUS VALIDATION
    // =====================================================

    private boolean isValidPaymentStatus(
            String paymentStatus
    ) {


        return "Paid".equals(
                    paymentStatus
                )
                ||
                "Pending".equals(
                    paymentStatus
                )
                ||
                "Rejected".equals(
                    paymentStatus
                );

    }


    // =====================================================
    // RENTAL PAYMENT SUMMARY
    // =====================================================

    public static class RentalPaymentSummary {

        private final double rentalTotal;

        private final double allocatedAmount;

        private final double remainingAmount;


        public RentalPaymentSummary(
                double rentalTotal,
                double allocatedAmount,
                double remainingAmount
        ) {

            this.rentalTotal =
                    rentalTotal;

            this.allocatedAmount =
                    allocatedAmount;

            this.remainingAmount =
                    remainingAmount;

        }

        public double getRentalTotal() {

            return rentalTotal;

        }


        public double getAllocatedAmount() {

            return allocatedAmount;

        }


        public double getRemainingAmount() {

            return remainingAmount;

        }

    }

}