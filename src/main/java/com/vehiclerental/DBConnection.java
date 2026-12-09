package com.vehiclerental;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public class DBConnection {

    private static final String DB_URL_ENV = "DB_URL";
    private static final String DB_USERNAME_ENV = "DB_USERNAME";
    private static final String DB_PASSWORD_ENV = "DB_PASSWORD";

    public static Connection getConnection() throws SQLException {
        return DriverManager.getConnection(
                requiredEnvironmentVariable(DB_URL_ENV),
                requiredEnvironmentVariable(DB_USERNAME_ENV),
                requiredEnvironmentVariable(DB_PASSWORD_ENV)
        );
    }

    private static String requiredEnvironmentVariable(String name)
            throws SQLException {
        String value = System.getenv(name);
        if (value == null || value.isBlank()) {
            throw new SQLException(
                    "Required environment variable " + name + " is not set."
            );
        }
        return value;
    }
}
