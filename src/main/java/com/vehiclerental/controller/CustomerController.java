package com.vehiclerental.controller;

import com.vehiclerental.dao.CustomerDAO;
import com.vehiclerental.model.Customer;
import com.vehiclerental.util.PasswordUtil;

import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    private final CustomerDAO customerDAO = new CustomerDAO();

    /*
     * ============================
     * ADMIN - GET ALL CUSTOMERS
     * ============================
     */
    @GetMapping
    public List<Customer> getAllCustomers() {
        return customerDAO.getAllCustomers();
    }

    /*
     * ============================
     * ADMIN - GET CUSTOMER BY ID
     * ============================
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getCustomerById(
            @PathVariable int id
    ) {

        Customer customer = customerDAO.getCustomerById(id);

        if (customer == null) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(message("Customer not found."));
        }

        return ResponseEntity.ok(customer);
    }

    /*
     * ============================
     * ADMIN - SEARCH
     * ============================
     */
    @GetMapping("/search")
    public List<Customer> searchCustomers(
            @RequestParam String keyword
    ) {

        return customerDAO.searchCustomers(keyword);
    }

    /*
     * ============================
     * ADMIN - ADD CUSTOMER
     * ============================
     */
    @PostMapping
    public ResponseEntity<?> addCustomer(
            @RequestBody Customer customer
    ) {

        if (isBlank(customer.getFirstName())
                || isBlank(customer.getLastName())
                || isBlank(customer.getPhone())
                || isBlank(customer.getEmail())
                || isBlank(customer.getDrivingLicenseNo())) {

            return ResponseEntity
                    .badRequest()
                    .body(message("Required customer fields are missing."));
        }

        String normalizedDrivingLicense = normalizeDrivingLicense(customer.getDrivingLicenseNo());
        String normalizedEmail = customer.getEmail() == null ? "" : customer.getEmail().trim();
        if (!isValidGmailEmail(normalizedEmail)) {
            return ResponseEntity
                    .badRequest()
                    .body(message("Please enter a valid Gmail address ending in @gmail.com."));
        }

        if (!customer.getPhone().matches("^[0-9]{10}$")) {
            return ResponseEntity
                    .badRequest()
                    .body(message("Phone number must contain exactly 10 digits."));
        }

        if (!normalizedDrivingLicense.matches("^[A-Z]{2}[0-9]{2} [0-9]{11}$")) {
            return ResponseEntity
                    .badRequest()
                    .body(message("Enter a valid driving licence number in the format KL07 20200012345."));
        }

        customer.setDrivingLicenseNo(normalizedDrivingLicense);
        customer.setEmail(normalizedEmail);

        if (customerDAO.emailExists(customer.getEmail())) {
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(message("Email already exists."));
        }

        if (customerDAO.phoneExists(customer.getPhone())) {
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(message("Phone number already exists."));
        }

        if (customerDAO.drivingLicenseExists(
                customer.getDrivingLicenseNo()
        )) {

            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(message("Driving licence number already exists."));
        }

        boolean success = customerDAO.addCustomer(customer);

        if (!success) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(message("Unable to create customer."));
        }

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(customer);
    }

    /*
     * ============================
     * CUSTOMER REGISTRATION
     * ============================
     */
    @PostMapping("/register")
    public ResponseEntity<?> registerCustomer(
            @RequestBody Customer customer
    ) {

        if (isBlank(customer.getFirstName())
                || isBlank(customer.getLastName())
                || isBlank(customer.getPhone())
                || isBlank(customer.getEmail())
                || isBlank(customer.getAddress())
                || isBlank(customer.getDrivingLicenseNo())
                || isBlank(customer.getPassword())) {

            return ResponseEntity
                    .badRequest()
                    .body(message("All registration fields are required."));
        }

        if (customer.getPassword().length() < 8) {
            return ResponseEntity
                    .badRequest()
                    .body(message(
                            "Password must contain at least 8 characters."
                    ));
        }

        String normalizedEmail = customer.getEmail().trim();
        if (!isValidGmailEmail(normalizedEmail)) {
            return ResponseEntity
                    .badRequest()
                    .body(message("Please enter a valid Gmail address ending in @gmail.com."));
        }

        String normalizedPhone = customer.getPhone().trim();
        if (!normalizedPhone.matches("^[0-9]{10}$")) {
            return ResponseEntity
                    .badRequest()
                    .body(message("Phone number must contain exactly 10 digits."));
        }

        String normalizedDrivingLicense = normalizeDrivingLicense(customer.getDrivingLicenseNo());
        if (!normalizedDrivingLicense.matches("^[A-Z]{2}[0-9]{2} [0-9]{11}$")) {
            return ResponseEntity
                    .badRequest()
                    .body(message("Enter a valid driving licence number in the format KL07 20200012345."));
        }

        String canonicalEmail = normalizedEmail.toLowerCase(Locale.ROOT);
        customer.setEmail(canonicalEmail);
        customer.setPhone(normalizedPhone);
        customer.setDrivingLicenseNo(normalizedDrivingLicense);

        if (customerDAO.emailExists(customer.getEmail())) {
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(message("Email already registered."));
        }

        if (customerDAO.phoneExists(customer.getPhone())) {
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(message("An account with this phone number already exists."));
        }

        if (customerDAO.drivingLicenseExists(
                customer.getDrivingLicenseNo()
        )) {

            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(message(
                            "This driving licence number is already registered."
                    ));
        }

        customer.setPasswordHash(
                PasswordUtil.hashPassword(customer.getPassword())
        );

        customer.setPassword(null);

        boolean success = customerDAO.registerCustomer(customer);

        if (!success) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(message("Registration failed."));
        }

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        successResponse(
                                "Registration successful.",
                                customer
                        )
                );
    }

    /*
     * ============================
     * CUSTOMER LOGIN
     * ============================
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest request,
            HttpSession session
    ) {

        if (isBlank(request.email())
                || isBlank(request.password())) {

            return ResponseEntity
                    .badRequest()
                    .body(message(
                            "Email and password are required."
                    ));
        }

        Customer customer =
                customerDAO.getCustomerByEmail(request.email());

        if (customer == null) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(message(
                            "Invalid email or password."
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
                        request.password(),
                        customer.getPasswordHash()
                );

        if (!validPassword) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(message(
                            "Invalid email or password."
                    ));
        }

        /*
         * Store customer identity in server-side session.
         */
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

        customer.setPasswordHash(null);

        return ResponseEntity.ok(
                successResponse(
                        "Login successful.",
                        customer
                )
        );
    }

    /*
     * ============================
     * CURRENT LOGGED-IN CUSTOMER
     * ============================
     */
    @GetMapping("/me")
    public ResponseEntity<?> getCurrentCustomer(
            HttpSession session
    ) {

        if (!"CUSTOMER".equals(session.getAttribute("userRole"))) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(message("Not logged in as a customer."));
        }

        Object customerIdObject =
                session.getAttribute("customerId");

        if (customerIdObject == null) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(message("Not logged in."));
        }

        int customerId =
                (Integer) customerIdObject;

        Customer customer =
                customerDAO.getCustomerById(customerId);

        if (customer == null) {

            session.invalidate();

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(message(
                            "Customer account could not be found."
                    ));
        }

        customer.setPasswordHash(null);

        return ResponseEntity.ok(customer);
    }

    @PutMapping("/me")
    public ResponseEntity<?> updateCurrentCustomer(
            @RequestBody Customer customer,
            HttpSession session
    ) {

        Object customerIdObject = session.getAttribute("customerId");
        if (!"CUSTOMER".equals(session.getAttribute("userRole"))
                || !(customerIdObject instanceof Integer customerId)) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(message("Not logged in as a customer."));
        }

        if (isBlank(customer.getFirstName())
                || isBlank(customer.getLastName())
                || isBlank(customer.getPhone())
                || isBlank(customer.getEmail())
                || isBlank(customer.getAddress())
                || isBlank(customer.getDrivingLicenseNo())) {
            return ResponseEntity
                    .badRequest()
                    .body(message("Please complete all profile fields."));
        }

        String normalizedEmail = customer.getEmail() == null ? "" : customer.getEmail().trim();
        if (!isValidGmailEmail(normalizedEmail)) {
            return ResponseEntity
                    .badRequest()
                    .body(message("Please enter a valid Gmail address ending in @gmail.com."));
        }

        String normalizedPhone = customer.getPhone() == null ? "" : customer.getPhone().trim();
        if (!normalizedPhone.matches("^[0-9]{10}$")) {
            return ResponseEntity
                    .badRequest()
                    .body(message("Phone number must contain exactly 10 digits."));
        }

        String normalizedDrivingLicense = normalizeDrivingLicense(customer.getDrivingLicenseNo());
        if (!normalizedDrivingLicense.matches("^[A-Z]{2}[0-9]{2} [0-9]{11}$")) {
            return ResponseEntity
                    .badRequest()
                    .body(message("Enter a valid driving licence number in the format KL07 20200012345."));
        }

        if (customerDAO.emailExistsForAnotherCustomer(normalizedEmail.toLowerCase(Locale.ROOT), customerId)) {
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(message("Email already registered."));
        }

        if (customerDAO.phoneExistsForAnotherCustomer(normalizedPhone, customerId)) {
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(message("An account with this phone number already exists."));
        }

        if (customerDAO.drivingLicenseExistsForAnotherCustomer(
                normalizedDrivingLicense,
                customerId
        )) {
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(message("This driving licence number is already registered."));
        }

        customer.setCustomerId(customerId);
        customer.setEmail(normalizedEmail.toLowerCase(Locale.ROOT));
        customer.setPhone(normalizedPhone);
        customer.setDrivingLicenseNo(normalizedDrivingLicense);
        if (!customerDAO.updateCustomer(customer)) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(message("Unable to update profile."));
        }

        session.setAttribute(
                "customerName",
                customer.getFirstName() + " " + customer.getLastName()
        );
        session.setAttribute("customerEmail", customer.getEmail());

        Customer updatedCustomer = customerDAO.getCustomerById(customerId);
        if (updatedCustomer == null) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(message("Profile was saved but could not be reloaded."));
        }

        updatedCustomer.setPasswordHash(null);
        return ResponseEntity.ok(updatedCustomer);
    }

    @PutMapping("/me/password")
    public ResponseEntity<?> changeCurrentCustomerPassword(
            @RequestBody PasswordChangeRequest request,
            HttpSession session
    ) {

        Object customerIdObject = session.getAttribute("customerId");
        if (!"CUSTOMER".equals(session.getAttribute("userRole"))
                || !(customerIdObject instanceof Integer customerId)) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(message("Not logged in as a customer."));
        }

        if (request == null
                || isBlank(request.currentPassword())
                || isBlank(request.newPassword())) {
            return ResponseEntity
                    .badRequest()
                    .body(message("Current and new passwords are required."));
        }

        if (request.newPassword().length() < 8) {
            return ResponseEntity
                    .badRequest()
                    .body(message("New password must contain at least 8 characters."));
        }

        Customer customer = customerDAO.getCustomerById(customerId);
        if (customer == null || customer.getPasswordHash() == null
                || !PasswordUtil.verifyPassword(
                        request.currentPassword(),
                        customer.getPasswordHash()
                )) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(message("Current password is incorrect."));
        }

        String passwordHash = PasswordUtil.hashPassword(request.newPassword());
        if (!customerDAO.updatePasswordHash(customerId, passwordHash)) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(message("Unable to update password."));
        }

        return ResponseEntity.ok(message("Password updated successfully."));
    }

    /*
     * ============================
     * CUSTOMER LOGOUT
     * ============================
     */
    @PostMapping("/logout")
    public ResponseEntity<?> logout(
            HttpSession session
    ) {

        session.invalidate();

        return ResponseEntity.ok(
                message("Logout successful.")
        );
    }

    /*
     * ============================
     * ADMIN - UPDATE CUSTOMER
     * ============================
     */
    @PutMapping("/{id}")
    public ResponseEntity<?> updateCustomer(
            @PathVariable int id,
            @RequestBody Customer customer
    ) {

        Customer existing =
                customerDAO.getCustomerById(id);

        if (existing == null) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(message("Customer not found."));
        }

        customer.setCustomerId(id);

        boolean success =
                customerDAO.updateCustomer(customer);

        if (!success) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(message("Unable to update customer."));
        }

        return ResponseEntity.ok(
                customerDAO.getCustomerById(id)
        );
    }

    /*
     * ============================
     * ADMIN - DELETE CUSTOMER
     * ============================
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCustomer(
            @PathVariable int id
    ) {

        boolean success =
                customerDAO.deleteCustomer(id);

        if (!success) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(message("Customer not found."));
        }

        return ResponseEntity.ok(
                message("Customer deleted successfully.")
        );
    }

    /*
     * ============================
     * HELPER METHODS
     * ============================
     */

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    private boolean isValidGmailEmail(String email) {
        return email != null
                && email.matches("^[A-Za-z0-9._%+-]+@gmail\\.com$");
    }

    private String normalizeDrivingLicense(String value) {
        if (value == null) {
            return "";
        }
        String trimmed = value.trim().toUpperCase(Locale.ROOT).replaceAll("\\s+", "");
        if (trimmed.length() <= 4) {
            return trimmed;
        }
        String prefix = trimmed.substring(0, 4);
        String suffix = trimmed.substring(4);
        if (suffix.length() > 11) {
            suffix = suffix.substring(0, 11);
        }
        return prefix + " " + suffix;
    }

    public record PasswordChangeRequest(
            String currentPassword,
            String newPassword
    ) {
    }

    private Map<String, Object> message(String message) {

        Map<String, Object> response =
                new HashMap<>();

        response.put("message", message);

        return response;
    }

    private Map<String, Object> successResponse(
            String message,
            Customer customer
    ) {

        Map<String, Object> response =
                new HashMap<>();

        response.put("message", message);
        response.put("customer", customer);

        return response;
    }

    /*
     * ============================
     * LOGIN REQUEST
     * ============================
     */
    public record LoginRequest(
            String email,
            String password
    ) {
    }
}