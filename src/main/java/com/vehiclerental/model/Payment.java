package com.vehiclerental.model;

public class Payment {

    private int paymentId;

    private int rentalId;

    private String customerName;

    private String vehicleName;

    private double rentalTotal;

    private String paymentDate;

    private double amount;

    private String paymentMethod;

    private String paymentStatus;


    // =====================================================
    // DEFAULT CONSTRUCTOR
    // =====================================================

    public Payment() {
    }


    // =====================================================
    // FULL CONSTRUCTOR
    // =====================================================

    public Payment(
            int paymentId,
            int rentalId,
            String customerName,
            String vehicleName,
            double rentalTotal,
            String paymentDate,
            double amount,
            String paymentMethod,
            String paymentStatus
    ) {

        this.paymentId =
                paymentId;

        this.rentalId =
                rentalId;

        this.customerName =
                customerName;

        this.vehicleName =
                vehicleName;

        this.rentalTotal =
                rentalTotal;

        this.paymentDate =
                paymentDate;

        this.amount =
                amount;

        this.paymentMethod =
                paymentMethod;

        this.paymentStatus =
                paymentStatus;

    }


    // =====================================================
    // GETTERS
    // =====================================================

    public int getPaymentId() {

        return paymentId;

    }


    public int getRentalId() {

        return rentalId;

    }


    public String getCustomerName() {

        return customerName;

    }


    public String getVehicleName() {

        return vehicleName;

    }


    public double getRentalTotal() {

        return rentalTotal;

    }


    public String getPaymentDate() {

        return paymentDate;

    }


    public double getAmount() {

        return amount;

    }


    public String getPaymentMethod() {

        return paymentMethod;

    }


    public String getPaymentStatus() {

        return paymentStatus;

    }


    // =====================================================
    // SETTERS
    // =====================================================

    public void setPaymentId(
            int paymentId
    ) {

        this.paymentId =
                paymentId;

    }


    public void setRentalId(
            int rentalId
    ) {

        this.rentalId =
                rentalId;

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


    public void setRentalTotal(
            double rentalTotal
    ) {

        this.rentalTotal =
                rentalTotal;

    }


    public void setPaymentDate(
            String paymentDate
    ) {

        this.paymentDate =
                paymentDate;

    }


    public void setAmount(
            double amount
    ) {

        this.amount =
                amount;

    }


    public void setPaymentMethod(
            String paymentMethod
    ) {

        this.paymentMethod =
                paymentMethod;

    }


    public void setPaymentStatus(
            String paymentStatus
    ) {

        this.paymentStatus =
                paymentStatus;

    }

}