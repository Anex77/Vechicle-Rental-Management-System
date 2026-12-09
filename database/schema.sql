CREATE TABLE IF NOT EXISTS branch (
  branch_id INT NOT NULL AUTO_INCREMENT,
  branch_name VARCHAR(100) NOT NULL,
  location VARCHAR(150) NOT NULL,
  phone VARCHAR(15) DEFAULT NULL,
  PRIMARY KEY (branch_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS vehicletype (
  vehicle_type_id INT NOT NULL AUTO_INCREMENT,
  type_name VARCHAR(50) NOT NULL,
  description VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (vehicle_type_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS vehicle (
  vehicle_id INT NOT NULL AUTO_INCREMENT,
  vehicle_type_id INT NOT NULL,
  brand VARCHAR(50) NOT NULL,
  model VARCHAR(50) NOT NULL,
  registration_number VARCHAR(20) NOT NULL,
  daily_rate DECIMAL(10,2) NOT NULL,
  status ENUM('Available', 'Rented', 'Maintenance') NOT NULL DEFAULT 'Available',
  seats INT NOT NULL DEFAULT 5,
  fuel_type VARCHAR(20) NOT NULL DEFAULT 'Petrol',
  transmission VARCHAR(20) NOT NULL DEFAULT 'Manual',
  air_conditioning TINYINT(1) NOT NULL DEFAULT 1,
  luggage_capacity VARCHAR(30) NOT NULL DEFAULT '2 Bags',
  image_path VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (vehicle_id),
  UNIQUE KEY uq_vehicle_registration_number (registration_number),
  KEY idx_vehicle_type_id (vehicle_type_id),
  CONSTRAINT fk_vehicle_type
    FOREIGN KEY (vehicle_type_id) REFERENCES vehicletype (vehicle_type_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS customer (
  customer_id INT NOT NULL AUTO_INCREMENT,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  phone VARCHAR(15) NOT NULL,
  email VARCHAR(100) NOT NULL,
  address VARCHAR(255) DEFAULT NULL,
  driving_license_no VARCHAR(50) NOT NULL,
  password_hash VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (customer_id),
  UNIQUE KEY uq_customer_email (email),
  UNIQUE KEY uq_customer_phone (phone),
  UNIQUE KEY uq_customer_driving_license_no (driving_license_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS rental (
  rental_id INT NOT NULL AUTO_INCREMENT,
  customer_id INT NOT NULL,
  vehicle_id INT NOT NULL,
  rental_date DATE NOT NULL,
  return_date DATE NOT NULL,
  actual_return_date DATE DEFAULT NULL,
  total_amount DECIMAL(10,2) DEFAULT NULL,
  status ENUM('Active', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Active',
  PRIMARY KEY (rental_id),
  KEY idx_rental_customer_id (customer_id),
  KEY idx_rental_vehicle_id (vehicle_id),
  CONSTRAINT fk_rental_customer
    FOREIGN KEY (customer_id) REFERENCES customer (customer_id),
  CONSTRAINT fk_rental_vehicle
    FOREIGN KEY (vehicle_id) REFERENCES vehicle (vehicle_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS payment (
  payment_id INT NOT NULL AUTO_INCREMENT,
  rental_id INT NOT NULL,
  payment_date DATE NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  payment_method ENUM('Cash', 'UPI', 'Card') NOT NULL,
  payment_status ENUM('Paid', 'Pending', 'Rejected') NOT NULL DEFAULT 'Pending',
  PRIMARY KEY (payment_id),
  KEY idx_payment_rental_id (rental_id),
  CONSTRAINT fk_payment_rental
    FOREIGN KEY (rental_id) REFERENCES rental (rental_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS maintenance (
  maintenance_id INT NOT NULL AUTO_INCREMENT,
  vehicle_id INT NOT NULL,
  maintenance_date DATE NOT NULL,
  description VARCHAR(255) NOT NULL,
  cost DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (maintenance_id),
  KEY idx_maintenance_vehicle_id (vehicle_id),
  CONSTRAINT fk_maintenance_vehicle
    FOREIGN KEY (vehicle_id) REFERENCES vehicle (vehicle_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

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
  CONSTRAINT fk_rental_return_request_rental
    FOREIGN KEY (rental_id) REFERENCES rental (rental_id),
  CONSTRAINT fk_rental_return_request_customer
    FOREIGN KEY (customer_id) REFERENCES customer (customer_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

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
  CONSTRAINT fk_rental_cancellation_request_rental
    FOREIGN KEY (rental_id) REFERENCES rental (rental_id),
  CONSTRAINT fk_rental_cancellation_request_customer
    FOREIGN KEY (customer_id) REFERENCES customer (customer_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT IGNORE INTO vehicletype (type_name, description) VALUES
  ('Hatchback', 'Compact cars suited to city travel'),
  ('Sedan', 'Comfortable cars with separate luggage space'),
  ('SUV', 'Sport utility vehicles with higher ground clearance');
