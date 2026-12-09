package com.vehiclerental.dao;

import com.vehiclerental.DBConnection;
import com.vehiclerental.model.Vehicle;
import com.vehiclerental.model.VehicleType;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

public class VehicleDAO {

    private static final String SELECT_VEHICLES = """
            SELECT
                v.vehicle_id,
                v.vehicle_type_id,
                vt.type_name AS vehicle_type_name,
                v.brand,
                v.model,
                v.registration_number,
                v.daily_rate,
                v.status,
                v.seats,
                v.fuel_type,
                v.transmission,
                v.air_conditioning,
                v.luggage_capacity,
                v.image_path
            FROM vehicle v
            LEFT JOIN vehicletype vt
                ON v.vehicle_type_id = vt.vehicle_type_id
            """;

    public List<Vehicle> getAllVehicles() throws SQLException {

        List<Vehicle> vehicles = new ArrayList<>();

        String query = SELECT_VEHICLES + """
                ORDER BY v.vehicle_id DESC
                """;

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement =
                        connection.prepareStatement(query);
                ResultSet resultSet = statement.executeQuery()
        ) {
            while (resultSet.next()) {
                vehicles.add(mapVehicle(resultSet));
            }
        }

        return vehicles;
    }

    public Vehicle getVehicleById(int vehicleId) {

        String query = SELECT_VEHICLES + """
                WHERE v.vehicle_id = ?
                """;

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement =
                        connection.prepareStatement(query)
        ) {
            statement.setInt(1, vehicleId);

            try (ResultSet resultSet = statement.executeQuery()) {
                if (resultSet.next()) {
                    return mapVehicle(resultSet);
                }
            }

        } catch (SQLException e) {
            e.printStackTrace();
        }

        return null;
    }

    public List<Vehicle> searchVehicles(String keyword) {

        List<Vehicle> vehicles = new ArrayList<>();

        String query = SELECT_VEHICLES + """
                WHERE
                    CAST(v.vehicle_id AS CHAR) LIKE ?
                    OR v.brand LIKE ?
                    OR v.model LIKE ?
                    OR v.registration_number LIKE ?
                    OR v.status LIKE ?
                    OR vt.type_name LIKE ?
                    OR v.fuel_type LIKE ?
                    OR v.transmission LIKE ?
                    OR CAST(v.seats AS CHAR) LIKE ?
                    OR v.luggage_capacity LIKE ?
                ORDER BY v.vehicle_id DESC
                """;

        String search = "%" + keyword.trim() + "%";

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement =
                        connection.prepareStatement(query)
        ) {
            for (int i = 1; i <= 10; i++) {
                statement.setString(i, search);
            }

            try (ResultSet resultSet = statement.executeQuery()) {
                while (resultSet.next()) {
                    vehicles.add(mapVehicle(resultSet));
                }
            }

        } catch (SQLException e) {
            e.printStackTrace();
        }

        return vehicles;
    }

    public List<VehicleType> getAllVehicleTypes() {

        List<VehicleType> types = new ArrayList<>();

        String query = """
                SELECT vehicle_type_id, type_name
                FROM vehicletype
                ORDER BY vehicle_type_id
                """;

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement =
                        connection.prepareStatement(query);
                ResultSet resultSet = statement.executeQuery()
        ) {
            while (resultSet.next()) {
                types.add(
                        new VehicleType(
                                resultSet.getInt("vehicle_type_id"),
                                resultSet.getString("type_name")
                        )
                );
            }

        } catch (SQLException e) {
            e.printStackTrace();
        }

        return types;
    }

    public int getVehicleTypeIdByName(String typeName) {

        if (typeName == null || typeName.trim().isEmpty()) {
            return 0;
        }

        String query = """
                SELECT vehicle_type_id
                FROM vehicletype
                WHERE LOWER(TRIM(type_name)) =
                      LOWER(TRIM(?))
                LIMIT 1
                """;

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement =
                        connection.prepareStatement(query)
        ) {
            statement.setString(1, typeName.trim());

            try (ResultSet resultSet = statement.executeQuery()) {
                if (resultSet.next()) {
                    return resultSet.getInt("vehicle_type_id");
                }
            }

        } catch (SQLException e) {
            e.printStackTrace();
        }

        return 0;
    }

    public boolean isVehicleTypeValid(int vehicleTypeId) {

        String query = """
                SELECT 1
                FROM vehicletype
                WHERE vehicle_type_id = ?
                LIMIT 1
                """;

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement =
                        connection.prepareStatement(query)
        ) {
            statement.setInt(1, vehicleTypeId);

            try (ResultSet resultSet = statement.executeQuery()) {
                return resultSet.next();
            }

        } catch (SQLException e) {
            e.printStackTrace();

            // Fail closed if the database cannot verify the type.
            return false;
        }
    }

    public boolean registrationExists(
            String registrationNumber,
            int excludedVehicleId
    ) {
        String query = """
                SELECT 1
                FROM vehicle
                WHERE UPPER(registration_number) = UPPER(?)
                  AND vehicle_id <> ?
                LIMIT 1
                """;

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement =
                        connection.prepareStatement(query)
        ) {
            statement.setString(1, registrationNumber.trim());
            statement.setInt(2, excludedVehicleId);

            try (ResultSet resultSet = statement.executeQuery()) {
                return resultSet.next();
            }

        } catch (SQLException e) {
            e.printStackTrace();

            // Do not allow a write when uniqueness could not be checked.
            return true;
        }
    }

    public boolean addVehicle(Vehicle vehicle) {

        String query = """
                INSERT INTO vehicle (
                    vehicle_type_id,
                    brand,
                    model,
                    registration_number,
                    daily_rate,
                    status,
                    seats,
                    fuel_type,
                    transmission,
                    air_conditioning,
                    luggage_capacity,
                    image_path
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """;

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement =
                        connection.prepareStatement(query)
        ) {
            statement.setInt(1, vehicle.getVehicleTypeId());
            statement.setString(2, vehicle.getBrand());
            statement.setString(3, vehicle.getModel());
            statement.setString(4, vehicle.getRegistrationNumber());
            statement.setDouble(5, vehicle.getDailyRate());
            statement.setString(6, vehicle.getStatus());
            statement.setInt(7, vehicle.getSeats());
            statement.setString(8, vehicle.getFuelType());
            statement.setString(9, vehicle.getTransmission());
            statement.setBoolean(10, vehicle.isAirConditioning());
            statement.setString(11, vehicle.getLuggageCapacity());
            statement.setString(12, vehicle.getImagePath());

            return statement.executeUpdate() > 0;

        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public boolean updateVehicle(int vehicleId, Vehicle vehicle) {

        String query = """
                UPDATE vehicle
                SET
                    vehicle_type_id = ?,
                    brand = ?,
                    model = ?,
                    registration_number = ?,
                    daily_rate = ?,
                    status = ?,
                    seats = ?,
                    fuel_type = ?,
                    transmission = ?,
                    air_conditioning = ?,
                    luggage_capacity = ?,
                    image_path = ?
                WHERE vehicle_id = ?
                """;

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement =
                        connection.prepareStatement(query)
        ) {
            statement.setInt(1, vehicle.getVehicleTypeId());
            statement.setString(2, vehicle.getBrand());
            statement.setString(3, vehicle.getModel());
            statement.setString(4, vehicle.getRegistrationNumber());
            statement.setDouble(5, vehicle.getDailyRate());
            statement.setString(6, vehicle.getStatus());
            statement.setInt(7, vehicle.getSeats());
            statement.setString(8, vehicle.getFuelType());
            statement.setString(9, vehicle.getTransmission());
            statement.setBoolean(10, vehicle.isAirConditioning());
            statement.setString(11, vehicle.getLuggageCapacity());
            statement.setString(12, vehicle.getImagePath());
            statement.setInt(13, vehicleId);

            return statement.executeUpdate() > 0;

        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public boolean deleteVehicle(int vehicleId) {

        String query = """
                DELETE FROM vehicle
                WHERE vehicle_id = ?
                """;

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement =
                        connection.prepareStatement(query)
        ) {
            statement.setInt(1, vehicleId);

            return statement.executeUpdate() > 0;

        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    private Vehicle mapVehicle(ResultSet resultSet) throws SQLException {

        Vehicle vehicle = new Vehicle();

        vehicle.setVehicleId(resultSet.getInt("vehicle_id"));
        vehicle.setVehicleTypeId(resultSet.getInt("vehicle_type_id"));
        vehicle.setVehicleTypeName(
                resultSet.getString("vehicle_type_name")
        );

        vehicle.setBrand(resultSet.getString("brand"));
        vehicle.setModel(resultSet.getString("model"));

        vehicle.setRegistrationNumber(
                resultSet.getString("registration_number")
        );

        vehicle.setDailyRate(resultSet.getDouble("daily_rate"));
        vehicle.setStatus(resultSet.getString("status"));

        vehicle.setSeats(resultSet.getInt("seats"));
        vehicle.setFuelType(resultSet.getString("fuel_type"));
        vehicle.setTransmission(resultSet.getString("transmission"));

        vehicle.setAirConditioning(
                resultSet.getBoolean("air_conditioning")
        );

        vehicle.setLuggageCapacity(
                resultSet.getString("luggage_capacity")
        );

        vehicle.setImagePath(resultSet.getString("image_path"));

        return vehicle;
    }
}