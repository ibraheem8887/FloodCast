require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');

const app = express();

// ------------------------------------
// Middleware
// ------------------------------------
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// ------------------------------------
// Database Connection
// ------------------------------------
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/floodcast';
connectDB(MONGO_URI);


// ------------------------------------
// API ROUTES
// ------------------------------------

// Admin login
app.use('/api/admin', require('./routes/adminRoutes'));

// Users (register + login + admin user management)
app.use('/api/users', require('./routes/userRoutes'));

// Reports
app.use('/api/reports', require('./routes/reportRoutes'));

// Safezones


// Tooltips


// Logs
app.use('/api/logs', require('./routes/logRoutes'));

// System Performance Metrics
app.use('/api/system', require('./routes/systemRoutes'));

// Predictions (Proxy to Python Flask API)
app.use('/api/prediction', require('./routes/predictionRoutes'));
// Historical Flood Data
app.use('/api/flood', require('./routes/floodRoutes'));



// ------------------------------------
// SERVER START
// ------------------------------------
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`🔥 Server running on port ${PORT}`));
