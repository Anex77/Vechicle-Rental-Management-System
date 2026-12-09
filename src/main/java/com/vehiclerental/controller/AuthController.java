package com.vehiclerental.controller;

import com.vehiclerental.dao.CustomerDAO;
import com.vehiclerental.model.Customer;
import com.vehiclerental.util.PasswordUtil;

import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final String ADMIN_USERNAME = "admin";

    /*
     * Admin password is NOT stored in JavaScript
     * and is NOT stored in the customer table.
     *
     * It is supplied through the environment variable:
     *
     * VRMS_ADMIN_PASSWORD
     */
    private static final String ADMIN_PASSWORD_ENV =
            "VRMS_ADMIN_PASSWORD";

    private final CustomerDAO customerDAO = new CustomerDAO();

    /*
     * =========================================
     * COMMON LOGIN
     * =========================================
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest request,
            HttpSession session
    ) {

        if (request == null
                || isBlank(request.username())
                || isBlank(request.password())) {

            return ResponseEntity
                    .badRequest()
                    .body(message(
                            "Username/email and password are required."
                    ));
        }

        String loginValue =
                request.username().trim();

        String password =
                request.password();

        /*
         * =====================================
         * ADMIN LOGIN
         * =====================================
         *
         * Admin must use exactly:
         *
         * Username: admin
         */
        if (ADMIN_USERNAME.equalsIgnoreCase(loginValue)) {

            String adminPassword =
                    System.getenv(ADMIN_PASSWORD_ENV);

            if (adminPassword == null
                    || adminPassword.isBlank()) {

                return ResponseEntity
                        .status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(message(
                                "Admin authentication is not configured on the server."
                        ));
            }

            if (!constantTimeEquals(
                    password,
                    adminPassword
            )) {

                return ResponseEntity
                        .status(HttpStatus.UNAUTHORIZED)
                        .body(message(
                                "Invalid username or password."
                        ));
            }

            /*
             * Store admin session.
             */
            session.setAttribute(
                    "userRole",
                    "ADMIN"
            );

            session.setAttribute(
                    "adminUsername",
                    ADMIN_USERNAME
            );

            Map<String, Object> response =
                    new HashMap<>();

            response.put(
                    "message",
                    "Admin login successful."
            );

            response.put(
                    "role",
                    "ADMIN"
            );

            response.put(
                    "redirect",
                    "dashboard.html"
            );

            return ResponseEntity.ok(response);
        }


        /*
         * =====================================
         * CUSTOMER LOGIN
         * =====================================
         *
         * Anything other than "admin" is treated
         * as a customer email.
         */
        Customer customer =
                customerDAO.getCustomerByEmail(
                        loginValue
                );

        if (customer == null) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(message(
                            "Invalid username/email or password."
                    ));
        }

        if (customer.getPasswordHash() == null
                || customer.getPasswordHash().isBlank()) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(message(
                            "This customer account has not been registered for online access."
                    ));
        }

        boolean validPassword =
                PasswordUtil.verifyPassword(
                        password,
                        customer.getPasswordHash()
                );

        if (!validPassword) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(message(
                            "Invalid username/email or password."
                    ));
        }


        /*
         * =====================================
         * CUSTOMER SESSION
         * =====================================
         */

        session.setAttribute(
                "userRole",
                "CUSTOMER"
        );

        session.setAttribute(
                "customerId",
                customer.getCustomerId()
        );

        session.setAttribute(
                "customerName",
                customer.getFirstName()
                        + " "
                        + customer.getLastName()
        );

        session.setAttribute(
                "customerEmail",
                customer.getEmail()
        );


        Map<String, Object> response =
                new HashMap<>();

        response.put(
                "message",
                "Customer login successful."
        );

        response.put(
                "role",
                "CUSTOMER"
        );

        response.put(
                "redirect",
                "customer-dashboard.html"
        );

        Map<String, Object> customerData =
                new HashMap<>();

        customerData.put(
                "customerId",
                customer.getCustomerId()
        );

        customerData.put(
                "firstName",
                customer.getFirstName()
        );

        customerData.put(
                "lastName",
                customer.getLastName()
        );

        customerData.put(
                "email",
                customer.getEmail()
        );

        customerData.put(
                "phone",
                customer.getPhone()
        );

        response.put(
                "customer",
                customerData
        );

        return ResponseEntity.ok(response);
    }


    /*
     * =========================================
     * CURRENT SESSION
     * =========================================
     */
    @GetMapping("/me")
    public ResponseEntity<?> getCurrentSession(
            HttpSession session
    ) {

        Object role =
                session.getAttribute("userRole");

        if (role == null) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(message(
                            "No active login session."
                    ));
        }

        Map<String, Object> response =
                new HashMap<>();

        response.put(
                "role",
                role
        );


        if ("ADMIN".equals(role)) {

            response.put(
                    "username",
                    session.getAttribute(
                            "adminUsername"
                    )
            );

        } else if ("CUSTOMER".equals(role)) {

            response.put(
                    "customerId",
                    session.getAttribute(
                            "customerId"
                    )
            );

            response.put(
                    "customerName",
                    session.getAttribute(
                            "customerName"
                    )
            );

            response.put(
                    "customerEmail",
                    session.getAttribute(
                            "customerEmail"
                    )
            );
        }

        return ResponseEntity.ok(response);
    }


    /*
     * =========================================
     * LOGOUT
     * =========================================
     */
    @PostMapping("/logout")
    public ResponseEntity<?> logout(
            HttpSession session
    ) {

        session.invalidate();

        return ResponseEntity.ok(
                message(
                        "Logout successful."
                )
        );
    }


    /*
     * =========================================
     * CONSTANT-TIME STRING COMPARISON
     * =========================================
     */
    private boolean constantTimeEquals(
            String first,
            String second
    ) {

        if (first == null || second == null) {
            return false;
        }

        byte[] firstBytes =
                first.getBytes(
                        java.nio.charset.StandardCharsets.UTF_8
                );

        byte[] secondBytes =
                second.getBytes(
                        java.nio.charset.StandardCharsets.UTF_8
                );

        return java.security.MessageDigest.isEqual(
                firstBytes,
                secondBytes
        );
    }


    /*
     * =========================================
     * HELPER
     * =========================================
     */
    private Map<String, Object> message(
            String message
    ) {

        Map<String, Object> response =
                new HashMap<>();

        response.put(
                "message",
                message
        );

        return response;
    }


    /*
     * =========================================
     * LOGIN REQUEST
     * =========================================
     */
    public record LoginRequest(
            String username,
            String password
    ) {
    }


    private boolean isBlank(String value) {

        return value == null
                || value.trim().isEmpty();
    }
}