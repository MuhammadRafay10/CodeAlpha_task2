const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true // Ek email se do accounts nahi ban sakte
    },
    password: {
        type: String,
        required: true
    },
    // Jin logo ko is user ne follow kiya hua hai unki IDs ka array
    following: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    // Jin logo ne is user ko follow kiya hua hai unki IDs ka array
    followers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }]
}, { timestamps: true }); // Is se create aur update ka time khud save hoga

module.exports = mongoose.model('User', userSchema);
