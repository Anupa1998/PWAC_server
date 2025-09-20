const express = require("express");
const mongoose = require('mongoose');
const cors = require("cors");
require('dotenv').config();
const path = require('path');

const PORT = process.env.PORT || 3000;

const app = express();

// ✅ CORS configuration
app.use(cors({
    origin: 'http://localhost:5173', // frontend URL
    credentials: true,
    methods: ['GET', 'POST', 'DELETE', 'PUT', 'PATCH', 'OPTIONS'], // include PATCH & OPTIONS
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.use('/uploads/news', express.static(path.join(__dirname, 'uploads/news')));
app.use('/uploads/workshop', express.static(path.join(__dirname, 'uploads/workshop')));
app.use('/uploads/staff', express.static(path.join(__dirname, 'uploads/staff')));

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB connected'))
    .catch((err) => console.error(err));

const userRoutes = require('./router/UserRoutes');
const faqRoutes = require('./router/FaqRoutes');
const newsEventRoutes = require("./router/newsEventRoutes");
const workshopRoutes = require("./router/WorkshopRouter");
const resourceRoutes = require("./router/ResourcesRoutes");
const staffRoutes = require("./router/StaffRoutes");
const appointmentRoutes = require('./router/AppointmentRoutes');
const disabledDateRoutes = require('./router/DisabledDatesRoutes');

app.use('/user', userRoutes);
app.use('/faq', faqRoutes);
app.use('/news-event', newsEventRoutes);
app.use('/workshop', workshopRoutes);
app.use('/staff', staffRoutes);
app.use('/resource', resourceRoutes);
app.use('/appointments', appointmentRoutes);
app.use('/disabledDate', disabledDateRoutes);


app.listen(PORT, () => console.log(`Server running on port ${PORT}`));