package com.vehiclerental.dao;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

import com.vehiclerental.DBConnection;
import com.vehiclerental.model.Maintenance;

public class MaintenanceDAO {


    // =====================================================
    // GET ALL MAINTENANCE RECORDS
    // =====================================================

    public List<Maintenance> getAllMaintenance()
            throws SQLException {


        List<Maintenance> records =
                new ArrayList<>();


        String query = """
                SELECT
                    m.maintenance_id,
                    m.vehicle_id,
                    CONCAT(
                        v.brand,
                        ' ',
                        v.model
                    ) AS vehicle_name,
                    v.registration_number,
                    m.maintenance_date,
                    m.description,
                    m.cost
                FROM maintenance m
                INNER JOIN vehicle v
                    ON m.vehicle_id =
                       v.vehicle_id
                ORDER BY
                    m.maintenance_date DESC,
                    m.maintenance_id DESC
                """;


        try (
                Connection connection =
                        DBConnection.getConnection();

                PreparedStatement statement =
                        connection.prepareStatement(
                                query
                        );

                ResultSet resultSet =
                        statement.executeQuery()
        ) {


            while (resultSet.next()) {

                records.add(
                        mapMaintenance(
                                resultSet
                        )
                );

            }

        }


        return records;

    }


    // =====================================================
    // GET MAINTENANCE BY ID
    // =====================================================

    public Maintenance getMaintenanceById(
            int maintenanceId
    ) throws SQLException {


        String query = """
                SELECT
                    m.maintenance_id,
                    m.vehicle_id,
                    CONCAT(
                        v.brand,
                        ' ',
                        v.model
                    ) AS vehicle_name,
                    v.registration_number,
                    m.maintenance_date,
                    m.description,
                    m.cost
                FROM maintenance m
                INNER JOIN vehicle v
                    ON m.vehicle_id =
                       v.vehicle_id
                WHERE m.maintenance_id = ?
                """;


        try (
                Connection connection =
                        DBConnection.getConnection();

                PreparedStatement statement =
                        connection.prepareStatement(
                                query
                        )
        ) {


            statement.setInt(
                    1,
                    maintenanceId
            );


            try (
                    ResultSet resultSet =
                            statement.executeQuery()
            ) {


                if (resultSet.next()) {

                    return mapMaintenance(
                            resultSet
                    );

                }

            }

        }


        return null;

    }


    // =====================================================
    // SEARCH
    // =====================================================

    public List<Maintenance> searchMaintenance(
            String keyword
    ) throws SQLException {


        List<Maintenance> records =
                new ArrayList<>();


        String query = """
                SELECT
                    m.maintenance_id,
                    m.vehicle_id,
                    CONCAT(
                        v.brand,
                        ' ',
                        v.model
                    ) AS vehicle_name,
                    v.registration_number,
                    m.maintenance_date,
                    m.description,
                    m.cost
                FROM maintenance m
                INNER JOIN vehicle v
                    ON m.vehicle_id =
                       v.vehicle_id
                WHERE
                    CAST(
                        m.maintenance_id
                        AS CHAR
                    ) LIKE ?
                    OR CONCAT(
                        v.brand,
                        ' ',
                        v.model
                    ) LIKE ?
                    OR v.registration_number LIKE ?
                    OR m.description LIKE ?
                    OR CAST(
                        m.cost
                        AS CHAR
                    ) LIKE ?
                ORDER BY
                    m.maintenance_date DESC,
                    m.maintenance_id DESC
                """;


        String search =
                "%" +
                keyword.trim() +
                "%";


        try (
                Connection connection =
                        DBConnection.getConnection();

                PreparedStatement statement =
                        connection.prepareStatement(
                                query
                        )
        ) {


            statement.setString(
                    1,
                    search
            );


            statement.setString(
                    2,
                    search
            );


            statement.setString(
                    3,
                    search
            );


            statement.setString(
                    4,
                    search
            );


            statement.setString(
                    5,
                    search
            );


            try (
                    ResultSet resultSet =
                            statement.executeQuery()
            ) {


                while (resultSet.next()) {

                    records.add(
                            mapMaintenance(
                                    resultSet
                            )
                    );

                }

            }

        }


        return records;

    }


