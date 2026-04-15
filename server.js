const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// 1. MongoDB Connection (Updated for Mongoose 6/7/8 compatibility)
mongoose.connect('mongodb://127.0.0.1:27017/citycare')
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch(err => console.error("❌ MongoDB Connection Error:", err));

// 2. Appointment Schema & Model
const appointmentSchema = new mongoose.Schema({
    bookingFor: { type: String, default: 'self' }, // 'self' or 'others'
    bookedBy: { type: String, required: true },    // The person filling the form
    patientName: { type: String },                 // The person visiting the doctor
    email: { type: String, required: true },
    message: { type: String },
    createdAt: { type: Date, default: Date.now }
});

const Appointment = mongoose.model('Appointment', appointmentSchema);

// 3. API Routes

// GET: Fetch all appointments for the Admin Panel
app.get('/api/appointments', async (req, res) => {
    try {
        const appointments = await Appointment.find().sort({ createdAt: -1 });
        res.json(appointments);
    } catch (err) {
        res.status(500).json({ message: "Error fetching appointments" });
    }
});

// POST: Book a new appointment
app.post('/api/book', async (req, res) => {
    try {
        const { bookingFor, bookedBy, patientName, email, message } = req.body;

        // Logic: If booking for self, patientName becomes the bookedBy name
        const finalPatientName = (bookingFor === 'self') ? bookedBy : patientName;

        const newAppointment = new Appointment({
            bookingFor,
            bookedBy,
            patientName: finalPatientName,
            email,
            message
        });

        await newAppointment.save();
        res.status(201).json({ message: "Appointment booked successfully!" });
    } catch (err) {
        console.error(err);
        res.status(400).json({ message: "Error saving appointment" });
    }
});

// DELETE: Remove an appointment (Mark as Done)
app.delete('/api/appointments/:id', async (req, res) => {
    try {
        await Appointment.findByIdAndDelete(req.params.id);
        res.json({ message: "Appointment marked as completed." });
    } catch (err) {
        res.status(500).json({ message: "Error deleting appointment" });
    }
});

// 4. Start Server
app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
    console.log(`📡 Monitoring CityCare Clinic appointments...`);
});