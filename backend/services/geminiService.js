const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const getFoodRecommendation = async (preferences, menuItems) => {
    try {
        const prompt = `
You are CampusBite, a helpful university cafe food assistant.

Recommend suitable foods based ONLY on the available menu.

Student preferences:
${preferences}

Available menu:
${JSON.stringify(menuItems)}

Rules:
1. Recommend only foods marked AVAILABLE.
2. Consider vegetarian or non-vegetarian preferences.
3. Do not invent menu items or prices.
4. Return exactly 3 recommendations if 3 suitable items exist.
5. If fewer than 3 suitable items exist, return only those items.

Return valid JSON in this exact structure:
{
  "recommendations": [
    {
      "item_name": "Food name",
      "reason": "Why this food is suitable"
    }
  ],
  "message": "A short helpful message"
}
`;

        const response = await ai.models.generateContent({
            model: 'gemini-3.5-flash-lite',
            contents: prompt,
            config: {
                responseMimeType: 'application/json'
            }
        });

        return JSON.parse(response.text);

    } catch (error) {
        console.error('Gemini API error:', error.message);
        throw new Error('Unable to generate food recommendations');
    }
};

module.exports = { getFoodRecommendation };
