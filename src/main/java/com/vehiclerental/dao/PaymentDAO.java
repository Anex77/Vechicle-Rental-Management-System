package com.vehiclerental.dao;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import com.vehiclerental.DBConnection;
import com.vehiclerental.model.Payment;
import com.vehiclerental.util.PaymentSchema;

public class PaymentDAO {


    // =====================================================
    // GET ALL PAYMENTS
    // =====================================================

    public List<Payment> getAllPayments()
            throws SQLException {

        List<Payment> payments =
                new ArrayList<>();


        String query = """
                SELECT
                    p.payment_id,
                    p.rental_id,
                    CONCAT(
                        c.first_name,
                        ' ',
                        c.last_name
                    ) AS customer_name,
                    CONCAT(
                        v.brand,
                        ' ',
                        v.model
                    ) AS vehicle_name,
                    r.total_amount AS rental_total,
                    p.payment_date,
                    p.amount,
                    p.payment_method,
                    p.payment_status
                FROM payment p
                INNER JOIN rental r
                    ON p.rental_id = r.rental_id
                INNER JOIN customer c
                    ON r.customer_id = c.customer_id
                INNER JOIN vehicle v
                    ON r.vehicle_id = v.vehicle_id
                ORDER BY
                    p.payment_id DESC
                """;


        try (
                Connection connection =
                        DBConnection.getConnection();

                PreparedStatement statement =
                        connection.prepareStatement(query);

                ResultSet resultSet =
                        statement.executeQuery()
        ) {

            while (resultSet.next()) {

                payments.add(
                        mapPayment(resultSet)
                );

            }

        }


        return payments;

    }


