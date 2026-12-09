package com.vehiclerental.dao;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

import com.vehiclerental.DBConnection;
import com.vehiclerental.model.Rental;

public class RentalDAO {

    // =====================================================
    // RECENT RENTALS
    // Used by dashboard
    // =====================================================

    public List<Rental> getRecentRentals() {

        List<Rental> rentals =
                new ArrayList<>();


        String query = """
                SELECT
                    r.rental_id,
                    r.customer_id,
                    r.vehicle_id,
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
                    v.brand AS vehicle_brand,
                    v.model AS vehicle_model,
                    v.registration_number,
                    v.image_path,
                    r.rental_date,
                    r.return_date,
                    r.actual_return_date,
                    v.daily_rate,
                    r.total_amount,
                    r.status
                FROM rental r
                JOIN customer c
                    ON r.customer_id = c.customer_id
                JOIN vehicle v
                    ON r.vehicle_id = v.vehicle_id
                ORDER BY
                    r.rental_date DESC,
                    r.rental_id DESC
                LIMIT 5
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

                rentals.add(
                        mapRental(resultSet)
                );

            }


        } catch (SQLException e) {

            e.printStackTrace();

        }


        return rentals;

    }


    // =====================================================
    // ALL RENTALS
    // Used by Rentals page
    // =====================================================

    public List<Rental> getAllRentals()
            throws SQLException {


        List<Rental> rentals =
                new ArrayList<>();


        String query = """
                SELECT
                    r.rental_id,
                    r.customer_id,
                    r.vehicle_id,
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
                    v.brand AS vehicle_brand,
                    v.model AS vehicle_model,
                    v.registration_number,
                    v.image_path,
                    r.rental_date,
                    r.return_date,
                    r.actual_return_date,
                    v.daily_rate,
                    r.total_amount,
                    r.status
                FROM rental r
                INNER JOIN customer c
                    ON c.customer_id = r.customer_id
                INNER JOIN vehicle v
                    ON v.vehicle_id = r.vehicle_id
                ORDER BY
                    r.rental_id DESC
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

                rentals.add(
                        mapRental(resultSet)
                );

            }


        }


        return rentals;

    }


    public List<Rental> getRentalsByCustomerId(int customerId)
            throws SQLException {

        List<Rental> rentals = new ArrayList<>();

        String query = """
                SELECT
                    r.rental_id,
                    r.customer_id,
                    r.vehicle_id,
                    CONCAT(c.first_name, ' ', c.last_name) AS customer_name,
                    CONCAT(v.brand, ' ', v.model) AS vehicle_name,
                    v.brand AS vehicle_brand,
                    v.model AS vehicle_model,
                    v.registration_number,
                    v.image_path,
                    r.rental_date,
                    r.return_date,
                    r.actual_return_date,
                    v.daily_rate,
                    r.total_amount,
                    r.status
                FROM rental r
                INNER JOIN customer c
                    ON c.customer_id = r.customer_id
                INNER JOIN vehicle v
                    ON v.vehicle_id = r.vehicle_id
                WHERE r.customer_id = ?
                ORDER BY r.rental_date DESC, r.rental_id DESC
                """;

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement = connection.prepareStatement(query)
        ) {

            statement.setInt(1, customerId);

            try (ResultSet resultSet = statement.executeQuery()) {
                while (resultSet.next()) {
                    rentals.add(mapRental(resultSet));
                }
            }
        }

        return rentals;
    }


    // =====================================================
    // UPCOMING RETURNS
    // Used by dashboard
    // =====================================================

    public List<Rental> getUpcomingReturns() {

        List<Rental> rentals =
                new ArrayList<>();


        String query = """
                SELECT
                    r.rental_id,
                    r.customer_id,
                    r.vehicle_id,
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
                    v.brand AS vehicle_brand,
                    v.model AS vehicle_model,
                    v.registration_number,
                    v.image_path,
                    r.rental_date,
                    r.return_date,
                    r.actual_return_date,
                    v.daily_rate,
                    r.total_amount,
                    r.status
                FROM rental r
                JOIN customer c
                    ON r.customer_id = c.customer_id
                JOIN vehicle v
                    ON r.vehicle_id = v.vehicle_id
                WHERE r.status = 'Active'
                ORDER BY r.return_date ASC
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

                rentals.add(
                        mapRental(resultSet)
                );

            }


        } catch (SQLException e) {

            e.printStackTrace();

        }


        return rentals;

    }


    // =====================================================
    // GET RENTAL BY ID
    // =====================================================

    public Rental getRentalById(
            int rentalId
    ) throws SQLException {


        String query = """
                SELECT
                    r.rental_id,
                    r.customer_id,
                    r.vehicle_id,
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
                    v.brand AS vehicle_brand,
                    v.model AS vehicle_model,
                    v.registration_number,
                    v.image_path,
                    r.rental_date,
                    r.return_date,
                    r.actual_return_date,
                    v.daily_rate,
                    r.total_amount,
                    r.status
                FROM rental r
                INNER JOIN customer c
                    ON c.customer_id = r.customer_id
                INNER JOIN vehicle v
                    ON v.vehicle_id = r.vehicle_id
                WHERE r.rental_id = ?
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

                    return mapRental(
                            resultSet
                    );

                }

            }

        }


        return null;

    }


    // =====================================================
    // ADD RENTAL
    // =====================================================

    public boolean addRental(
            Rental rental
    ) throws SQLException {


        Connection connection =
                null;


        try {


            connection =
                    DBConnection.getConnection();


            connection.setAutoCommit(
                    false
            );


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

                connection.rollback();

                return false;

            }


            // -------------------------------------------------
            // CHECK CUSTOMER EXISTS
            // -------------------------------------------------

            String customerQuery = """
                    SELECT customer_id
                    FROM customer
                    WHERE customer_id = ?
                    """;


            try (
                    PreparedStatement statement =
                            connection.prepareStatement(
                                    customerQuery
                            )
            ) {


                statement.setInt(
                        1,
                        rental.getCustomerId()
                );


                try (
                        ResultSet resultSet =
                                statement.executeQuery()
                ) {


                    if (!resultSet.next()) {

                        connection.rollback();

                        return false;

                    }

                }

            }


            // -------------------------------------------------
            // CHECK VEHICLE
            // -------------------------------------------------

            String vehicleQuery = """
                    SELECT
                        vehicle_id,
                        daily_rate,
                        status
                    FROM vehicle
                    WHERE vehicle_id = ?
                    FOR UPDATE
                    """;


            double dailyRate;


            try (
                    PreparedStatement statement =
                            connection.prepareStatement(
                                    vehicleQuery
                            )
            ) {


                statement.setInt(
                        1,
                        rental.getVehicleId()
                );


                try (
                        ResultSet resultSet =
                                statement.executeQuery()
                ) {


                    if (!resultSet.next()) {

                        connection.rollback();

                        return false;

                    }


                    String status =
                            resultSet.getString(
                                    "status"
                            );


                    if (
                            !"Available".equalsIgnoreCase(
                                    status
                            )
                    ) {

                        connection.rollback();

                        return false;

                    }


                    dailyRate =
                            resultSet.getDouble(
                                    "daily_rate"
                            );

                }

            }


            // -------------------------------------------------
            // CHECK ACTIVE RENTAL
            // -------------------------------------------------

            String overlapQuery = """
                    SELECT COUNT(*)
                    FROM rental
                    WHERE vehicle_id = ?
                      AND COALESCE(status, '') <> 'Cancelled'
                      AND rental_date < ?
                      AND return_date > ?
                    """;


            try (
                    PreparedStatement statement =
                            connection.prepareStatement(
                                    overlapQuery
                            )
            ) {


                statement.setInt(
                        1,
                        rental.getVehicleId()
                );

                statement.setDate(
                        2,
                        java.sql.Date.valueOf(returnDate)
                );

                statement.setDate(
                        3,
                        java.sql.Date.valueOf(rentalDate)
                );

                try (
                        ResultSet resultSet =
                                statement.executeQuery()
                ) {


                    resultSet.next();


                    if (
                            resultSet.getInt(1) > 0
                    ) {

                        connection.rollback();

                        return false;

                    }

                }

            }


            // -------------------------------------------------
            // CALCULATE RENTAL TOTAL
            //
            // Total is based on:
            // Rental Date -> Expected Return Date
            // -------------------------------------------------

            long days =
                    ChronoUnit.DAYS.between(
                            rentalDate,
                            returnDate
                    );


            double totalAmount =
                    dailyRate * days;


            // -------------------------------------------------
            // INSERT RENTAL
            // -------------------------------------------------

            String insertQuery = """
                    INSERT INTO rental
                    (
                        customer_id,
                        vehicle_id,
                        rental_date,
                        return_date,
                        actual_return_date,
                        total_amount,
                        status
                    )
                    VALUES
                    (
                        ?,
                        ?,
                        ?,
                        ?,
                        NULL,
                        ?,
                        'Active'
                    )
                    """;

            int insertedRows;
            try (
                    PreparedStatement statement =
                            connection.prepareStatement(
                                    insertQuery,
                                    PreparedStatement.RETURN_GENERATED_KEYS
                            )
            ) {


                statement.setInt(
                        1,
                        rental.getCustomerId()
                );


                statement.setInt(
                        2,
                        rental.getVehicleId()
                );


                statement.setDate(
                        3,
                        java.sql.Date.valueOf(
                                rentalDate
                        )
                );


                statement.setDate(
                        4,
                        java.sql.Date.valueOf(
                                returnDate
                        )
                );


                statement.setDouble(
                        5,
                        totalAmount
                );


                insertedRows = statement.executeUpdate();

            }

            if (insertedRows == 0) {
                connection.rollback();
                return false;
            }


            // -------------------------------------------------
            // MARK VEHICLE RENTED
            // -------------------------------------------------
            String updateVehicleQuery = """
                    UPDATE vehicle
                    SET status = 'Rented'
                    WHERE vehicle_id = ?
                    """;


            try (
                    PreparedStatement statement =
                            connection.prepareStatement(
                                    updateVehicleQuery
                            )
            ) {


                statement.setInt(
                        1,
                        rental.getVehicleId()
                );


                statement.executeUpdate();

            }


            connection.commit();


            return true;


        } catch (SQLException e) {


            if (connection != null) {

                try {

                    connection.rollback();

                } catch (SQLException ignored) {
                }

            }


            throw e;


        } finally {


            if (connection != null) {

                try {

                    connection.setAutoCommit(
                            true
                    );

                    connection.close();

                } catch (SQLException ignored) {
                }

            }

        }

    }


    // =====================================================
    // UPDATE RENTAL
    // =====================================================

    public boolean updateRental(
            int rentalId,
            Rental rental
    ) throws SQLException {


        Rental existing =
                getRentalById(
                        rentalId
                );


        if (
                existing == null
        ) {

            return false;

        }


        if (
                !"Active".equalsIgnoreCase(
                        existing.getStatus()
                )
        ) {

            return false;

        }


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

            return false;

        }


        Connection connection =
                null;


        try {


            connection =
                    DBConnection.getConnection();


            connection.setAutoCommit(
                    false
            );


            int oldVehicleId =
                    existing.getVehicleId();


            int newVehicleId =
                    rental.getVehicleId();


            double dailyRate;


            String vehicleQuery = """
                    SELECT
                        daily_rate,
                        status
                    FROM vehicle
                    WHERE vehicle_id = ?
                    FOR UPDATE
                    """;


            try (
                    PreparedStatement statement =
                            connection.prepareStatement(
                                    vehicleQuery
                            )
            ) {


                statement.setInt(
                        1,
                        newVehicleId
                );


                try (
                        ResultSet resultSet =
                                statement.executeQuery()
                ) {


                    if (!resultSet.next()) {

                        connection.rollback();

                        return false;

                    }


                    dailyRate =
                            resultSet.getDouble(
                                    "daily_rate"
                            );


                    String vehicleStatus =
                            resultSet.getString(
                                    "status"
                            );


                    if (
                            oldVehicleId != newVehicleId &&
                            !"Available".equalsIgnoreCase(
                                    vehicleStatus
                            )
                    ) {

                        connection.rollback();

                        return false;

                    }

                }

            }


            // -------------------------------------------------
            // RECALCULATE TOTAL
            //
            // Total remains based on:
            // Rental Date -> Expected Return Date
            // -------------------------------------------------

            long days =
                    ChronoUnit.DAYS.between(
                            rentalDate,
                            returnDate
                    );


            double totalAmount =
                    dailyRate * days;


            String updateQuery = """
                    UPDATE rental
                    SET
                        customer_id = ?,
                        vehicle_id = ?,
                        rental_date = ?,
                        return_date = ?,
                        total_amount = ?
                    WHERE rental_id = ?
                    """;


            try (
                    PreparedStatement statement =
                            connection.prepareStatement(
                                    updateQuery
                            )
            ) {


                statement.setInt(
                        1,
                        rental.getCustomerId()
                );


                statement.setInt(
                        2,
                        newVehicleId
                );


                statement.setDate(
                        3,
                        java.sql.Date.valueOf(
                                rentalDate
                        )
                );


                statement.setDate(
                        4,
                        java.sql.Date.valueOf(
                                returnDate
                        )
                );


                statement.setDouble(
                        5,
                        totalAmount
                );


                statement.setInt(
                        6,
                        rentalId
                );


                statement.executeUpdate();

            }


            // -------------------------------------------------
            // VEHICLE CHANGED
            // -------------------------------------------------

            if (
                    oldVehicleId !=
                    newVehicleId
            ) {


                String releaseOldVehicle = """
                        UPDATE vehicle
                        SET status = 'Available'
                        WHERE vehicle_id = ?
                        """;


                try (
                        PreparedStatement statement =
                                connection.prepareStatement(
                                        releaseOldVehicle
                                )
                ) {


                    statement.setInt(
                            1,
                            oldVehicleId
                    );


                    statement.executeUpdate();

                }


                String rentNewVehicle = """
                        UPDATE vehicle
                        SET status = 'Rented'
                        WHERE vehicle_id = ?
                        """;


                try (
                        PreparedStatement statement =
                                connection.prepareStatement(
                                        rentNewVehicle
                                )
                ) {


                    statement.setInt(
                            1,
                            newVehicleId
                    );


                    statement.executeUpdate();

                }

            }


            connection.commit();


            return true;


        } catch (SQLException e) {


            if (connection != null) {

                try {

                    connection.rollback();

                } catch (SQLException ignored) {
                }

            }


            throw e;


        } finally {


            if (connection != null) {

                try {

                    connection.setAutoCommit(
                            true
                    );

                    connection.close();

                } catch (SQLException ignored) {
                }

            }

        }

    }


    // =====================================================
    // COMPLETE RENTAL
    //
    // IMPORTANT:
    // Completing a rental DOES NOT recalculate the rental
    // amount from the actual return date.
    //
    // The original total_amount calculated from:
    //
    // Rental Date -> Expected Return Date
    //
    // is preserved.
    // =====================================================

    public boolean completeRental(
            int rentalId,
            String actualReturnDate
    ) throws SQLException {


        Rental rental =
                getRentalById(
                        rentalId
                );


        if (
                rental == null ||
                !"Active".equalsIgnoreCase(
                        rental.getStatus()
                )
        ) {

            return false;

        }


        LocalDate actualDate =
                LocalDate.parse(
                        actualReturnDate
                );


        LocalDate rentalDate =
                LocalDate.parse(
                        rental.getRentalDate()
                );


        if (
                actualDate.isBefore(
                        rentalDate
                )
        ) {

            return false;

        }


        Connection connection =
                null;


        try {


            connection =
                    DBConnection.getConnection();


            connection.setAutoCommit(
                    false
            );


            // -------------------------------------------------
            // DO NOT RECALCULATE TOTAL
            //
            // rental.total_amount already contains the correct
            // amount calculated when the rental was created.
            // -------------------------------------------------


            String updateRental = """
                    UPDATE rental
                    SET
                        actual_return_date = ?,
                        status = 'Completed'
                    WHERE rental_id = ?
                    """;


            try (
                    PreparedStatement statement =
                            connection.prepareStatement(
                                    updateRental
                            )
            ) {


                statement.setDate(
                        1,
                        java.sql.Date.valueOf(
                                actualDate
                        )
                );


                statement.setInt(
                        2,
                        rentalId
                );


                statement.executeUpdate();

            }


            // -------------------------------------------------
            // MAKE VEHICLE AVAILABLE
            // -------------------------------------------------

            String updateVehicle = """
                    UPDATE vehicle
                    SET status = 'Available'
                    WHERE vehicle_id = ?
                    """;


            try (
                    PreparedStatement statement =
                            connection.prepareStatement(
                                    updateVehicle
                            )
            ) {


                statement.setInt(
                        1,
                        rental.getVehicleId()
                );


                statement.executeUpdate();

            }


            connection.commit();


            return true;


        } catch (SQLException e) {


            if (connection != null) {

                try {

                    connection.rollback();

                } catch (SQLException ignored) {
                }

            }


            throw e;


        } finally {


            if (connection != null) {

                try {

                    connection.setAutoCommit(
                            true
                    );

                    connection.close();

                } catch (SQLException ignored) {
                }

            }

        }

    }


    // =====================================================
    // DELETE RENTAL
    // =====================================================

    public boolean deleteRental(
            int rentalId
    ) throws SQLException {


        Rental rental =
                getRentalById(
                        rentalId
                );


        if (
                rental == null
        ) {

            return false;

        }


        Connection connection =
                null;


        try {


            connection =
                    DBConnection.getConnection();


            connection.setAutoCommit(
                    false
            );


            String deleteQuery = """
                    DELETE FROM rental
                    WHERE rental_id = ?
                    """;


            try (
                    PreparedStatement statement =
                            connection.prepareStatement(
                                    deleteQuery
                            )
            ) {


                statement.setInt(
                        1,
                        rentalId
                );


                statement.executeUpdate();

            }


            if (
                    "Active".equalsIgnoreCase(
                            rental.getStatus()
                    )
            ) {


                String vehicleQuery = """
                        UPDATE vehicle
                        SET status = 'Available'
                        WHERE vehicle_id = ?
                        """;


                try (
                        PreparedStatement statement =
                                connection.prepareStatement(
                                        vehicleQuery
                                )
                ) {


                    statement.setInt(
                            1,
                            rental.getVehicleId()
                    );


                    statement.executeUpdate();

                }

            }


            connection.commit();


            return true;


        } catch (SQLException e) {


            if (connection != null) {

                try {

                    connection.rollback();

                } catch (SQLException ignored) {
                }

            }


            throw e;


        } finally {


            if (connection != null) {

                try {

                    connection.setAutoCommit(
                            true
                    );

                    connection.close();

                } catch (SQLException ignored) {
                }

            }

        }

    }


    // =====================================================
    // MAP RENTAL
    // =====================================================

    private Rental mapRental(
            ResultSet resultSet
    ) throws SQLException {


        String actualReturnDate =
                null;


        java.sql.Date actualDate =
                resultSet.getDate(
                        "actual_return_date"
                );


        if (
                actualDate != null
        ) {

            actualReturnDate =
                    actualDate
                            .toLocalDate()
                            .toString();

        }


        java.sql.Date rentalDate =
                resultSet.getDate(
                        "rental_date"
                );


        java.sql.Date returnDate =
                resultSet.getDate(
                        "return_date"
                );


        Rental rental = new Rental(

                resultSet.getInt(
                        "rental_id"
                ),

                resultSet.getInt(
                        "customer_id"
                ),

                resultSet.getInt(
                        "vehicle_id"
                ),

                resultSet.getString(
                        "customer_name"
                ),

                resultSet.getString(
                        "vehicle_name"
                ),

                rentalDate != null
                        ? rentalDate
                            .toLocalDate()
                            .toString()
                        : null,

                returnDate != null
                        ? returnDate
                            .toLocalDate()
                            .toString()
                        : null,

                actualReturnDate,

                resultSet.getDouble(
                        "daily_rate"
                ),

                resultSet.getDouble(
                        "total_amount"
                ),

                resultSet.getString(
                        "status"
                )

        );
        rental.setVehicleBrand(resultSet.getString("vehicle_brand"));
        rental.setVehicleModel(resultSet.getString("vehicle_model"));
        rental.setRegistrationNumber(resultSet.getString("registration_number"));
        rental.setImagePath(resultSet.getString("image_path"));
        return rental;

    }

}