# MOTORA Vehicle Rental Management System

A web-based vehicle rental management application for managing a vehicle fleet, customers, rentals, payments, and maintenance.

## About

This academic project is built with **Java 25**, **Spring Boot 3.5**, **MySQL**, and a browser-based interface using **HTML, CSS, and JavaScript**. Maven manages the Java build. The application includes customer registration and login, vehicle browsing and administration, rental workflows, payment tracking, and maintenance records.

## Requirements

- Java Development Kit (JDK) 25
- Apache Maven 3.9 or newer
- MySQL 8.0 or newer
- Git

## Get the project

Clone the GitHub repository and enter its folder:

```text
git clone https://github.com/Anex77/Vechicle-Rental-Management-System.git
cd Vechicle-Rental-Management-System
```

## Set up MySQL

1. Start MySQL and create an empty database named `vehicle_rental_system` using MySQL Workbench or the MySQL command line:

   ```sql
   CREATE DATABASE vehicle_rental_system CHARACTER SET utf8mb4;
   ```

2. Open `database/schema.sql` in MySQL Workbench, select the `vehicle_rental_system` database, and run the script. It creates the tables and a few generic vehicle categories; it contains no customer records.
3. Use a dedicated MySQL account for the application where possible. Do not put its password in project files.

## Configure and run

The application reads database connection details from environment variables and does not include default database credentials. In PowerShell, set these values in the same terminal session that will run Maven:

```powershell
$env:DB_URL = "jdbc:mysql://<host>:<port>/<database>"
$env:DB_USERNAME = "your_mysql_username"
$env:DB_PASSWORD = "your_mysql_password"
$env:VRMS_ADMIN_PASSWORD = "choose_a_strong_admin_password"
mvn spring-boot:run
```

Replace the JDBC URL, username, and password placeholders with your local settings. Never commit real values or share them publicly. The admin login username is `admin`; its password is supplied through `VRMS_ADMIN_PASSWORD`. Customers can register through the application.

To build a runnable JAR instead:

```powershell
mvn clean package
java -jar target\vehicle-rental-system-1.0.0.jar
```

Once the application has started, open [http://localhost:8080](http://localhost:8080) in a browser.

## Project layout

- `src/main/java/` — Spring Boot application, API controllers, database access, models, and utilities
- `src/main/resources/Static/` — HTML pages, stylesheets, scripts, and images
- `src/main/resources/db/migration/` — database migration scripts
- `database/schema.sql` — clean baseline schema for a new local database
- `diagrams/` — database and process diagrams

## Security and sample data

Database credentials and the admin password must be configured outside the source code. Local `.env` files, build output, coursework documents, and the legacy database export are excluded from Git. The legacy export contained personal-looking customer information and a password hash; do not publish or use it as sample data.

## License

This project is available under the educational, non-commercial terms in [LICENSE](LICENSE). Commercial use requires prior written permission from the copyright holder. Third-party assets, if any, remain subject to their respective owners' rights.

This custom license is not an OSI-approved open-source license.