    public void ensureCustomerPaymentRecords(int customerId) throws SQLException {
        String query = """
                INSERT INTO payment (
                    rental_id,
                    payment_date,
                    amount,
                    payment_method,
                    payment_status
                )
                SELECT
                    r.rental_id,
                    r.rental_date,
                    r.total_amount,
                    'Cash',
                    'Pending'
                FROM rental r
                LEFT JOIN payment p
                    ON p.rental_id = r.rental_id
                WHERE r.customer_id = ?
                  AND COALESCE(r.status, '') <> 'Cancelled'
                  AND p.payment_id IS NULL
                """;

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement = connection.prepareStatement(query)
        ) {
            statement.setInt(1, customerId);
            statement.executeUpdate();
        }
    }

    public List<Payment> getPaymentsByCustomerId(int customerId)
            throws SQLException {

        List<Payment> payments = new ArrayList<>();

        String query = """
                SELECT
                    p.payment_id,
                    p.rental_id,
                    CONCAT(c.first_name, ' ', c.last_name) AS customer_name,
                    CONCAT(v.brand, ' ', v.model) AS vehicle_name,
                    r.total_amount AS rental_total,
                    p.payment_date,
                    p.amount,
                    p.payment_method,
                    p.payment_status
                FROM payment p
                INNER JOIN rental r
                    ON r.rental_id = p.rental_id
                INNER JOIN customer c
                    ON c.customer_id = r.customer_id
                INNER JOIN vehicle v
                    ON v.vehicle_id = r.vehicle_id
                WHERE r.customer_id = ?
                ORDER BY p.payment_date DESC, p.payment_id DESC
                """;

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement = connection.prepareStatement(query)
        ) {

            statement.setInt(1, customerId);

            try (ResultSet resultSet = statement.executeQuery()) {
                while (resultSet.next()) {
                    payments.add(mapPayment(resultSet));
                }
            }
        }

        return payments;
    }


    // =====================================================
    // GET PAYMENT BY ID
    // =====================================================

    public Payment getPaymentById(
            int paymentId
    ) throws SQLException {

        String query = """
                SELECT
                    p.payment_id,
                    p.rental_id,
                    CONCAT(
                        c.first_name,
                        ' ',
                        c.last_name
                    ) AS customer_name,
                    CONCAT(
                        v.brand,
                        ' ',
                        v.model
                    ) AS vehicle_name,
                    r.total_amount AS rental_total,
                    p.payment_date,
                    p.amount,
                    p.payment_method,
                    p.payment_status
                FROM payment p
                INNER JOIN rental r
                    ON p.rental_id = r.rental_id
                INNER JOIN customer c
                    ON r.customer_id = c.customer_id
                INNER JOIN vehicle v
                    ON r.vehicle_id = v.vehicle_id
                WHERE
                    p.payment_id = ?
                """;


        try (
                Connection connection =
                        DBConnection.getConnection();

                PreparedStatement statement =
                        connection.prepareStatement(query)
        ) {

            statement.setInt(
                    1,
                    paymentId
            );


            try (
                    ResultSet resultSet =
                            statement.executeQuery()
            ) {

                if (resultSet.next()) {

                    return mapPayment(
                            resultSet
                    );

                }

            }

        }


        return null;

    }


    // =====================================================
    // SEARCH PAYMENTS
    // =====================================================

    public List<Payment> searchPayments(
            String keyword
    ) throws SQLException {

        List<Payment> payments =
                new ArrayList<>();


        String query = """
                SELECT
                    p.payment_id,
                    p.rental_id,
                    CONCAT(
                        c.first_name,
                        ' ',
                        c.last_name
                    ) AS customer_name,
                    CONCAT(
                        v.brand,
                        ' ',
                        v.model
                    ) AS vehicle_name,
                    r.total_amount AS rental_total,
                    p.payment_date,
                    p.amount,
                    p.payment_method,
                    p.payment_status
                FROM payment p
                INNER JOIN rental r
                    ON p.rental_id = r.rental_id
                INNER JOIN customer c
                    ON r.customer_id = c.customer_id
                INNER JOIN vehicle v
                    ON r.vehicle_id = v.vehicle_id
                WHERE
                    CAST(p.payment_id AS CHAR) LIKE ?
                    OR CAST(p.rental_id AS CHAR) LIKE ?
                    OR CONCAT(
                        c.first_name,
                        ' ',
                        c.last_name
                    ) LIKE ?
                    OR CONCAT(
                        v.brand,
                        ' ',
                        v.model
                    ) LIKE ?
                    OR p.payment_method LIKE ?
                    OR p.payment_status LIKE ?
                ORDER BY
                    p.payment_id DESC
                """;


        String search =
                "%" +
                keyword.trim() +
                "%";


        try (
                Connection connection =
                        DBConnection.getConnection();

                PreparedStatement statement =
                        connection.prepareStatement(query)
        ) {

            for (
                    int i = 1;
                    i <= 6;
                    i++
            ) {

                statement.setString(
                        i,
                        search
                );

            }


            try (
                    ResultSet resultSet =
                            statement.executeQuery()
            ) {

                while (resultSet.next()) {

                    payments.add(
                            mapPayment(
                                    resultSet
                            )
                    );

                }

            }

        }


        return payments;

    }


    // =====================================================
    // CHECK RENTAL EXISTS
    // =====================================================

    private boolean rentalExists(
            Connection connection,
            int rentalId
    ) throws SQLException {

        String query = """
                SELECT rental_id
                FROM rental
                WHERE rental_id = ?
                """;


        try (
                PreparedStatement statement =
                        connection.prepareStatement(query)
        ) {

            statement.setInt(
                    1,
                    rentalId
            );


            try (
                    ResultSet resultSet =
                            statement.executeQuery()
            ) {

                return resultSet.next();

            }

        }

    }


    // =====================================================
    // GET RENTAL TOTAL
    // =====================================================

    public double getRentalTotal(
            int rentalId
    ) throws SQLException {

        String query = """
                SELECT total_amount
                FROM rental
                WHERE rental_id = ?
                """;


        try (
                Connection connection =
                        DBConnection.getConnection();

                PreparedStatement statement =
                        connection.prepareStatement(query)
        ) {

            statement.setInt(
                    1,
                    rentalId
            );


            try (
                    ResultSet resultSet =
                            statement.executeQuery()
            ) {

                if (resultSet.next()) {

                    return resultSet.getDouble(
                            "total_amount"
                    );

                }

            }

        }


        return 0;

    }


    // =====================================================
    // GET ALREADY PAID AMOUNT
    //
    // IMPORTANT:
    // Only Paid transactions count as money collected.
    // Pending transactions do not reduce the balance.
    // =====================================================

    public double getRentalAllocatedAmount(
            int rentalId
    ) throws SQLException {

        String query = """
                SELECT
                    COALESCE(
                        SUM(amount),
                        0
                    ) AS allocated_amount
                FROM payment
                WHERE
                    rental_id = ?
                    AND payment_status = 'Paid'
                """;


        try (
                Connection connection =
                        DBConnection.getConnection();

                PreparedStatement statement =
                        connection.prepareStatement(query)
        ) {

            statement.setInt(
                    1,
                    rentalId
            );


            try (
                    ResultSet resultSet =
                            statement.executeQuery()
            ) {

                if (resultSet.next()) {

                    return resultSet.getDouble(
                            "allocated_amount"
                    );

                }

            }

        }


        return 0;

    }


    // =====================================================
    // GET REMAINING AMOUNT
    // =====================================================

    public double getRentalRemainingAmount(
            int rentalId
    ) throws SQLException {

        double rentalTotal =
                getRentalTotal(
                        rentalId
                );


        double alreadyPaid =
                getRentalAllocatedAmount(
                        rentalId
                );


        return Math.max(
                0,
                rentalTotal -
                alreadyPaid
        );

    }


    // =====================================================
    // ADD SINGLE PAYMENT
    // =====================================================

    public boolean createInitialPaymentForRental(
            Connection connection,
            int rentalId,
            double amount,
            LocalDate paymentDate
    ) throws SQLException {

        if (connection == null || rentalId <= 0 || amount <= 0) {
            return false;
        }

        String query = """
                INSERT INTO payment
                (
                    rental_id,
                    payment_date,
                    amount,
                    payment_method,
                    payment_status
                )
                SELECT
                    ?,
                    ?,
                    ?,
                    'Cash',
                    'Pending'
                WHERE NOT EXISTS (
                    SELECT 1
                    FROM payment
                    WHERE rental_id = ?
                    LIMIT 1
                )
                """;

        try (PreparedStatement statement = connection.prepareStatement(query)) {
            statement.setInt(1, rentalId);
            statement.setDate(2, java.sql.Date.valueOf(paymentDate));
            statement.setDouble(3, amount);
            statement.setInt(4, rentalId);
            return statement.executeUpdate() > 0;
        }
    }

    public boolean addPayment(
            Payment payment
    ) throws SQLException {

        Connection connection =
                DBConnection.getConnection();


        try {

            connection.setAutoCommit(
                    false
            );


            if (
                    !rentalExists(
                            connection,
                            payment.getRentalId()
                    )
            ) {

                connection.rollback();

                return false;

            }


            double rentalTotal =
                    getRentalTotalForUpdate(
                            connection,
                            payment.getRentalId()
                    );


            double alreadyPaid =
                    getAllocatedAmount(
                            connection,
                            payment.getRentalId()
                    );


            double newTotal =
                    alreadyPaid +
                    payment.getAmount();


            if (
                    newTotal >
                    rentalTotal + 0.01
            ) {

                throw new IllegalArgumentException(
                        String.format(
                                "Payment exceeds the remaining rental balance. Remaining: ₹%.2f",
                                Math.max(
                                        0,
                                        rentalTotal -
                                        alreadyPaid
                                )
                        )
                );

            }


            String query = """
                    INSERT INTO payment
                    (
                        rental_id,
                        payment_date,
                        amount,
                        payment_method,
                        payment_status
                    )
                    VALUES
                    (
                        ?,
                        ?,
                        ?,
                        ?,
                        ?
                    )
                    """;


            try (
                    PreparedStatement statement =
                            connection.prepareStatement(query)
            ) {

                statement.setInt(
                        1,
                        payment.getRentalId()
                );


                statement.setDate(
                        2,
                        java.sql.Date.valueOf(
                                payment.getPaymentDate()
                        )
                );


                statement.setDouble(
                        3,
                        payment.getAmount()
                );


                statement.setString(
                        4,
                        payment.getPaymentMethod()
                );


                statement.setString(
                        5,
                        payment.getPaymentStatus()
                );


                boolean success =
                        statement.executeUpdate() > 0;


                if (success) {

                    connection.commit();

                } else {

                    connection.rollback();

                }


                return success;

            }

        } catch (Exception e) {

            try {

                connection.rollback();

            } catch (SQLException ignored) {
            }


            throw e;

        } finally {

            try {

                connection.setAutoCommit(
                        true
                );

            } catch (SQLException ignored) {
            }


            connection.close();

        }

    }


    // =====================================================
    // ADD SPLIT PAYMENT
    // =====================================================

    public boolean addSplitPayment(
            List<Payment> payments
    ) throws SQLException {

        if (
                payments == null ||
                payments.isEmpty()
        ) {

            throw new IllegalArgumentException(
                    "At least one payment is required."
            );

        }


        int rentalId =
                payments.get(0)
                        .getRentalId();


        String paymentDate =
                payments.get(0)
                        .getPaymentDate();


        Connection connection =
                DBConnection.getConnection();


        try {

            connection.setAutoCommit(
                    false
            );


            double rentalTotal =
                    getRentalTotalForUpdate(
                            connection,
                            rentalId
                    );


            if (
                    rentalTotal <= 0
            ) {

                throw new IllegalArgumentException(
                        "Rental not found."
                );

            }


            double alreadyPaid =
                    getAllocatedAmount(
                            connection,
                            rentalId
                    );


            double splitTotal =
                    0;


            for (
                    Payment payment :
                    payments
            ) {

                if (
                        payment.getRentalId()
                        != rentalId
                ) {

                    throw new IllegalArgumentException(
                            "All split payments must belong to the same rental."
                    );

                }


                if (
                        !paymentDate.equals(
                                payment.getPaymentDate()
                        )
                ) {

                    throw new IllegalArgumentException(
                            "All split payments must use the same payment date."
                    );

                }


                if (
                        payment.getAmount() <= 0
                ) {

                    throw new IllegalArgumentException(
                            "Every split payment amount must be greater than zero."
                    );

                }


                validatePaymentMethod(
                        payment.getPaymentMethod()
                );


                validatePaymentStatus(
                        payment.getPaymentStatus()
                );


                splitTotal +=
                        payment.getAmount();

            }


            if (
                    splitTotal >
                    (rentalTotal - alreadyPaid)
                    + 0.01
            ) {

                throw new IllegalArgumentException(
                        String.format(
                                "Split payment exceeds the remaining rental balance of ₹%.2f",
                                Math.max(
                                        0,
                                        rentalTotal -
                                        alreadyPaid
                                )
                        )
                );

            }


            String query = """
                    INSERT INTO payment
                    (
                        rental_id,
                        payment_date,
                        amount,
                        payment_method,
                        payment_status
                    )
                    VALUES
                    (
                        ?,
                        ?,
                        ?,
                        ?,
                        ?
                    )
                    """;


            try (
                    PreparedStatement statement =
                            connection.prepareStatement(query)
            ) {

                for (
                        Payment payment :
                        payments
                ) {

                    statement.setInt(
                            1,
                            payment.getRentalId()
                    );


                    statement.setDate(
                            2,
                            java.sql.Date.valueOf(
                                    payment.getPaymentDate()
                            )
                    );


                    statement.setDouble(
                            3,
                            payment.getAmount()
                    );


                    statement.setString(
                            4,
                            payment.getPaymentMethod()
                    );


                    statement.setString(
                            5,
                            payment.getPaymentStatus()
                    );


                    statement.addBatch();

                }


                int[] results =
                        statement.executeBatch();


                for (
                        int result :
                        results
                ) {

                    if (
                            result <= 0
                    ) {

                        connection.rollback();

                        return false;

                    }

                }


                connection.commit();

                return true;

            }

        } catch (Exception e) {

            try {

                connection.rollback();

            } catch (SQLException ignored) {
            }


            throw e;

        } finally {

            try {

                connection.setAutoCommit(
                        true
                );

            } catch (SQLException ignored) {
            }


            connection.close();

        }

    }


    // =====================================================
    // UPDATE PAYMENT
    // =====================================================

    public boolean updatePayment(
            int paymentId,
            Payment payment
    ) throws SQLException {

        Connection connection =
                DBConnection.getConnection();


        try {

            connection.setAutoCommit(
                    false
            );


            if (
                    !rentalExists(
                            connection,
                            payment.getRentalId()
                    )
            ) {

                connection.rollback();

                return false;

            }


            double rentalTotal =
                    getRentalTotalForUpdate(
                            connection,
                            payment.getRentalId()
                    );


            double alreadyPaid =
                    getAllocatedAmountExcludingPayment(
                            connection,
                            payment.getRentalId(),
                            paymentId
                    );


            double newTotal =
                    alreadyPaid +
                    payment.getAmount();


            if (
                    newTotal >
                    rentalTotal + 0.01
            ) {

                throw new IllegalArgumentException(
                        String.format(
                                "Payment exceeds the remaining rental balance of ₹%.2f",
                                Math.max(
                                        0,
                                        rentalTotal -
                                        alreadyPaid
                                )
                        )
                );

            }


            String query = """
                    UPDATE payment
                    SET
                        rental_id = ?,
                        payment_date = ?,
                        amount = ?,
                        payment_method = ?,
                        payment_status = ?
                    WHERE payment_id = ?
                    """;


            try (
                    PreparedStatement statement =
                            connection.prepareStatement(query)
            ) {

                statement.setInt(
                        1,
                        payment.getRentalId()
                );


                statement.setDate(
                        2,
                        java.sql.Date.valueOf(
                                payment.getPaymentDate()
                        )
                );


                statement.setDouble(
                        3,
                        payment.getAmount()
                );


                statement.setString(
                        4,
                        payment.getPaymentMethod()
                );


                statement.setString(
                        5,
                        payment.getPaymentStatus()
                );


                statement.setInt(
                        6,
                        paymentId
                );


                boolean success =
                        statement.executeUpdate() > 0;


                if (success) {

                    connection.commit();

                } else {

                    connection.rollback();

                }


                return success;

            }

        } catch (Exception e) {

            try {

                connection.rollback();

            } catch (SQLException ignored) {
            }


            throw e;

        } finally {

            try {

                connection.setAutoCommit(
                        true
                );

            } catch (SQLException ignored) {
            }


            connection.close();

        }

    }


    // =====================================================
    // DELETE PAYMENT
    // =====================================================

    public boolean deletePayment(
            int paymentId
    ) throws SQLException {

        String query = """
                DELETE FROM payment
                WHERE payment_id = ?
                """;


        try (
                Connection connection =
                        DBConnection.getConnection();

                PreparedStatement statement =
                        connection.prepareStatement(query)
        ) {

            statement.setInt(
                    1,
                    paymentId
            );


            return statement.executeUpdate() > 0;

        }

    }


    // =====================================================
    // APPROVE / REJECT A PENDING PAYMENT
    //
    // Used by the administrator payment workflow. A payment can
    // only leave the Pending state once, and approval never lets the
    // approved total exceed the rental amount.
    // =====================================================

    public String changePendingPaymentStatus(
            int paymentId,
            String newStatus
    ) throws SQLException {

        PaymentSchema.ensure();

        if (!"Paid".equals(newStatus) && !"Rejected".equals(newStatus)) {
            return "INVALID_STATUS";
        }

        Connection connection = DBConnection.getConnection();

        try {

            connection.setAutoCommit(false);

            int rentalId;
            double amount;
            String currentStatus;
            double rentalTotal;

            try (
                    PreparedStatement statement =
                            connection.prepareStatement(
                                    """
                                    SELECT
                                        p.rental_id,
                                        p.amount,
                                        p.payment_status,
                                        r.total_amount
                                    FROM payment p
                                    INNER JOIN rental r
                                        ON r.rental_id = p.rental_id
                                    WHERE p.payment_id = ?
                                    FOR UPDATE
                                    """
                            )
            ) {

                statement.setInt(1, paymentId);

                try (ResultSet resultSet = statement.executeQuery()) {

                    if (!resultSet.next()) {
                        connection.rollback();
                        return "NOT_FOUND";
                    }

                    rentalId = resultSet.getInt("rental_id");
                    amount = resultSet.getDouble("amount");
                    currentStatus = resultSet.getString("payment_status");
                    rentalTotal = resultSet.getDouble("total_amount");
                }
            }

            if (!"Pending".equalsIgnoreCase(currentStatus)) {
                connection.rollback();
                return "NOT_PENDING";
            }

            if ("Paid".equals(newStatus)) {

                double alreadyPaid =
                        getAllocatedAmountExcludingPayment(
                                connection,
                                rentalId,
                                paymentId
                        );

                if (alreadyPaid + amount > rentalTotal + 0.01) {
                    connection.rollback();
                    return "EXCEEDS";
                }
            }

            try (
                    PreparedStatement statement =
                            connection.prepareStatement(
                                    """
                                    UPDATE payment
                                    SET payment_status = ?
                                    WHERE payment_id = ?
                                      AND payment_status = 'Pending'
                                    """
                            )
            ) {

                statement.setString(1, newStatus);
                statement.setInt(2, paymentId);

                if (statement.executeUpdate() == 0) {
                    connection.rollback();
                    return "NOT_PENDING";
                }
            }

            connection.commit();

            return "OK";

        } catch (SQLException e) {

            try {
                connection.rollback();
            } catch (SQLException ignored) {
            }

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
    // GET RENTAL TOTAL WITH LOCK
    // =====================================================

    private double getRentalTotalForUpdate(
            Connection connection,
            int rentalId
    ) throws SQLException {

        String query = """
                SELECT total_amount
                FROM rental
                WHERE rental_id = ?
                FOR UPDATE
                """;


        try (
                PreparedStatement statement =
                        connection.prepareStatement(query)
        ) {

            statement.setInt(
                    1,
                    rentalId
            );


            try (
                    ResultSet resultSet =
                            statement.executeQuery()
            ) {

                if (resultSet.next()) {

                    return resultSet.getDouble(
                            "total_amount"
                    );

                }

            }

        }


        return 0;

    }


    // =====================================================
    // GET ALREADY PAID AMOUNT - INTERNAL
    // =====================================================

    private double getAllocatedAmount(
            Connection connection,
            int rentalId
    ) throws SQLException {

        String query = """
                SELECT
                    COALESCE(
                        SUM(amount),
                        0
                    ) AS allocated_amount
                FROM payment
                WHERE
                    rental_id = ?
                    AND payment_status = 'Paid'
                """;


        try (
                PreparedStatement statement =
                        connection.prepareStatement(query)
        ) {

            statement.setInt(
                    1,
                    rentalId
            );


            try (
                    ResultSet resultSet =
                            statement.executeQuery()
            ) {

                if (resultSet.next()) {

                    return resultSet.getDouble(
                            "allocated_amount"
                    );

                }

            }

        }


        return 0;

    }


    // =====================================================
    // GET ALREADY PAID EXCLUDING CURRENT
    // =====================================================

    private double getAllocatedAmountExcludingPayment(
            Connection connection,
            int rentalId,
            int paymentId
    ) throws SQLException {

        String query = """
                SELECT
                    COALESCE(
                        SUM(amount),
                        0
                    ) AS allocated_amount
                FROM payment
                WHERE
                    rental_id = ?
                    AND payment_id <> ?
                    AND payment_status = 'Paid'
                """;


        try (
                PreparedStatement statement =
                        connection.prepareStatement(query)
        ) {

            statement.setInt(
                    1,
                    rentalId
            );


            statement.setInt(
                    2,
                    paymentId
            );


            try (
                    ResultSet resultSet =
                            statement.executeQuery()
            ) {

                if (resultSet.next()) {

                    return resultSet.getDouble(
                            "allocated_amount"
                    );

                }

            }

        }


        return 0;

    }


    // =====================================================
    // VALIDATE PAYMENT METHOD
    // =====================================================

    private void validatePaymentMethod(
            String paymentMethod
    ) {

        if (
                !"Cash".equals(paymentMethod)
                &&
                !"UPI".equals(paymentMethod)
                &&
                !"Card".equals(paymentMethod)
        ) {

            throw new IllegalArgumentException(
                    "Invalid payment method."
            );

        }

    }


    // =====================================================
    // VALIDATE PAYMENT STATUS
    // =====================================================

    private void validatePaymentStatus(
            String paymentStatus
    ) {

        if (
                !"Paid".equals(paymentStatus)
                &&
                !"Pending".equals(paymentStatus)
        ) {

            throw new IllegalArgumentException(
                    "Invalid payment status."
            );

        }

    }


    // =====================================================
    // MAP PAYMENT
    // =====================================================

    private Payment mapPayment(
            ResultSet resultSet
    ) throws SQLException {

        java.sql.Date paymentDate =
                resultSet.getDate(
                        "payment_date"
                );


        return new Payment(

                resultSet.getInt(
                        "payment_id"
                ),

                resultSet.getInt(
                        "rental_id"
                ),

                resultSet.getString(
                        "customer_name"
                ),

                resultSet.getString(
                        "vehicle_name"
                ),

                resultSet.getDouble(
                        "rental_total"
                ),

                paymentDate != null
                        ? paymentDate
                            .toLocalDate()
                            .toString()
                        : null,

                resultSet.getDouble(
                        "amount"
                ),

                resultSet.getString(
                        "payment_method"
                ),

                resultSet.getString(
                        "payment_status"
                )

        );

    }

}