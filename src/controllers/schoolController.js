const { pool } = require("../config/database");
const { validationResult } = require("express-validator");

/**
 * Haversine formula — calculates great-circle distance (km)
 * between two lat/lng coordinates.
 */
const haversineDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth radius in km
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// ─── POST /addSchool ────────────────────────────────────────────────────────

const addSchool = async (req, res) => {
  // 1. Validate inputs
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }

  const { name, address, latitude, longitude } = req.body;

  try {
    const [result] = await pool.execute(
      "INSERT INTO schools (name, address, latitude, longitude) VALUES (?, ?, ?, ?)",
      [name.trim(), address.trim(), parseFloat(latitude), parseFloat(longitude)]
    );

    return res.status(201).json({
      success: true,
      message: "School added successfully",
      data: {
        id: result.insertId,
        name: name.trim(),
        address: address.trim(),
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
      },
    });
  } catch (err) {
    console.error("addSchool error:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error while adding school",
    });
  }
};

// ─── GET /listSchools ───────────────────────────────────────────────────────

const listSchools = async (req, res) => {
  // 1. Validate query params
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }

  const userLat = parseFloat(req.query.latitude);
  const userLon = parseFloat(req.query.longitude);

  try {
    const [rows] = await pool.execute(
      "SELECT id, name, address, latitude, longitude FROM schools"
    );

    if (rows.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No schools found",
        userLocation: { latitude: userLat, longitude: userLon },
        count: 0,
        data: [],
      });
    }

    // 2. Compute distance for each school then sort ascending
    const schoolsWithDistance = rows
      .map((school) => ({
        ...school,
        distance_km: parseFloat(
          haversineDistance(
            userLat,
            userLon,
            school.latitude,
            school.longitude
          ).toFixed(2)
        ),
      }))
      .sort((a, b) => a.distance_km - b.distance_km);

    return res.status(200).json({
      success: true,
      message: "Schools retrieved and sorted by proximity",
      userLocation: { latitude: userLat, longitude: userLon },
      count: schoolsWithDistance.length,
      data: schoolsWithDistance,
    });
  } catch (err) {
    console.error("listSchools error:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error while fetching schools",
    });
  }
};

module.exports = { addSchool, listSchools };
