// controllers/transportController.js
const db = require("../config/db");

// READ (Publik - Dapat diakses dengan API Key)
const getAvailableSchedules = (req, res) => {
    // 1. Tipe yang terikat pada Key API (dari apiKeyMiddleware)
    const keyTransportType = req.user.transportType; 
    
    // 2. Tipe Layanan yang diharapkan oleh Frontend (diambil dari Query Parameter 'service_type')
    const serviceTypeExpected = req.query.service_type; 
    
    // ----------------------------------------------------
    // --- VALIDASI KEAMANAN KRITIS: OTORISASI TIPE KEY ---
    // ----------------------------------------------------
    if (!serviceTypeExpected || keyTransportType !== serviceTypeExpected) {
        // Jika Key (misal 'kereta') tidak cocok dengan layanan yang diminta (misal 'bus'), TOLAK
        return res.status(403).json({ 
            status: "error", 
            message: `Akses Ditolak (403): API Key tipe ${keyTransportType.toUpperCase()} tidak valid untuk mengakses layanan ${serviceTypeExpected ? serviceTypeExpected.toUpperCase() : 'lain'}. Harap gunakan Key yang sesuai.` 
        });
    }
    // ----------------------------------------------------
    
    // 3. Ambil filter opsional dari Query String (Search Bar)
    const filterOrigin = req.query.origin ? req.query.origin.trim() : null;
    const filterDestination = req.query.destination ? req.query.destination.trim() : null;
    
    let sql = "SELECT transport_type, origin, destination, departure_time, departure_date, price, available_seats FROM schedules WHERE available_seats > 0 AND departure_date >= CURDATE()";
    let params = [];

    // --- Filter Wajib dari API Key/Service Type (Nilai sudah pasti sama) ---
    sql += " AND transport_type = ?";
    params.push(keyTransportType); 
    
    // --- Filter Opsional dari Search Bar ---
    if (filterOrigin) {
        sql += " AND origin LIKE ?";
        params.push('%' + filterOrigin + '%');
    }
    if (filterDestination) {
        sql += " AND destination LIKE ?";
        params.push('%' + filterDestination + '%');
    }

    sql += " ORDER BY departure_date ASC, departure_time ASC";

    db.query(sql, params, (err, results) => {
        if (err) {
            console.error("DB Error retrieving filtered public schedules:", err);
            return res.status(500).json({ status: "error", message: "Gagal mengambil data jadwal transportasi publik." });
        }
        res.json({ status: "success", count: results.length, data: results, filtered_by: keyTransportType });
    });
};

module.exports = {
    getAvailableSchedules
};