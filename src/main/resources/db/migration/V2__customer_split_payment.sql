-- ============================================================
-- MOTORA - Customer split payment workflow
-- Migration V2
--
-- Apply this script once against the `vehicle_rental_system`
-- database before/while running the updated application.
--
-- Why it is required:
--   1. Customers can now split a rental payment across Card,
--      UPI and Cash. An administrator must approve or reject each
--      pending transaction, so `payment.payment_status` needs a
--      `Rejected` state in addition to `Paid` and `Pending`.
--   2. The admin cancellation approval already writes the
--      `Cancelled` rental status; the enum must accept it.
--
-- Both changes are additive. No existing row is modified or
-- deleted, and default values stay the same.
--
-- The application also re-applies these two statements at runtime
-- (`com.vehiclerental.util.PaymentSchema.ensure()`), so a developer
-- machine keeps working even when this script is skipped.
-- ============================================================

ALTER TABLE payment
  MODIFY COLUMN payment_status
    ENUM('Paid', 'Pending', 'Rejected')
    NOT NULL DEFAULT 'Pending';

ALTER TABLE rental
  MODIFY COLUMN status
    ENUM('Active', 'Completed', 'Cancelled')
    NOT NULL DEFAULT 'Active';

-- Optional but recommended: speed up the customer payment summary,
-- which joins payment -> rental and filters by rental.customer_id.
-- CREATE INDEX idx_rental_customer ON rental (customer_id);
