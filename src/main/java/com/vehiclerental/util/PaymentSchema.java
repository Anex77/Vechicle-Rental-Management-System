package com.vehiclerental.util;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;

import com.vehiclerental.DBConnection;

/**
 * Idempotent schema upgrades required by the customer payment module.
 *
 * <p>The original database shipped with:</p>
 * <ul>
 *     <li>{@code payment.payment_status ENUM('Paid','Pending')}</li>
 *     <li>{@code rental.status ENUM('Active','Completed')}</li>
 * </ul>
 *
 * <p>The new split-payment workflow needs a {@code Rejected} state for
 * payments and the {@code Cancelled} rental state that the admin
 * cancellation approval already writes. Both changes are additive so no
 * existing row is modified.</p>
 *
 * <p>The same statements are also shipped as a SQL migration script.
 * Running them here keeps a developer machine working even when the
 * script has not been applied manually yet.</p>
 */
public final class PaymentSchema {

    private static final Object LOCK = new Object();

    private static volatile boolean ensured = false;

    private static final String PAYMENT_STATUS_SQL = """
            ALTER TABLE payment
              MODIFY COLUMN payment_status
                ENUM('Paid', 'Pending', 'Rejected')
                NOT NULL DEFAULT 'Pending'
            """;

    private static final String RENTAL_STATUS_SQL = """
            ALTER TABLE rental
              MODIFY COLUMN status
                ENUM('Active', 'Completed', 'Cancelled')
                NOT NULL DEFAULT 'Active'
            """;

    private PaymentSchema() {
    }

    public static void ensure() {

        if (ensured) {
            return;
        }

        synchronized (LOCK) {

            if (ensured) {
                return;
            }

            try (Connection connection = DBConnection.getConnection()) {

                execute(connection, PAYMENT_STATUS_SQL);
                execute(connection, RENTAL_STATUS_SQL);

                ensured = true;

            } catch (SQLException e) {

                System.err.println(
                        "MOTORA: could not apply payment schema upgrade - "
                        + e.getMessage()
                );

            }
        }
    }

    private static void execute(
            Connection connection,
            String sql
    ) throws SQLException {

        try (PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.executeUpdate();
        }
    }
}
