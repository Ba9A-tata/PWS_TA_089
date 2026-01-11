// middlewares/adminMiddleware.js
const db = require('../config/db');

const adminMiddleware = (req, res, next) => {
    // Kita asumsikan ID Admin dikirim setelah login
    const adminId = req.headers['x-admin-id']; 
    
    if (!adminId) {
        return res.status(401).json({ status: "error", message: "Unauthorized: Admin ID tidak ditemukan." });
    }

    db.query("SELECT role FROM users WHERE id = ?", [adminId], (err, results) => {
        if (err) return res.status(500).json({ status: "error", message: "Database error" });

        if (results.length === 0 || results[0].role !== 'admin') {
            return res.status(403).json({ status: "error", message: "Forbidden: Akses hanya untuk administrator." });
        }

        next();
    });
};

module.exports = adminMiddleware;