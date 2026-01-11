// routes/apiRoutes.js
const express = require('express');
const router = express.Router();
const apiKeyMiddleware = require('../middlewares/apiKeyMiddleware');
const transportController = require('../controllers/transportController'); // Menggunakan Transport Controller

// SEMUA RUTE DI BAWAH INI DILINDUNGI OLEH apiKeyMiddleware
router.use(apiKeyMiddleware); 

// Rute untuk mendapatkan semua jadwal yang tersedia
// GET /api/v1/schedules
router.get('/v1/schedules', transportController.getAvailableSchedules); 

module.exports = router;