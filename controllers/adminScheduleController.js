const db = require("../config/db");

const validTransportTypes = ["bus", "kereta", "pesawat", "kapal"];

function validateSchedule(body) {
    const { transport_type, origin, destination, departure_time, departure_date, price, capacity, available_seats } = body;
    if (!transport_type || !origin || !destination || !departure_time || !departure_date || price === undefined || capacity === undefined || available_seats === undefined) {
        return "Semua field harus diisi.";
    }
    if (!validTransportTypes.includes(transport_type.toLowerCase())) {
        return `Tipe transportasi tidak valid.`;
    }
    return null;
}

const createSchedule = (req, res) => {
    const error = validateSchedule(req.body);
    if (error) return res.status(400).json({ status: "error", message: error });
    const { transport_type, origin, destination, departure_time, departure_date, price, capacity, available_seats } = req.body;

    db.query(
        `INSERT INTO schedules (transport_type, origin, destination, departure_time, departure_date, price, capacity, available_seats)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [transport_type.toLowerCase(), origin, destination, departure_time, departure_date, price, capacity, available_seats],
        (err, result) => {
            if (err) return res.status(500).json({ status: "error", message: "Gagal menyimpan ke database." });
            res.status(201).json({ status: "success", message: "BERHASIL MENAMBAHKAN DATA" });
        }
    );
};

const updateSchedule = (req, res) => {
    const { id } = req.params;
    const error = validateSchedule(req.body);
    if (error) return res.status(400).json({ status: "error", message: error });
    const { transport_type, origin, destination, departure_time, departure_date, price, capacity, available_seats } = req.body;

    db.query(
        `UPDATE schedules SET transport_type=?, origin=?, destination=?, departure_time=?, departure_date=?, price=?, capacity=?, available_seats=? WHERE id=?`,
        [transport_type.toLowerCase(), origin, destination, departure_time, departure_date, price, capacity, available_seats, id],
        (err, result) => {
            if (err) return res.status(500).json({ status: "error", message: "Gagal memperbarui data." });
            if (result.affectedRows === 0) return res.status(404).json({ status: "error", message: "Data tidak ditemukan." });
            res.json({ status: "success", message: "BERHASIL UPDATE DATA" });
        }
    );
};

const deleteSchedule = (req, res) => {
    const { id } = req.params;
    db.query("DELETE FROM schedules WHERE id = ?", [id], (err, result) => {
        if (err) return res.status(500).json({ status: "error", message: "Database menolak penghapusan." });
        if (result.affectedRows === 0) return res.status(404).json({ status: "error", message: "Data tidak ditemukan." });
        res.json({ status: "success", message: "BERHASIL MENGHAPUS DATA" });
    });
};

const getAllSchedules = (req, res) => {
    const { type, date } = req.query;
    if (!type && !date) return res.json({ status: "success", data: [] });

    let sql = "SELECT * FROM schedules";
    const conditions = [];
    const params = [];
    
    if (type && type !== "all" && type !== "") {
        conditions.push("transport_type = ?");
        params.push(type.toLowerCase());
    }
    if (date && date !== "") {
        // Menggunakan DATE() agar MySQL membandingkan tanggal murni tanpa jam
        conditions.push("DATE(departure_date) = ?");
        params.push(date);
    }
    
    if (conditions.length > 0) sql += " WHERE " + conditions.join(" AND ");
    
    // Urutan Lama ke Baru
    sql += " ORDER BY id ASC";

    db.query(sql, params, (err, results) => {
        if (err) return res.status(500).json({ status: "error", message: "Gagal ambil data." });
        res.json({ status: "success", data: results });
    });
};

module.exports = { createSchedule, getAllSchedules, updateSchedule, deleteSchedule };