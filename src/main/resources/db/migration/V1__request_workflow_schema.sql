ALTER TABLE rental
  MODIFY COLUMN status ENUM('Active', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Active';

CREATE TABLE IF NOT EXISTS rental_return_request (
  request_id INT NOT NULL AUTO_INCREMENT,
  rental_id INT NOT NULL,
  customer_id INT NOT NULL,
  request_date DATE NOT NULL,
  status ENUM('Pending', 'Accepted', 'Rejected') NOT NULL DEFAULT 'Pending',
  processed_by VARCHAR(100) DEFAULT NULL,
  processed_at TIMESTAMP NULL DEFAULT NULL,
  rejection_reason TEXT DEFAULT NULL,
  PRIMARY KEY (request_id),
  KEY idx_rental_return_request_rental (rental_id),
  KEY idx_rental_return_request_customer (customer_id),
  KEY idx_rental_return_request_status (status),
  CONSTRAINT fk_rental_return_request_rental FOREIGN KEY (rental_id) REFERENCES rental(rental_id),
  CONSTRAINT fk_rental_return_request_customer FOREIGN KEY (customer_id) REFERENCES customer(customer_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS rental_cancellation_request (
  request_id INT NOT NULL AUTO_INCREMENT,
  rental_id INT NOT NULL,
  customer_id INT NOT NULL,
  request_date DATE NOT NULL,
  status ENUM('Pending', 'Accepted', 'Rejected') NOT NULL DEFAULT 'Pending',
  processed_by VARCHAR(100) DEFAULT NULL,
  processed_at TIMESTAMP NULL DEFAULT NULL,
  rejection_reason TEXT DEFAULT NULL,
  PRIMARY KEY (request_id),
  KEY idx_rental_cancellation_request_rental (rental_id),
  KEY idx_rental_cancellation_request_customer (customer_id),
  KEY idx_rental_cancellation_request_status (status),
  CONSTRAINT fk_rental_cancellation_request_rental FOREIGN KEY (rental_id) REFERENCES rental(rental_id),
  CONSTRAINT fk_rental_cancellation_request_customer FOREIGN KEY (customer_id) REFERENCES customer(customer_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Guard phone uniqueness against existing duplicates before creating the database-level constraint.
SELECT CASE
  WHEN (SELECT COUNT(*)
        FROM (
          SELECT phone
          FROM customer
          WHERE phone IS NOT NULL
          GROUP BY phone
          HAVING COUNT(*) > 1
        ) duplicates) = 0 THEN 'PHONE_UNIQUE_OK'
  ELSE 'PHONE_DUPLICATES_EXIST'
END AS phone_uniqueness_check;

ALTER TABLE customer
  ADD UNIQUE KEY uq_customer_phone (phone);

-- Guard driving licence uniqueness against existing duplicates before creating the database-level constraint.
SELECT CASE
  WHEN (SELECT COUNT(*)
        FROM (
          SELECT driving_license_no
          FROM customer
          WHERE driving_license_no IS NOT NULL
          GROUP BY driving_license_no
          HAVING COUNT(*) > 1
        ) duplicates) = 0 THEN 'DRIVING_LICENSE_UNIQUE_OK'
  ELSE 'DRIVING_LICENSE_DUPLICATES_EXIST'
END AS driving_license_uniqueness_check;

ALTER TABLE customer
  ADD UNIQUE KEY uq_customer_driving_license_no (driving_license_no);

-- Prevent duplicate payment records for the same rental booking.
SELECT CASE
  WHEN (SELECT COUNT(*)
        FROM (
          SELECT rental_id
          FROM payment
          WHERE rental_id IS NOT NULL
          GROUP BY rental_id
          HAVING COUNT(*) > 1
        ) duplicates) = 0 THEN 'PAYMENT_UNIQUE_OK'
  ELSE 'PAYMENT_DUPLICATES_EXIST'
END AS payment_uniqueness_check;

ALTER TABLE payment
  ADD UNIQUE KEY uq_payment_rental_id (rental_id);
