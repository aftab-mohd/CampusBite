const express = require('express');
const pool = require('../config/db');
const FoodRecommendation = require('../models/FoodRecommendation');
const { getFoodRecommendation } = require('../services/geminiService');

const router = express.Router();

// Generate and save AI food recommendations
router.post('/recommend', async (req, res) => {
    try {
        const { studentName, preferences } = req.body;

        if (
            typeof studentName !== 'string' ||
            !studentName.trim() ||
            typeof preferences !== 'string' ||
            !preferences.trim()
        ) {
            return res.status(400).json({
                error: 'Student name and food preferences are required'
            });
        }

        // Get currently available foods from PostgreSQL
        const menuResult = await pool.query(`
            SELECT
                id,
                item_name,
                category,
                food_type,
                price_paise,
                preparation_time
            FROM menu_items
            WHERE availability_status = 'AVAILABLE'
            ORDER BY category, item_name
        `);

        if (menuResult.rows.length === 0) {
            return res.status(404).json({
                error: 'No available food items found'
            });
        }

        // Ask Gemini for recommendations
        const aiResult = await getFoodRecommendation(
            preferences.trim(),
            menuResult.rows
        );

        if (!Array.isArray(aiResult.recommendations)) {
            return res.status(502).json({
                error: 'AI returned an invalid recommendation format'
            });
        }

        // Accept only foods that exist in the available menu
        const availableNames = new Set(
            menuResult.rows.map(item => item.item_name.toLowerCase())
        );

        const validRecommendations = aiResult.recommendations.filter(
            item =>
                item &&
                typeof item.item_name === 'string' &&
                availableNames.has(item.item_name.toLowerCase())
        );

        // Save recommendations in MongoDB
        const savedRecommendation = await FoodRecommendation.create({
            studentName: studentName.trim(),
            preferences: preferences.trim(),
            recommendedFoods: validRecommendations.map(
                item => item.item_name
            ),
            explanation: aiResult.message || ''
        });

        return res.status(200).json({
            message: 'AI recommendations generated successfully',
            recommendations: validRecommendations,
            explanation: aiResult.message || '',
            savedId: savedRecommendation._id
        });

    } catch (error) {
        console.error('AI recommendation error:', error.message);

        return res.status(500).json({
            error: 'Unable to generate food recommendations'
        });
    }
});
// Get saved AI recommendation history
router.get('/recommendations', async (req, res) => {
    try {
        const recommendations = await FoodRecommendation.find()
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: recommendations.length,
            recommendations
        });
    } catch (error) {
        console.error('Recommendation history error:', error.message);

        res.status(500).json({
            error: 'Unable to fetch recommendation history'
        });
    }
});

module.exports = router;