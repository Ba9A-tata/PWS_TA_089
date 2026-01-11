// controllers/authController.js
const db = require("../config/db");
const bcrypt = require("bcrypt");
const crypto = require("crypto"); 

// Helper function to generate a secure API key (64 characters hex string)
const generateSecureKey = () => crypto.randomBytes(32).toString("hex");

// ========================
// 1. REGISTER (Membuat User Baru)
// ========================
const register = async (req, res) => {
    const { email, password } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({ status: "error", message: "Email and password are required" });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        
        db.query("INSERT INTO users (email, password) VALUES (?, ?)", [email, hashedPassword], (err) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(400).json({ status: "error", message: "Email already used" });
                }
                console.error("DB Error on registration:", err);
                return res.status(500).json({ status: "error", message: "Database error" });
            }
            res.status(201).json({ status: "success", message: "Register successful. You can now login." });
        });
    } catch (e) {
        console.error("Bcrypt/Server Error:", e);
        res.status(500).json({ status: "error", message: "Internal server error" });
    }
};

// ========================
// 2. LOGIN (Otentikasi User)
// ========================
const login = (req, res) => {
    const { email, password } = req.body;
    
    db.query("SELECT id, password, role FROM users WHERE email = ?", [email], async (err, results) => {
        if (err) {
            console.error("DB Error on login check:", err);
            return res.status(500).json({ status: "error", message: "Database error" });
        }
        if (results.length === 0) {
            return res.status(401).json({ status: "error", message: "Invalid email or password" });
        }

        const user = results[0];
        const match = await bcrypt.compare(password, user.password);
        
        if (!match) {
            return res.status(401).json({ status: "error", message: "Invalid email or password" });
        }
        
        res.json({
            status: "success",
            message: "Login successful",
            user_id: user.id, // ID user ini penting untuk generate API Key
            role: user.role,
        });
    });
};

// ======================================
// 3. GET API KEY (Generate Baru atau Retrieve Lama - SPESIFIK TIPE)
// ======================================
const getApiKey = (req, res) => {
    const userId = req.body.user_id || req.headers['x-user-id'];
    const { transport_type } = req.body; // <--- BARU: Menerima tipe transportasi

    if (!userId || !transport_type) {
        return res.status(400).json({ status: "error", message: "User ID dan Tipe Transportasi wajib diisi." });
    }

    // --- REVISI: TAMBAHKAN 'kapal' KE DAFTAR TIPE YANG VALID ---
    const validTypes = ['bus', 'kereta', 'pesawat', 'kapal']; // <--- REVISI DI SINI
    // -------------------------------------------------------------
    
    if (!validTypes.includes(transport_type)) {
        return res.status(400).json({ status: "error", message: "Tipe transportasi tidak valid." });
    }

    // 1. Cek apakah key untuk TIPE ini sudah ada
    db.query("SELECT api_key FROM api_keys WHERE user_id = ? AND transport_type = ?", [userId, transport_type], (err, results) => {
        if (err) return res.status(500).json({ status: "error", message: "Database error" });

        if (results.length > 0) {
            // Key untuk tipe ini sudah ada, kembalikan key lama
            return res.json({ status: "success", api_key: results[0].api_key, message: `Existing API Key for ${transport_type.toUpperCase()} retrieved` });
        }

        // 2. Key belum ada, generate dan insert key baru
        const apiKey = generateSecureKey();
        
        // INSERT dengan menyertakan transport_type
        db.query("INSERT INTO api_keys (user_id, api_key, transport_type) VALUES (?, ?, ?)", [userId, apiKey, transport_type], (err) => {
            if (err) {
                console.error("DB Error inserting new API Key:", err);
                return res.status(500).json({ status: "error", message: "Failed to generate API key" });
            }
            res.json({ status: "success", api_key: apiKey, message: `New API Key for ${transport_type.toUpperCase()} generated successfully` });
        });
    });
};

// ========================
// EKSPOR SEMUA FUNGSI
// ========================
module.exports = { 
    register, 
    login, 
    getApiKey 
};