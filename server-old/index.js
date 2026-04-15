require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./db');

const app = express();

// Connect to Database
connectDB();

// Init Middlewares
app.use(cors());
app.use(express.json());

// --- Define API Routes ---
// This section correctly tells the server which file to use for each URL.

// For student login (Google)
app.use('/api/auth', require('./routes/auth'));

// For vendor login/registration (Email/Password)
app.use('/api/vendor-auth', require('./routes/vendorAuth'));

// For fetching vendor menus
app.use('/api/vendors', require('./routes/vendors'));

// For placing and viewing orders
app.use('/api/orders', require('./routes/orders'));


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🔥 Server is running on http://localhost:${PORT}`));