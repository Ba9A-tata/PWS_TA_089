const express = require('express');
const router = express.Router();
const adminMiddleware = require('../middlewares/adminMiddleware');
const adminController = require('../controllers/adminScheduleController');

// READ - Bebas (Biar data muncul di tabel saat halaman dibuka)
router.get('/schedules', adminController.getAllSchedules);

// CREATE & UPDATE - Bebas (Sesuai request lu)
router.post('/schedules', adminController.createSchedule);
router.put('/schedules/:id', adminController.updateSchedule);

// DELETE - Proteksi (Hanya Admin yang punya session/token valid)
router.delete(
    '/schedules/:id',
    adminMiddleware,
    adminController.deleteSchedule
);

module.exports = router;