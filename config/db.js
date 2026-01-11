// config/db.js
// Ganti require('mysql') menjadi require('mysql2')
const mysql = require('mysql2'); 

const db = mysql.createPool({
    connectionLimit: 10,
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306, // Menggunakan port dari .env (3308)
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'yogamysql',
    database: process.env.DB_NAME || 'ticketing_api' // Nama DB baru
});

db.getConnection((err, connection) => {
    if (err) {
        console.error('Error connecting to database. Please check your MySQL server status and credentials:', err.message);
        // Penting: Tidak boleh melanjutkan jika koneksi gagal
        process.exit(1); 
        return;
    }
    console.log('Successfully connected to database as id ' + connection.threadId);
    connection.release();
});

module.exports = db;