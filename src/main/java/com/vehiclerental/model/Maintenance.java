package com.vehiclerental.model;

public class Maintenance {

    private int maintenanceId;

    private int vehicleId;

    private String vehicleName;

    private String registrationNumber;

    private String maintenanceDate;

    private String description;

    private double cost;


    // =====================================================
    // DEFAULT CONSTRUCTOR
    // =====================================================

    public Maintenance() {
    }


    // =====================================================
    // FULL CONSTRUCTOR
    // =====================================================

    public Maintenance(
            int maintenanceId,
            int vehicleId,
            String vehicleName,
            String registrationNumber,
            String maintenanceDate,
            String description,
            double cost
    ) {

        this.maintenanceId =
                maintenanceId;

        this.vehicleId =
                vehicleId;

        this.vehicleName =
                vehicleName;

        this.registrationNumber =
                registrationNumber;

        this.maintenanceDate =
                maintenanceDate;

        this.description =
                description;

        this.cost =
                cost;

    }


    // =====================================================
    // GETTERS
    // =====================================================

    public int getMaintenanceId() {

        return maintenanceId;

    }


    public int getVehicleId() {

        return vehicleId;

    }


    public String getVehicleName() {

        return vehicleName;

    }


    public String getRegistrationNumber() {

        return registrationNumber;

    }


    public String getMaintenanceDate() {

        return maintenanceDate;

    }


    public String getDescription() {

        return description;

    }


    public double getCost() {

        return cost;

    }


    // =====================================================
    // SETTERS
    // =====================================================

    public void setMaintenanceId(
            int maintenanceId
    ) {

        this.maintenanceId =
                maintenanceId;

    }


    public void setVehicleId(
            int vehicleId
    ) {

        this.vehicleId =
                vehicleId;

    }


    public void setVehicleName(
            String vehicleName
    ) {

        this.vehicleName =
                vehicleName;

    }


    public void setRegistrationNumber(
            String registrationNumber
    ) {

        this.registrationNumber =
                registrationNumber;

    }


    public void setMaintenanceDate(
            String maintenanceDate
    ) {

        this.maintenanceDate =
                maintenanceDate;

    }


    public void setDescription(
            String description
    ) {

        this.description =
                description;

    }


    public void setCost(
            double cost
    ) {

        this.cost =
                cost;

    }

}