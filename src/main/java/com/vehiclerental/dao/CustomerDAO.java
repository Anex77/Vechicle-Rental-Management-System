package com.vehiclerental.dao;

import com.vehiclerental.DBConnection;
import com.vehiclerental.model.Customer;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class CustomerDAO {

    /*
     * ============================
     * GET ALL CUSTOMERS
     * ============================
     */
    public List<Customer> getAllCustomers() {

        List<Customer> customers = new ArrayList<>();

        String sql = """
                SELECT customer_id,
                       first_name,
                       last_name,
                       phone,
                       email,
                       address,
                       driving_license_no,
                       password_hash
                FROM customer
                ORDER BY customer_id
                """;

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement = connection.prepareStatement(sql);
                ResultSet resultSet = statement.executeQuery()
        ) {

            while (resultSet.next()) {
                customers.add(mapCustomer(resultSet));
            }

        } catch (SQLException e) {
            e.printStackTrace();
        }

        return customers;
    }

    /*
     * ============================
     * GET CUSTOMER BY ID
     * ============================
     */
    public Customer getCustomerById(int customerId) {

        String sql = """
                SELECT customer_id,
                       first_name,
                       last_name,
                       phone,
                       email,
                       address,
                       driving_license_no,
                       password_hash
                FROM customer
                WHERE customer_id = ?
                """;

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement = connection.prepareStatement(sql)
        ) {

            statement.setInt(1, customerId);

            try (ResultSet resultSet = statement.executeQuery()) {

                if (resultSet.next()) {
                    return mapCustomer(resultSet);
                }
            }

        } catch (SQLException e) {
            e.printStackTrace();
        }

        return null;
    }

    /*
     * ============================
     * FIND CUSTOMER BY EMAIL
     * ============================
     */
    public Customer getCustomerByEmail(String email) {

        String sql = """
                SELECT customer_id,
                       first_name,
                       last_name,
                       phone,
                       email,
                       address,
                       driving_license_no,
                       password_hash
                FROM customer
                WHERE LOWER(email) = LOWER(?)
                """;

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement = connection.prepareStatement(sql)
        ) {

            statement.setString(1, email);

            try (ResultSet resultSet = statement.executeQuery()) {

                if (resultSet.next()) {
                    return mapCustomer(resultSet);
                }
            }

        } catch (SQLException e) {
            e.printStackTrace();
        }

        return null;
    }

    /*
     * ============================
     * SEARCH CUSTOMERS
     * ============================
     */
    public List<Customer> searchCustomers(String keyword) {

        List<Customer> customers = new ArrayList<>();

        String sql = """
                SELECT customer_id,
                       first_name,
                       last_name,
                       phone,
                       email,
                       address,
                       driving_license_no,
                       password_hash
                FROM customer
                WHERE first_name LIKE ?
                   OR last_name LIKE ?
                   OR phone LIKE ?
                   OR email LIKE ?
                   OR driving_license_no LIKE ?
                ORDER BY customer_id
                """;

        String searchValue = "%" + keyword + "%";

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement = connection.prepareStatement(sql)
        ) {

            statement.setString(1, searchValue);
            statement.setString(2, searchValue);
            statement.setString(3, searchValue);
            statement.setString(4, searchValue);
            statement.setString(5, searchValue);

            try (ResultSet resultSet = statement.executeQuery()) {

                while (resultSet.next()) {
                    customers.add(mapCustomer(resultSet));
                }
            }

        } catch (SQLException e) {
            e.printStackTrace();
        }

        return customers;
    }

    /*
     * ============================
     * ADD CUSTOMER
     * ============================
     */
    public boolean addCustomer(Customer customer) {

        String sql = """
                INSERT INTO customer
                (
                    first_name,
                    last_name,
                    phone,
                    email,
                    address,
                    driving_license_no,
                    password_hash
                )
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """;

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement =
                        connection.prepareStatement(
                                sql,
                                Statement.RETURN_GENERATED_KEYS
                        )
        ) {

            statement.setString(1, customer.getFirstName());
            statement.setString(2, customer.getLastName());
            statement.setString(3, customer.getPhone());
            statement.setString(4, customer.getEmail());
            statement.setString(5, customer.getAddress());
            statement.setString(6, customer.getDrivingLicenseNo());

            /*
             * Admin-created customers may not have a password yet.
             * Customer registration will always provide one.
             */
            statement.setString(7, customer.getPasswordHash());

            int rowsAffected = statement.executeUpdate();

            if (rowsAffected == 0) {
                return false;
            }

            try (ResultSet keys = statement.getGeneratedKeys()) {

                if (keys.next()) {
                    customer.setCustomerId(keys.getInt(1));
                }
            }

            return true;

        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    /*
     * ============================
     * REGISTER CUSTOMER
     * ============================
     */
    public boolean registerCustomer(Customer customer) {

        String sql = """
                INSERT INTO customer
                (
                    first_name,
                    last_name,
                    phone,
                    email,
                    address,
                    driving_license_no,
                    password_hash
                )
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """;

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement =
                        connection.prepareStatement(
                                sql,
                                Statement.RETURN_GENERATED_KEYS
                        )
        ) {

            statement.setString(1, customer.getFirstName());
            statement.setString(2, customer.getLastName());
            statement.setString(3, customer.getPhone());
            statement.setString(4, customer.getEmail());
            statement.setString(5, customer.getAddress());
            statement.setString(6, customer.getDrivingLicenseNo());
            statement.setString(7, customer.getPasswordHash());

            int rowsAffected = statement.executeUpdate();

            if (rowsAffected == 0) {
                return false;
            }

            try (ResultSet keys = statement.getGeneratedKeys()) {

                if (keys.next()) {
                    customer.setCustomerId(keys.getInt(1));
                }
            }

            return true;

        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    /*
     * ============================
     * UPDATE CUSTOMER
     * ============================
     */
    public boolean updateCustomer(Customer customer) {

        String sql = """
                UPDATE customer
                SET first_name = ?,
                    last_name = ?,
                    phone = ?,
                    email = ?,
                    address = ?,
                    driving_license_no = ?
                WHERE customer_id = ?
                """;

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement = connection.prepareStatement(sql)
        ) {

            statement.setString(1, customer.getFirstName());
            statement.setString(2, customer.getLastName());
            statement.setString(3, customer.getPhone());
            statement.setString(4, customer.getEmail());
            statement.setString(5, customer.getAddress());
            statement.setString(6, customer.getDrivingLicenseNo());
            statement.setInt(7, customer.getCustomerId());

            return statement.executeUpdate() > 0;

        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public boolean updatePasswordHash(int customerId, String passwordHash) {

        String sql = """
                UPDATE customer
                SET password_hash = ?
                WHERE customer_id = ?
                """;

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement = connection.prepareStatement(sql)
        ) {
            statement.setString(1, passwordHash);
            statement.setInt(2, customerId);
            return statement.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public boolean emailExistsForAnotherCustomer(String email, int customerId) {
        return valueExistsForAnotherCustomer(
                "email",
                email,
                customerId,
                true
        );
    }

    public boolean phoneExistsForAnotherCustomer(String phone, int customerId) {
        return valueExistsForAnotherCustomer(
                "phone",
                phone,
                customerId,
                false
        );
    }

    public boolean drivingLicenseExistsForAnotherCustomer(
            String drivingLicenseNo,
            int customerId
    ) {
        return valueExistsForAnotherCustomer(
                "driving_license_no",
                drivingLicenseNo,
                customerId,
                false
        );
    }

    private boolean valueExistsForAnotherCustomer(
            String column,
            String value,
            int customerId,
            boolean caseInsensitive
    ) {

        String comparison = caseInsensitive
                ? "LOWER(" + column + ") = LOWER(?)"
                : column + " = ?";

        String sql = """
                SELECT COUNT(*)
                FROM customer
                WHERE %s
                  AND customer_id <> ?
                """.formatted(comparison);

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement = connection.prepareStatement(sql)
        ) {
            statement.setString(1, value);
            statement.setInt(2, customerId);

            try (ResultSet resultSet = statement.executeQuery()) {
                return resultSet.next() && resultSet.getInt(1) > 0;
            }
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    /*
     * ============================
     * DELETE CUSTOMER
     * ============================
     */
    public boolean deleteCustomer(int customerId) {

        String sql = """
                DELETE FROM customer
                WHERE customer_id = ?
                """;

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement = connection.prepareStatement(sql)
        ) {

            statement.setInt(1, customerId);

            return statement.executeUpdate() > 0;

        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    /*
     * ============================
     * CHECK EMAIL
     * ============================
     */
    public boolean emailExists(String email) {

        String sql = """
                SELECT COUNT(*)
                FROM customer
                WHERE LOWER(email) = LOWER(?)
                """;

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement = connection.prepareStatement(sql)
        ) {

            statement.setString(1, email);

            try (ResultSet resultSet = statement.executeQuery()) {

                if (resultSet.next()) {
                    return resultSet.getInt(1) > 0;
                }
            }

        } catch (SQLException e) {
            e.printStackTrace();
        }

        return false;
    }

    /*
     * ============================
     * CHECK PHONE
     * ============================
     */
    public boolean phoneExists(String phone) {

        String sql = """
                SELECT COUNT(*)
                FROM customer
                WHERE phone = ?
                """;

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement = connection.prepareStatement(sql)
        ) {

            statement.setString(1, phone);

            try (ResultSet resultSet = statement.executeQuery()) {

                if (resultSet.next()) {
                    return resultSet.getInt(1) > 0;
                }
            }

        } catch (SQLException e) {
            e.printStackTrace();
        }

        return false;
    }

    /*
     * ============================
     * CHECK LICENSE
     * ============================
     */
    public boolean drivingLicenseExists(String drivingLicenseNo) {

        String sql = """
                SELECT COUNT(*)
                FROM customer
                WHERE driving_license_no = ?
                """;

        try (
                Connection connection = DBConnection.getConnection();
                PreparedStatement statement = connection.prepareStatement(sql)
        ) {

            statement.setString(1, drivingLicenseNo);

            try (ResultSet resultSet = statement.executeQuery()) {

                if (resultSet.next()) {
                    return resultSet.getInt(1) > 0;
                }
            }

        } catch (SQLException e) {
            e.printStackTrace();
        }

        return false;
    }

    /*
     * ============================
     * MAP RESULT SET
     * ============================
     */
    private Customer mapCustomer(ResultSet resultSet) throws SQLException {

        Customer customer = new Customer();

        customer.setCustomerId(
                resultSet.getInt("customer_id")
        );

        customer.setFirstName(
                resultSet.getString("first_name")
        );

        customer.setLastName(
                resultSet.getString("last_name")
        );

        customer.setPhone(
                resultSet.getString("phone")
        );

        customer.setEmail(
                resultSet.getString("email")
        );

        customer.setAddress(
                resultSet.getString("address")
        );

        customer.setDrivingLicenseNo(
                resultSet.getString("driving_license_no")
        );

        customer.setPasswordHash(
                resultSet.getString("password_hash")
        );

        return customer;
    }
}