// Estimated sustainability factors.
// These are project assumptions, not measured values.
const CO2_SAVED_PER_KM = 120;
const CALORIES_BURNED_PER_KM = 30;

function calculateSustainability(distanceKm) {
    const distance = Number(distanceKm);

    if (!Number.isFinite(distance) || distance < 0) {
        throw new Error('Distance must be a valid non-negative number');
    }

    return {
        co2SavedG: Number((distance * CO2_SAVED_PER_KM).toFixed(2)),
        caloriesBurned: Number((distance * CALORIES_BURNED_PER_KM).toFixed(2))
    };
}

module.exports = { calculateSustainability };