// middlewares/apiKeyMiddleware.js
const db = require('../config/db');

const apiKeyMiddleware = (req, res, next) => {
    const apiKey = req.header('x-api-key');

    if (!apiKey) {
        return res.status(401).json({ status: "error", message: "Akses Ditolak: API Key tidak tersedia." });
    }

    // Mengambil user_id DAN transport_type
    db.query("SELECT user_id, transport_type FROM api_keys WHERE api_key = ?", [apiKey], (err, results) => {
        if (err) {
             console.error("DB Error in API Key Middleware:", err);
             return res.status(500).json({ status: "error", message: "Database error" });
        }

        if (results.length === 0) {
            return res.status(403).json({ status: "error", message: "Akses Ditolak: API Key tidak valid." });
        }

        // Menyimpan user_id dan TIPE TRANSPORTASI yang terkait dengan key ke request
        req.user = { 
            id: results[0].user_id,
            transportType: results[0].transport_type 
        };
        next();
    });
};

module.exports = apiKeyMiddleware;