const mongoose = require('mongoose');

const foodRecommendationSchema = new mongoose.Schema({
    studentName: {
        type: String,
        required: true,
        trim: true
    },
    preferences: {
        type: String,
        required: true
    },
    recommendedFoods: [{
        type: String
    }],
    explanation: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
});

module.exports = mongoose.model(
    'FoodRecommendation',
    foodRecommendationSchema
);