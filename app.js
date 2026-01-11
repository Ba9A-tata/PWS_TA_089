// app.js
const express = require('express');
const cors = require('cors');
require('dotenv').config(); 

// SET TIMEZONE JAKARTA (Solusi agar tanggal tidak bergeser)
process.env.TZ = 'Asia/Jakarta';

const app = express();
const PORT = process.env.PORT || 3000;

// MIDDLEWARE GLOBAL
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use(express.static('public')); 

// IMPOR RUTE
const authRoutes = require('./routes/authRoutes');
const apiRoutes = require('./routes/apiRoutes');
const adminRoutes = require('./routes/adminRoutes'); 

// PENGGUNAAN RUTE
app.use('/auth', authRoutes);
app.use('/api', apiRoutes);
app.use('/admin', adminRoutes); 

// HANDLE ROOT PATH (Redirect ke Login)
app.get('/', (req, res) => {
    res.redirect('/login.html'); 
});

// ERROR HANDLER 
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send({
        status: "error",
        message: "Internal server error occurred.",
        detail: err.message
    });
});

// START SERVER
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`Current Server Time: ${new Date().toLocaleString()}`);
});