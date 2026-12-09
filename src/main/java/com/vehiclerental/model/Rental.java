package com.vehiclerental.model;

public class Rental {

    private int rentalId;

    private int customerId;

    private int vehicleId;

    private String customerName;

    private String vehicleName;

    private String vehicleBrand;

    private String vehicleModel;

    private String registrationNumber;

    private String imagePath;

    private String rentalDate;

    private String returnDate;

    private String actualReturnDate;

    private double dailyRate;

    private double totalAmount;

    private String status;


    // =====================================================
    // DEFAULT CONSTRUCTOR
    // =====================================================

    public Rental() {
    }


    // =====================================================
    // CURRENT DASHBOARD CONSTRUCTOR
    // Kept so the existing dashboard logic remains compatible.
    // =====================================================

    public Rental(
            int rentalId,
            String customerName,
            String vehicleName,
            String rentalDate,
            String returnDate,
            String status
    ) {

        this.rentalId =
                rentalId;

        this.customerName =
                customerName;

        this.vehicleName =
                vehicleName;

        this.rentalDate =
                rentalDate;

        this.returnDate =
                returnDate;

        this.status =
                status;

    }


    // =====================================================
    // FULL CONSTRUCTOR
    // =====================================================

    public Rental(
            int rentalId,
            int customerId,
            int vehicleId,
            String customerName,
            String vehicleName,
            String rentalDate,
            String returnDate,
            String actualReturnDate,
            double dailyRate,
            double totalAmount,
            String status
    ) {

        this.rentalId =
                rentalId;

        this.customerId =
                customerId;

        this.vehicleId =
                vehicleId;

        this.customerName =
                customerName;

        this.vehicleName =
                vehicleName;

        this.rentalDate =
                rentalDate;

        this.returnDate =
                returnDate;

        this.actualReturnDate =
                actualReturnDate;

        this.dailyRate =
                dailyRate;

        this.totalAmount =
                totalAmount;

        this.status =
                status;

    }


    // =====================================================
    // GETTERS
    // =====================================================

    public int getRentalId() {

        return rentalId;

    }


    public int getCustomerId() {

        return customerId;

    }


    public int getVehicleId() {

        return vehicleId;

    }


    public String getCustomerName() {

        return customerName;

    }


    public String getVehicleName() {

        return vehicleName;

    }

    public String getVehicleBrand() {

        return vehicleBrand;

    }

    public String getVehicleModel() {

        return vehicleModel;

    }

    public String getRegistrationNumber() {

        return registrationNumber;

    }

    public String getImagePath() {

        return imagePath;

    }


    public String getRentalDate() {

        return rentalDate;

    }


    public String getReturnDate() {

        return returnDate;

    }


    public String getActualReturnDate() {

        return actualReturnDate;

    }


    public double getDailyRate() {

        return dailyRate;

    }


    public double getTotalAmount() {

        return totalAmount;

    }


    public String getStatus() {

        return status;

    }


    // =====================================================
    // SETTERS
    // =====================================================

    public void setRentalId(
            int rentalId
    ) {

        this.rentalId =
                rentalId;

    }


    public void setCustomerId(
            int customerId
    ) {

        this.customerId =
                customerId;

    }


    public void setVehicleId(
            int vehicleId
    ) {

        this.vehicleId =
                vehicleId;

    }


    public void setCustomerName(
            String customerName
    ) {

        this.customerName =
                customerName;

    }


    public void setVehicleName(
            String vehicleName
    ) {

        this.vehicleName =
                vehicleName;

    }

    public void setVehicleBrand(String vehicleBrand) {

        this.vehicleBrand = vehicleBrand;

    }

    public void setVehicleModel(String vehicleModel) {

        this.vehicleModel = vehicleModel;

    }

    public void setRegistrationNumber(String registrationNumber) {

        this.registrationNumber = registrationNumber;

    }

    public void setImagePath(String imagePath) {

        this.imagePath = imagePath;

    }


    public void setRentalDate(
            String rentalDate
    ) {

        this.rentalDate =
                rentalDate;

    }


    public void setReturnDate(
            String returnDate
    ) {

        this.returnDate =
                returnDate;

    }


    public void setActualReturnDate(
            String actualReturnDate
    ) {

        this.actualReturnDate =
                actualReturnDate;

    }


    public void setDailyRate(
            double dailyRate
    ) {

        this.dailyRate =
                dailyRate;

    }


    public void setTotalAmount(
            double totalAmount
    ) {

        this.totalAmount =
                totalAmount;

    }


    public void setStatus(
            String status
    ) {

        this.status =
                status;

    }

}