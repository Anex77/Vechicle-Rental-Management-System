/* =========================================================
   VRMS VEHICLE PRESENTATION HELPERS
   Uses values returned by /api/vehicles.
========================================================= */

"use strict";

const VEHICLE_PRESENTATION = Object.freeze({});

/**
 * Accepts either a vehicle object from the API or a legacy ID.
 */
function getVehiclePresentation(vehicleOrId) {
    if (
        vehicleOrId !== null &&
        typeof vehicleOrId === "object"
    ) {
        return vehicleOrId;
    }

    return VEHICLE_PRESENTATION[String(vehicleOrId)] || {};
}

function getVehicleImage(vehicleOrId) {
    const vehicle = getVehiclePresentation(vehicleOrId);

    const imagePath = vehicle.imagePath || vehicle.image || "";
    return typeof imagePath === "string"
        ? imagePath.replace(/ /g, "%20")
        : "";
}

function getVehicleType(vehicleOrId) {
    const vehicle = getVehiclePresentation(vehicleOrId);

    return (
        vehicle.vehicleTypeName ||
        vehicle.vehicleType ||
        "Vehicle"
    );
}

function getVehicleSeats(vehicleOrId) {
    const vehicle = getVehiclePresentation(vehicleOrId);

    if (
        vehicle.seats !== null &&
        vehicle.seats !== undefined &&
        vehicle.seats !== ""
    ) {
        return vehicle.seats;
    }

    return "—";
}

function getVehicleFuel(vehicleOrId) {
    const vehicle = getVehiclePresentation(vehicleOrId);

    return vehicle.fuelType || "—";
}

function getVehicleTransmission(vehicleOrId) {
    const vehicle = getVehiclePresentation(vehicleOrId);

    return vehicle.transmission || "—";
}

function getVehicleAirConditioning(vehicleOrId) {
    const vehicle = getVehiclePresentation(vehicleOrId);

    if (typeof vehicle.airConditioning === "boolean") {
        return vehicle.airConditioning ? "Yes" : "No";
    }

    if (vehicle.airConditioning !== null &&
        vehicle.airConditioning !== undefined &&
        vehicle.airConditioning !== "") {
        return vehicle.airConditioning;
    }

    return "—";
}

function getVehicleLuggage(vehicleOrId) {
    const vehicle = getVehiclePresentation(vehicleOrId);

    return vehicle.luggageCapacity || "—";
}