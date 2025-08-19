const express = require('express');
const router = express.Router();
const Reservation = require('../models/Reservation');

router.post('/', async (req, res) => {
    try {
        const reservation = new Reservation(req.body);
        await reservation.save();
        
        // Change the redirectUrl to the correct path
        res.json({
            success: true,
            redirectUrl: '/payment'  // or '/payment' depending on your route setup
        });
    } catch (error) {
        res.status(400).json({ 
            success: false, 
            error: error.message 
        });
    }
});

module.exports = router;