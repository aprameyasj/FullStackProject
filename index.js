const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require("path");
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Routes
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public/index.html"));
});

// Static Pages
const pages = [
    "about", "bengaluru", "bookingandtravel", "chennai", "contact",
    "delhi", "gallery", "reservations", "mumbai", "payment", "reviews",
    "travel", "travelcostcalculator",
];
pages.forEach(page => {
    app.get(`/${page}`, (req, res) => {
        res.sendFile(path.join(__dirname, `public/${page}.html`));
    });
});

// MongoDB Schema and Model
const reservationSchema = new mongoose.Schema({
    location: { type: String, required: true },
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
    rooms: { type: Number, required: true },
    name: { type: String, required: true },
    contact: { type: String, required: true },
    email: { type: String, required: true },
    aadhar:{type:String, required:true }
});

const paymentSchema = new mongoose.Schema({
    cardNumber: { type: String, required: true },
    expiryDate: { type: String, required: true },
    cvv: { type: String, required: true },
    totalAmount: { type: Number, required: true },
});

const Reservation = mongoose.model('Reservation', reservationSchema);
const Payment = mongoose.model('Payment', paymentSchema);

// Reserve Data API
app.post('/api/reservations', async (req, res) => {
    try {
        const { location, checkIn, checkOut, rooms, name, contact, email, aadhar } = req.body;

        // Validate the incoming data
        if (!location || !checkIn || !checkOut || !rooms || !name || !contact || !email || !aadhar) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields. Please provide all required information.',
            });
        }

        // Check if the number of reservations has reached the maximum limit
        const totalReservations = await Reservation.countDocuments({ location });
        if (totalReservations >= 50) {
            return res.status(400).json({
                success: false,
                message: 'The hotel is fully booked. No more reservations can be made.',
            });
        }

        // Save the reservation temporarily (for confirmation after payment)
        const reservation = new Reservation({
            location,
            checkIn,
            checkOut,
            rooms,
            name,
            contact,
            email,
            aadhar
        });

        // Return a success message with the reservation data
        return res.status(200).json({
            success: true,
            message: 'Reservation data saved temporarily. Proceed to payment.',
            reservationData: reservation,
        });
    } catch (error) {
        console.error('Error occurred while processing reservation:', error.message);
        return res.status(500).json({
            success: false,
            message: 'An error occurred while processing your request. Please try again later.',
            error: error.message, 
        });
    }
});

// Complete Reservation API
app.post('/api/completeReservation', async (req, res) => {
    try {
        const { reservationData, paymentData } = req.body;

        // Log the received data
        console.log('Received Reservation Data:', reservationData);
        console.log('Received Payment Data:', paymentData);

        // Validate incoming data
        if (!reservationData || !paymentData) {
            return res.status(400).json({ success: false, message: 'Missing reservation or payment data' });
        }

        if (!paymentData.cardNumber || !paymentData.expiryDate || !paymentData.cvv) {
            return res.status(400).json({ success: false, message: 'Invalid payment details' });
        }

        // Save reservation to the database
        const reservation = new Reservation(reservationData);
        await reservation.save();

        // Save payment info in the database
        const payment = new Payment(paymentData);
        await payment.save();

        
        // Send confirmation email
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });

        

        const mailOptions = {
            from: 'heavenlyhaven658@gmail.com',
            to: reservationData.email,
            subject: 'Reservation Confirmation',
            html: `
                <h1>Thank you for your reservation, ${reservationData.name}!</h1>
                <p>Your reservation has been confirmed with the following details:</p>
                <p><strong>Location:</strong> ${reservationData.location}</p>
                <p><strong>Check-in:</strong> ${reservationData.checkIn}</p>
                <p><strong>Check-out:</strong> ${reservationData.checkOut}</p>
                <p><strong>Rooms:</strong> ${reservationData.rooms}</p>
                <p>We look forward to hosting you!</p>
            `,
        };

        await transporter.sendMail(mailOptions);

        res.status(200).json({ success: true, message: 'Reservation completed successfully, and confirmation email sent!' });
    } catch (error) {
        console.error('Error completing reservation:', error);
        res.status(500).json({ success: false, message: 'Failed to complete the reservation', error: error.message });
    }
});

// MongoDB Connection
mongoose
    .connect(process.env.MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    })
    .then(() => {
        console.log('Connected to MongoDB');
    })
    .catch((err) => {
        console.error('Error connecting to MongoDB:', err.message);
    });

// Start the server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
