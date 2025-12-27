const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middlewares
app.use(express.json());
app.use(cors());

// Database Connection
mongoose.connect(process.env.DB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error(err));

// Routes Import
const authRoute = require('./routes/authRoutes'); // تم تفعيل مسار الـ Auth
const courseRoute = require('./routes/courseRoutes');

// Route Middlewares
app.use('/api/auth', authRoute); // Endpoint: /api/auth/login, /api/auth/register
app.use('/api/courses', courseRoute);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));