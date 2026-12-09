package com.vehiclerental.model;

public class VehicleType {

    private int vehicleTypeId;

    private String typeName;


    // =====================================================
    // DEFAULT CONSTRUCTOR
    // =====================================================

    public VehicleType() {
    }


    // =====================================================
    // CONSTRUCTOR
    // =====================================================

    public VehicleType(
            int vehicleTypeId,
            String typeName
    ) {

        this.vehicleTypeId =
                vehicleTypeId;

        this.typeName =
                typeName;

    }


    // =====================================================
    // GETTERS
    // =====================================================

    public int getVehicleTypeId() {

        return vehicleTypeId;

    }


    public String getTypeName() {

        return typeName;

    }


    // =====================================================
    // SETTERS
    // =====================================================

    public void setVehicleTypeId(
            int vehicleTypeId
    ) {

        this.vehicleTypeId =
                vehicleTypeId;

    }


    public void setTypeName(
            String typeName
    ) {

        this.typeName =
                typeName;

    }

}