    // =====================================================
    // ADD MAINTENANCE
    //
    // Rules:
    // 1. Vehicle must exist.
    // 2. Vehicle must be Available.
    // 3. After inserting the record,
    //    vehicle becomes Maintenance.
    // =====================================================

    public boolean addMaintenance(
            Maintenance maintenance
    ) throws SQLException {


        Connection connection =
                null;


        try {


            connection =
                    DBConnection.getConnection();


            connection.setAutoCommit(
                    false
            );


            // -------------------------------------------------
            // CHECK VEHICLE STATUS
            // -------------------------------------------------

            String vehicleQuery = """
                    SELECT
                        vehicle_id,
                        status
                    FROM vehicle
                    WHERE vehicle_id = ?
                    FOR UPDATE
                    """;


            String vehicleStatus;


            try (
                    PreparedStatement statement =
                            connection.prepareStatement(
                                    vehicleQuery
                            )
            ) {


                statement.setInt(
                        1,
                        maintenance.getVehicleId()
                );


                try (
                        ResultSet resultSet =
                                statement.executeQuery()
                ) {


                    if (!resultSet.next()) {

                        connection.rollback();

                        return false;

                    }


                    vehicleStatus =
                            resultSet.getString(
                                    "status"
                            );

                }

            }


            // -------------------------------------------------
            // ONLY AVAILABLE VEHICLES CAN ENTER MAINTENANCE
            // -------------------------------------------------

            if (
                    !"Available".equalsIgnoreCase(
                            vehicleStatus
                    )
            ) {

                connection.rollback();

                return false;

            }


            // -------------------------------------------------
            // INSERT MAINTENANCE RECORD
            // -------------------------------------------------

            String insertQuery = """
                    INSERT INTO maintenance
                    (
                        vehicle_id,
                        maintenance_date,
                        description,
                        cost
                    )
                    VALUES
                    (
                        ?,
                        ?,
                        ?,
                        ?
                    )
                    """;


            try (
                    PreparedStatement statement =
                            connection.prepareStatement(
                                    insertQuery
                            )
            ) {


                statement.setInt(
                        1,
                        maintenance.getVehicleId()
                );


                statement.setDate(
                        2,
                        java.sql.Date.valueOf(
                                maintenance.getMaintenanceDate()
                        )
                );


                statement.setString(
                        3,
                        maintenance.getDescription()
                );


                statement.setDouble(
                        4,
                        maintenance.getCost()
                );


                int inserted =
                        statement.executeUpdate();


                if (
                        inserted <= 0
                ) {

                    connection.rollback();

                    return false;

                }

            }


            // -------------------------------------------------
            // CHANGE VEHICLE STATUS
            // Available → Maintenance
            // -------------------------------------------------

            String updateVehicleQuery = """
                    UPDATE vehicle
                    SET status = 'Maintenance'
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
                        maintenance.getVehicleId()
                );


                int updated =
                        statement.executeUpdate();


                if (
                        updated <= 0
                ) {

                    connection.rollback();

                    return false;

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
    // UPDATE MAINTENANCE
    //
    // The vehicle attached to an existing maintenance
    // record cannot be changed.
    //
    // This prevents an active maintenance record from
    // being moved between vehicles.
    // =====================================================

    public boolean updateMaintenance(
            int maintenanceId,
            Maintenance maintenance
    ) throws SQLException {


        Connection connection =
                null;


        try {


            connection =
                    DBConnection.getConnection();


            connection.setAutoCommit(
                    false
            );


            // -------------------------------------------------
            // GET EXISTING RECORD
            // -------------------------------------------------

            String existingQuery = """
                    SELECT vehicle_id
                    FROM maintenance
                    WHERE maintenance_id = ?
                    FOR UPDATE
                    """;


            int existingVehicleId;


            try (
                    PreparedStatement statement =
                            connection.prepareStatement(
                                    existingQuery
                            )
            ) {


                statement.setInt(
                        1,
                        maintenanceId
                );


                try (
                        ResultSet resultSet =
                                statement.executeQuery()
                ) {


                    if (!resultSet.next()) {

                        connection.rollback();

                        return false;

                    }


                    existingVehicleId =
                            resultSet.getInt(
                                    "vehicle_id"
                            );

                }

            }


            // -------------------------------------------------
            // DO NOT ALLOW VEHICLE TO BE CHANGED
            // -------------------------------------------------

            if (
                    existingVehicleId !=
                    maintenance.getVehicleId()
            ) {

                connection.rollback();

                return false;

            }


            // -------------------------------------------------
            // UPDATE RECORD
            // -------------------------------------------------

            String updateQuery = """
                    UPDATE maintenance
                    SET
                        maintenance_date = ?,
                        description = ?,
                        cost = ?
                    WHERE maintenance_id = ?
                    """;


            try (
                    PreparedStatement statement =
                            connection.prepareStatement(
                                    updateQuery
                            )
            ) {


                statement.setDate(
                        1,
                        java.sql.Date.valueOf(
                                maintenance.getMaintenanceDate()
                        )
                );


                statement.setString(
                        2,
                        maintenance.getDescription()
                );


                statement.setDouble(
                        3,
                        maintenance.getCost()
                );


                statement.setInt(
                        4,
                        maintenanceId
                );


                int updated =
                        statement.executeUpdate();


                if (
                        updated <= 0
                ) {

                    connection.rollback();

                    return false;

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
    // COMPLETE MAINTENANCE
    //
    // Rules:
    // 1. Record must exist.
    // 2. Its vehicle must currently be Maintenance.
    // 3. The record must be the latest maintenance record
    //    for that vehicle.
    // 4. Vehicle becomes Available.
    // 5. Maintenance history remains untouched.
    // =====================================================

    public boolean completeMaintenance(
            int maintenanceId
    ) throws SQLException {


        Connection connection =
                null;


        try {


            connection =
                    DBConnection.getConnection();


            connection.setAutoCommit(
                    false
            );


            // -------------------------------------------------
            // GET CURRENT VEHICLE
            // -------------------------------------------------

            String currentQuery = """
                    SELECT
                        m.vehicle_id,
                        v.status
                    FROM maintenance m
                    INNER JOIN vehicle v
                        ON m.vehicle_id =
                           v.vehicle_id
                    WHERE m.maintenance_id = ?
                    FOR UPDATE
                    """;


            int vehicleId;

            String vehicleStatus;


            try (
                    PreparedStatement statement =
                            connection.prepareStatement(
                                    currentQuery
                            )
            ) {


                statement.setInt(
                        1,
                        maintenanceId
                );


                try (
                        ResultSet resultSet =
                                statement.executeQuery()
                ) {


                    if (!resultSet.next()) {

                        connection.rollback();

                        return false;

                    }


                    vehicleId =
                            resultSet.getInt(
                                    "vehicle_id"
                            );


                    vehicleStatus =
                            resultSet.getString(
                                    "status"
                            );

                }

            }


            // -------------------------------------------------
            // VEHICLE MUST CURRENTLY BE IN MAINTENANCE
            // -------------------------------------------------

            if (
                    !"Maintenance".equalsIgnoreCase(
                            vehicleStatus
                    )
            ) {

                connection.rollback();

                return false;

            }


            // -------------------------------------------------
            // CHECK FOR ACTIVE RENTAL
            // -------------------------------------------------

            String activeRentalQuery = """
                    SELECT COUNT(*)
                    FROM rental
                    WHERE vehicle_id = ?
                      AND status = 'Active'
                    """;


            try (
                    PreparedStatement statement =
                            connection.prepareStatement(
                                    activeRentalQuery
                            )
            ) {


                statement.setInt(
                        1,
                        vehicleId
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
            // GET LATEST MAINTENANCE RECORD
            // -------------------------------------------------

            String latestQuery = """
                    SELECT
                        maintenance_id
                    FROM maintenance
                    WHERE vehicle_id = ?
                    ORDER BY
                        maintenance_date DESC,
                        maintenance_id DESC
                    LIMIT 1
                    """;


            int latestMaintenanceId;


            try (
                    PreparedStatement statement =
                            connection.prepareStatement(
                                    latestQuery
                            )
            ) {


                statement.setInt(
                        1,
                        vehicleId
                );


                try (
                        ResultSet resultSet =
                                statement.executeQuery()
                ) {


                    if (!resultSet.next()) {

                        connection.rollback();

                        return false;

                    }


                    latestMaintenanceId =
                            resultSet.getInt(
                                    "maintenance_id"
                            );

                }

            }


            // -------------------------------------------------
            // ONLY THE CURRENT MAINTENANCE RECORD
            // CAN COMPLETE THE VEHICLE'S MAINTENANCE
            // -------------------------------------------------

            if (
                    latestMaintenanceId !=
                    maintenanceId
            ) {

                connection.rollback();

                return false;

            }


            // -------------------------------------------------
            // MAINTENANCE → AVAILABLE
            // -------------------------------------------------

            String updateVehicleQuery = """
                    UPDATE vehicle
                    SET status = 'Available'
                    WHERE vehicle_id = ?
                      AND status = 'Maintenance'
                    """;


            try (
                    PreparedStatement statement =
                            connection.prepareStatement(
                                    updateVehicleQuery
                            )
            ) {


                statement.setInt(
                        1,
                        vehicleId
                );


                int updated =
                        statement.executeUpdate();


                if (
                        updated <= 0
                ) {

                    connection.rollback();

                    return false;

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
    // CHECK WHETHER RECORD IS CURRENT ACTIVE MAINTENANCE
    // =====================================================

    public boolean isCurrentActiveMaintenance(
            int maintenanceId
    ) throws SQLException {


        String query = """
                SELECT
                    COUNT(*)
                FROM maintenance m
                INNER JOIN vehicle v
                    ON m.vehicle_id =
                       v.vehicle_id
                WHERE
                    m.maintenance_id = ?
                    AND v.status = 'Maintenance'
                    AND m.maintenance_id = (
                        SELECT
                            latest.maintenance_id
                        FROM maintenance latest
                        WHERE
                            latest.vehicle_id =
                                m.vehicle_id
                        ORDER BY
                            latest.maintenance_date DESC,
                            latest.maintenance_id DESC
                        LIMIT 1
                    )
                """;


        try (
                Connection connection =
                        DBConnection.getConnection();

                PreparedStatement statement =
                        connection.prepareStatement(
                                query
                        )
        ) {


            statement.setInt(
                    1,
                    maintenanceId
            );


            try (
                    ResultSet resultSet =
                            statement.executeQuery()
            ) {


                resultSet.next();


                return resultSet.getInt(1) > 0;

            }

        }

    }


    // =====================================================
    // DELETE
    //
    // Current active maintenance cannot be deleted.
    // Historical records can be deleted.
    // =====================================================

    public boolean deleteMaintenance(
            int maintenanceId
    ) throws SQLException {


        if (
                isCurrentActiveMaintenance(
                        maintenanceId
                )
        ) {

            return false;

        }


        String query = """
                DELETE FROM maintenance
                WHERE maintenance_id = ?
                """;


        try (
                Connection connection =
                        DBConnection.getConnection();

                PreparedStatement statement =
                        connection.prepareStatement(
                                query
                        )
        ) {


            statement.setInt(
                    1,
                    maintenanceId
            );


            return statement.executeUpdate() > 0;

        }

    }


    // =====================================================
    // MAP
    // =====================================================

    private Maintenance mapMaintenance(
            ResultSet resultSet
    ) throws SQLException {


        java.sql.Date maintenanceDate =
                resultSet.getDate(
                        "maintenance_date"
                );


        return new Maintenance(

                resultSet.getInt(
                        "maintenance_id"
                ),

                resultSet.getInt(
                        "vehicle_id"
                ),

                resultSet.getString(
                        "vehicle_name"
                ),

                resultSet.getString(
                        "registration_number"
                ),

                maintenanceDate != null
                        ? maintenanceDate
                            .toLocalDate()
                            .toString()
                        : null,

                resultSet.getString(
                        "description"
                ),

                resultSet.getDouble(
                        "cost"
                )

        );

    }

}