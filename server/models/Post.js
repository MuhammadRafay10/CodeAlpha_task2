const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
    // Kis user ne post ki hai, uski ID
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    content: {
        type: String,
        required: true
    },
    image: {
        type: String // Optional: Agar user koi picture ka link share karna chahe
    },
    // Jin users ne post ko like kiya unki IDs ka array
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    // Comments ka array jo har comment ka user, naam aur text save karega
    comments: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        name: {
            type: String,
            required: true
        },
        text: {
            type: String,
            required: true
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }]
}, { timestamps: true });

module.exports = mongoose.model('Post', postSchema);