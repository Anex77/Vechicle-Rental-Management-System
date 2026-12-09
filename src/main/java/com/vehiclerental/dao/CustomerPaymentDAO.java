package com.vehiclerental.dao;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import com.vehiclerental.DBConnection;
import com.vehiclerental.util.PaymentSchema;

/**
 * Customer facing payment queries.
 *
 * <p>All methods take the customer id from the authenticated HTTP session.
 * Ownership of a rental is always verified inside SQL with
 * {@code rental.customer_id = ?} so a crafted rental id coming from the
 * browser can never read or pay another customer's rental.</p>
 */
public class CustomerPaymentDAO {

    private static final double EPSILON = 0.009;

    private static final String PAYMENT_COLUMNS = """
            p.payment_id,
            p.rental_id,
            p.payment_date,
            p.amount,
            p.payment_method,
            p.payment_status
            """;

    // =====================================================
    // TOTAL SPENT
    //
    // Only approved (Paid) transactions count. Pending,
    // rejected and unpaid amounts are excluded.
    // =====================================================

    public double getTotalSpent(int customerId) throws SQLException {

        String query = """
                SELECT
                    COALESCE(SUM(p.amount), 0) AS total_spent
                FROM payment p
                INNER JOIN rental r
                    ON r.rental_id = p.rental_id
                WHERE r.customer_id = ?
                  AND p.payment_status = 'Paid'
                """;

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement = connection.prepareStatement(query)
        ) {

            statement.setInt(1, customerId);

            try (ResultSet resultSet = statement.executeQuery()) {
                return resultSet.next()
                        ? round(resultSet.getDouble("total_spent"))
                        : 0;
            }
        }
    }

    public Map<String, Object> getPaymentSummary(int customerId)
            throws SQLException {

        PaymentSchema.ensure();

        String query = """
                SELECT
                    COALESCE(SUM(CASE WHEN p.payment_status = 'Paid'
                        THEN p.amount ELSE 0 END), 0) AS total_spent,
                    COALESCE(SUM(CASE WHEN p.payment_status = 'Pending'
                        THEN p.amount ELSE 0 END), 0) AS pending_amount,
                    COALESCE(SUM(CASE WHEN p.payment_status = 'Rejected'
                        THEN p.amount ELSE 0 END), 0) AS rejected_amount,
                    COALESCE(SUM(CASE WHEN p.payment_status = 'Paid'
                        THEN 1 ELSE 0 END), 0) AS paid_count,
                    COALESCE(SUM(CASE WHEN p.payment_status = 'Pending'
                        THEN 1 ELSE 0 END), 0) AS pending_count,
                    COALESCE(SUM(CASE WHEN p.payment_status = 'Rejected'
                        THEN 1 ELSE 0 END), 0) AS rejected_count
                FROM payment p
                INNER JOIN rental r
                    ON r.rental_id = p.rental_id
                WHERE r.customer_id = ?
                """;

        Map<String, Object> summary = new LinkedHashMap<>();

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement = connection.prepareStatement(query)
        ) {

            statement.setInt(1, customerId);

            try (ResultSet resultSet = statement.executeQuery()) {

                if (resultSet.next()) {

                    summary.put(
                            "totalSpent",
                            round(resultSet.getDouble("total_spent"))
                    );
                    summary.put(
                            "pendingAmount",
                            round(resultSet.getDouble("pending_amount"))
                    );
                    summary.put(
                            "rejectedAmount",
                            round(resultSet.getDouble("rejected_amount"))
                    );
                    summary.put(
                            "paidTransactions",
                            resultSet.getInt("paid_count")
                    );
                    summary.put(
                            "pendingTransactions",
                            resultSet.getInt("pending_count")
                    );
                    summary.put(
                            "rejectedTransactions",
                            resultSet.getInt("rejected_count")
                    );

                } else {

                    summary.put("totalSpent", 0.0);
                    summary.put("pendingAmount", 0.0);
                    summary.put("rejectedAmount", 0.0);
                    summary.put("paidTransactions", 0);
                    summary.put("pendingTransactions", 0);
                    summary.put("rejectedTransactions", 0);

                }
            }
        }

        return summary;
    }

    // =====================================================
    // CUSTOMER RENTALS WITH PAYMENT SUMMARY
    // =====================================================

    public List<Map<String, Object>> getCustomerRentals(int customerId)
            throws SQLException {

        PaymentSchema.ensure();

        String rentalQuery = """
                SELECT
                    r.rental_id,
                    r.customer_id,
                    r.vehicle_id,
                    r.rental_date,
                    r.return_date,
                    r.actual_return_date,
                    r.total_amount,
                    r.status,
                    v.brand,
                    v.model,
                    v.registration_number,
                    v.image_path
                FROM rental r
                INNER JOIN vehicle v
                    ON v.vehicle_id = r.vehicle_id
                WHERE r.customer_id = ?
                ORDER BY r.rental_date DESC, r.rental_id DESC
                """;

        String paymentQuery = """
                SELECT
                    %s
                FROM payment p
                INNER JOIN rental r
                    ON r.rental_id = p.rental_id
                WHERE r.customer_id = ?
                ORDER BY p.payment_date DESC, p.payment_id DESC
                """.formatted(PAYMENT_COLUMNS);

        List<Map<String, Object>> rentals = new ArrayList<>();

        try (Connection connection = DBConnection.getConnection()) {

            Map<Integer, List<Map<String, Object>>> paymentsByRental =
                    new HashMap<>();

            try (
                    PreparedStatement statement =
                            connection.prepareStatement(paymentQuery)
            ) {

                statement.setInt(1, customerId);

                try (ResultSet resultSet = statement.executeQuery()) {

                    while (resultSet.next()) {

                        Map<String, Object> payment = mapPayment(resultSet);

                        paymentsByRental
                                .computeIfAbsent(
                                        (Integer) payment.get("rentalId"),
                                        key -> new ArrayList<>()
                                )
                                .add(payment);
                    }
                }
            }

            try (
                    PreparedStatement statement =
                            connection.prepareStatement(rentalQuery)
            ) {

                statement.setInt(1, customerId);

                try (ResultSet resultSet = statement.executeQuery()) {

                    while (resultSet.next()) {

                        int rentalId = resultSet.getInt("rental_id");

                        rentals.add(
                                buildRentalSummary(
                                        resultSet,
                                        paymentsByRental.getOrDefault(
                                                rentalId,
                                                List.of()
                                        )
                                )
                        );
                    }
                }
            }
        }

        return rentals;
    }

    // =====================================================
    // SINGLE RENTAL PAYMENT DETAIL (payment page)
    // =====================================================

    public Map<String, Object> getRentalPaymentDetail(
            int customerId,
            int rentalId
    ) throws SQLException {

        PaymentSchema.ensure();

        String rentalQuery = """
                SELECT
                    r.rental_id,
                    r.customer_id,
                    r.vehicle_id,
                    r.rental_date,
                    r.return_date,
                    r.actual_return_date,
                    r.total_amount,
                    r.status,
                    v.brand,
                    v.model,
                    v.registration_number,
                    v.image_path
                FROM rental r
                INNER JOIN vehicle v
                    ON v.vehicle_id = r.vehicle_id
                WHERE r.rental_id = ?
                  AND r.customer_id = ?
                """;

        String paymentQuery = """
                SELECT
                    %s
                FROM payment p
                WHERE p.rental_id = ?
                ORDER BY p.payment_date DESC, p.payment_id DESC
                """.formatted(PAYMENT_COLUMNS);

        try (Connection connection = DBConnection.getConnection()) {

            try (
                    PreparedStatement statement =
                            connection.prepareStatement(rentalQuery)
            ) {

                statement.setInt(1, rentalId);
                statement.setInt(2, customerId);

                try (ResultSet resultSet = statement.executeQuery()) {

                    if (!resultSet.next()) {
                        return null;
                    }

                    List<Map<String, Object>> payments = new ArrayList<>();

                    try (
                            PreparedStatement paymentStatement =
                                    connection.prepareStatement(paymentQuery)
                    ) {

                        paymentStatement.setInt(1, rentalId);

                        try (ResultSet paymentSet =
                                     paymentStatement.executeQuery()) {

                            while (paymentSet.next()) {
                                payments.add(mapPayment(paymentSet));
                            }
                        }
                    }

                    return buildRentalSummary(resultSet, payments);
                }
            }
        }
    }

    // =====================================================
    // SUBMIT SPLIT PAYMENT
    //
    // Every method is stored as its own Pending transaction and
    // stays Pending until an administrator approves it.
    //
    // Pending (unapproved) rows for the same rental are replaced so
    // the customer cannot create duplicate invoices. Approved rows
    // are never touched - they reduce the remaining balance instead.
    // =====================================================

    public void submitSplitPayment(
            int customerId,
            int rentalId,
            double cardAmount,
            double upiAmount,
            double cashAmount
    ) throws SQLException {

        PaymentSchema.ensure();

        double card = normalizeAmount(cardAmount);
        double upi = normalizeAmount(upiAmount);
        double cash = normalizeAmount(cashAmount);

        if (card < 0 || upi < 0 || cash < 0) {
            throw new IllegalArgumentException(
                    "Payment amounts cannot be negative."
            );
        }

        if (card + upi + cash <= 0) {
            throw new IllegalArgumentException(
                    "Enter an amount for at least one payment method."
            );
        }

        Connection connection = DBConnection.getConnection();

        try {

            connection.setAutoCommit(false);

            double rentalTotal;
            String rentalStatus;
            java.sql.Date rentalDate;

            try (
                    PreparedStatement statement = connection.prepareStatement(
                            """
                            SELECT total_amount, status, rental_date
                            FROM rental
                            WHERE rental_id = ?
                              AND customer_id = ?
                            FOR UPDATE
                            """
                    )
            ) {

                statement.setInt(1, rentalId);
                statement.setInt(2, customerId);

                try (ResultSet resultSet = statement.executeQuery()) {

                    if (!resultSet.next()) {
                        throw new IllegalArgumentException(
                                "Rental not found for your account."
                        );
                    }

                    rentalTotal = resultSet.getDouble("total_amount");
                    rentalStatus = resultSet.getString("status");
                    rentalDate = resultSet.getDate("rental_date");
                }
            }

            if ("Cancelled".equalsIgnoreCase(rentalStatus)) {
                throw new IllegalArgumentException(
                        "This rental has been cancelled and can no longer be paid."
                );
            }

            if (rentalTotal <= 0) {
                throw new IllegalArgumentException(
                        "This rental does not have a payable amount."
                );
            }

            double paid = 0;

            List<Integer> pendingPaymentIds = new ArrayList<>();

            int paymentRows = 0;
            int legacyPlaceholderId = -1;

            try (
                    PreparedStatement statement = connection.prepareStatement(
                            """
                            SELECT payment_id, amount, payment_method,
                                   payment_status, payment_date
                            FROM payment
                            WHERE rental_id = ?
                            FOR UPDATE
                            """
                    )
            ) {

                statement.setInt(1, rentalId);

                try (ResultSet resultSet = statement.executeQuery()) {

                    while (resultSet.next()) {

                        paymentRows++;

                        int paymentId = resultSet.getInt("payment_id");
                        double rowAmount = resultSet.getDouble("amount");
                        String method = resultSet.getString("payment_method");
                        java.sql.Date rowDate =
                                resultSet.getDate("payment_date");
                        String status = resultSet.getString("payment_status");

                        if ("Paid".equalsIgnoreCase(status)) {

                            paid += rowAmount;

                        } else if ("Pending".equalsIgnoreCase(status)) {

                            pendingPaymentIds.add(paymentId);

                            /*
                             * Bookings used to auto-create a single
                             * Pending "Cash / full total" row on the
                             * rental date. It is not a real customer
                             * submission, so it must not block payment.
                             */

                            if (paymentRows == 1
                                    && "Cash".equalsIgnoreCase(method)
                                    && Math.abs(
                                            round(rowAmount)
                                                    - round(rentalTotal)
                                    ) <= EPSILON
                                    && rowDate != null
                                    && rentalDate != null
                                    && rowDate.toLocalDate().equals(
                                            rentalDate.toLocalDate()
                                    )) {

                                legacyPlaceholderId = paymentId;
                            }
                        }
                    }
                }
            }

            double remaining = round(rentalTotal - paid);

            if (remaining <= EPSILON) {
                throw new IllegalArgumentException(
                        "This rental is already fully paid."
                );
            }

            if (!pendingPaymentIds.isEmpty()) {

                boolean onlyLegacyPlaceholder =
                        paymentRows == 1
                                && pendingPaymentIds.size() == 1
                                && legacyPlaceholderId
                                        == pendingPaymentIds.get(0);

                if (!onlyLegacyPlaceholder) {
                    throw new IllegalArgumentException(
                            "A payment for this rental is already awaiting "
                            + "admin approval. Please wait until it has been "
                            + "verified before submitting another payment."
                    );
                }
            }

            double allocated = round(card + upi + cash);

            if (allocated > remaining + EPSILON) {
                throw new IllegalArgumentException(
                        String.format(
                                Locale.ENGLISH,
                                "Allocated amount cannot exceed the remaining balance of ₹%,.2f",
                                remaining
                        )
                );
            }

            /*
             * Replace unapproved allocations so a re-submission does not
             * leave two active invoices for the same rental.
             */

            if (!pendingPaymentIds.isEmpty()) {

                try (
                        PreparedStatement statement = connection.prepareStatement(
                                "DELETE FROM payment WHERE payment_id = ?"
                        )
                ) {

                    for (int paymentId : pendingPaymentIds) {
                        statement.setInt(1, paymentId);
                        statement.addBatch();
                    }

                    statement.executeBatch();
                }
            }

            String insertQuery = """
                    INSERT INTO payment
                    (
                        rental_id,
                        payment_date,
                        amount,
                        payment_method,
                        payment_status
                    )
                    VALUES (?, ?, ?, ?, 'Pending')
                    """;

            try (
                    PreparedStatement statement =
                            connection.prepareStatement(insertQuery)
            ) {

                addSplitRow(statement, rentalId, card, "Card");
                addSplitRow(statement, rentalId, upi, "UPI");
                addSplitRow(statement, rentalId, cash, "Cash");

                statement.executeBatch();
            }

            connection.commit();

        } catch (SQLException e) {

            rollback(connection);
            throw e;

        } catch (RuntimeException e) {

            rollback(connection);
            throw e;

        } finally {

            try {
                connection.setAutoCommit(true);
            } catch (SQLException ignored) {
            }

            connection.close();
        }
    }

    // =====================================================
    // HELPERS
    // =====================================================

    private void addSplitRow(
            PreparedStatement statement,
            int rentalId,
            double amount,
            String method
    ) throws SQLException {

        if (amount <= 0) {
            return;
        }

        statement.setInt(1, rentalId);
        statement.setDate(
                2,
                java.sql.Date.valueOf(LocalDate.now())
        );
        statement.setDouble(3, round(amount));
        statement.setString(4, method);
        statement.addBatch();
    }

    private Map<String, Object> mapPayment(ResultSet resultSet)
            throws SQLException {

        Map<String, Object> payment = new LinkedHashMap<>();

        payment.put("paymentId", resultSet.getInt("payment_id"));
        payment.put("rentalId", resultSet.getInt("rental_id"));

        java.sql.Date date = resultSet.getDate("payment_date");

        payment.put(
                "paymentDate",
                date == null ? null : date.toString()
        );
        payment.put("amount", round(resultSet.getDouble("amount")));
        payment.put("method", resultSet.getString("payment_method"));
        payment.put("status", resultSet.getString("payment_status"));

        return payment;
    }

    private Map<String, Object> buildRentalSummary(
            ResultSet resultSet,
            List<Map<String, Object>> payments
    ) throws SQLException {

        int rentalId = resultSet.getInt("rental_id");

        String brand = resultSet.getString("brand");
        String model = resultSet.getString("model");

        double rentalTotal = round(
                resultSet.getDouble("total_amount")
        );

        double paidAmount = 0;
        double pendingAmount = 0;
        double rejectedAmount = 0;

        int paidCount = 0;
        int pendingCount = 0;
        int rejectedCount = 0;

        StringBuilder breakdown = new StringBuilder();

        for (Map<String, Object> payment : payments) {

            String status = String.valueOf(payment.get("status"));
            double amount = (double) payment.get("amount");

            if ("Paid".equalsIgnoreCase(status)) {
                paidAmount += amount;
                paidCount++;
            } else if ("Pending".equalsIgnoreCase(status)) {
                pendingAmount += amount;
                pendingCount++;
            } else if ("Rejected".equalsIgnoreCase(status)) {
                rejectedAmount += amount;
                rejectedCount++;
            }

            if (breakdown.length() > 0) {
                breakdown.append("  •  ");
            }

            breakdown.append(payment.get("method"))
                    .append(' ')
                    .append(formatCurrency(amount));

            if (!"Paid".equalsIgnoreCase(status)) {
                breakdown.append(" (").append(status).append(')');
            }
        }

        double remaining = Math.max(
                0,
                round(rentalTotal - paidAmount)
        );

        String status = String.valueOf(resultSet.getString("status"));

        Map<String, Object> rental = new LinkedHashMap<>();

        rental.put("rentalId", rentalId);
        rental.put("customerId", resultSet.getInt("customer_id"));
        rental.put("vehicleId", resultSet.getInt("vehicle_id"));
        rental.put("vehicleBrand", brand);
        rental.put("vehicleModel", model);
        rental.put("vehicleName", (brand + " " + model).trim());
        rental.put(
                "registrationNumber",
                resultSet.getString("registration_number")
        );
        rental.put("imagePath", resultSet.getString("image_path"));
        rental.put("rentalDate", dateString(resultSet, "rental_date"));
        rental.put("returnDate", dateString(resultSet, "return_date"));
        rental.put(
                "actualReturnDate",
                dateString(resultSet, "actual_return_date")
        );
        rental.put("totalAmount", rentalTotal);
        rental.put("status", status);
        rental.put("paidAmount", round(paidAmount));
        rental.put("pendingAmount", round(pendingAmount));
        rental.put("rejectedAmount", round(rejectedAmount));
        rental.put("paidCount", paidCount);
        rental.put("pendingCount", pendingCount);
        rental.put("rejectedCount", rejectedCount);
        rental.put("remainingAmount", remaining);
        rental.put(
                "paymentStatus",
                derivePaymentStatus(
                        rentalTotal,
                        paidAmount,
                        pendingCount,
                        rejectedCount
                )
        );
        rental.put(
                "paymentBreakdown",
                breakdown.length() == 0
                        ? "No payments recorded"
                        : breakdown.toString()
        );
        rental.put(
                "canPay",
                remaining > EPSILON
                        && !"Cancelled".equalsIgnoreCase(status)
        );
        rental.put("payments", payments);

        return rental;
    }

    private String derivePaymentStatus(
            double rentalTotal,
            double paidAmount,
            int pendingCount,
            int rejectedCount
    ) {

        if (rentalTotal > 0 && paidAmount + EPSILON >= rentalTotal) {
            return "Paid";
        }

        if (paidAmount > EPSILON) {
            return "Partially Paid";
        }

        if (pendingCount > 0) {
            return "Pending";
        }

        if (rejectedCount > 0) {
            return "Rejected";
        }

        return "Pending";
    }

    private String dateString(
            ResultSet resultSet,
            String column
    ) throws SQLException {

        java.sql.Date date = resultSet.getDate(column);

        return date == null ? null : date.toString();
    }

    private double normalizeAmount(double amount) {

        if (Double.isNaN(amount) || Double.isInfinite(amount)) {
            return 0;
        }

        return round(amount);
    }

    private double round(double value) {
        return Math.round(value * 100.0) / 100.0;
    }

    private String formatCurrency(double amount) {
        return String.format(Locale.ENGLISH, "₹%,.2f", amount);
    }

    private void rollback(Connection connection) {

        try {
            connection.rollback();
        } catch (SQLException ignored) {
        }
    }
}
