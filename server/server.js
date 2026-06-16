const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables (.env file ko read karne ke liye)
dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json()); // Taake server incoming JSON data ko samajh sake
// ... baqi code upar wahi rahega ...

// Middlewares
app.use(cors());
app.use(express.json());

// --- Yahan Auth Routes Link Karein ---
app.use('/api/auth', require('./routes/authRoutes'));

// Test Route
app.get('/', (req, res) => {
    res.send('Social Media API is working perfectly!');
});

// ... baqi code upar wahi rahega ...

// --- Routes Link Karein ---
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/posts', require('./routes/postRoutes')); // <-- Yeh wali line add karein

// Test Route
app.get('/', (req, res) => {
    res.send('Social Media API is working perfectly!');
});

// ... baqi code niche wahi rahega ...
// ... baqi port code niche wahi rahega ...

// Connect to MongoDB Atlas
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB Connected Successfully...'))
    .catch((err) => {
        console.error('Database Connection Error:', err.message);
        process.exit(1);
    });

// Test Route (Sirf check karne ke liye ke server chal raha hai)
app.get('/', (req, res) => {
    res.send('Social Media API is working perfectly!');
});

// Port configuration
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running smoothly on port ${PORT}`);
});