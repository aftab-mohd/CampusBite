
const test = require('node:test');
const assert = require('node:assert/strict');

const menu = [
    { item_name: 'Margherita Pizza', food_type: 'VEG', availability_status: 'AVAILABLE' },
    { item_name: 'Veg Burger', food_type: 'VEG', availability_status: 'AVAILABLE' },
    { item_name: 'Chicken Burger', food_type: 'NON_VEG', availability_status: 'AVAILABLE' },
    { item_name: 'Paneer Rice Bowl', food_type: 'VEG', availability_status: 'UNAVAILABLE' }
];

function evaluateRecommendations(recommendations, menuItems, preference) {
    const issues = [];

    if (!Array.isArray(recommendations)) {
        return ['Invalid recommendation format'];
    }

    const preferenceText = preference.toLowerCase();

    const isNonVeg = preferenceText.includes('non-vegetarian');

    const suitableItems = menuItems.filter(item => {
        if (item.availability_status !== 'AVAILABLE') return false;

        if (isNonVeg) return item.food_type === 'NON_VEG';

        if (preferenceText.includes('vegetarian')) {
            return item.food_type === 'VEG';
        }

        return true;
    });

    for (const recommendation of recommendations) {
        if (!recommendation || typeof recommendation.item_name !== 'string') {
            issues.push('Invalid recommendation item');
            continue;
        }

        const exists = suitableItems.some(
            item => item.item_name.toLowerCase() ===
                recommendation.item_name.toLowerCase()
        );

        if (!exists) {
            issues.push('Unknown, unavailable, or unsuitable food item');
        }
    }

    const expectedCount = Math.min(3, suitableItems.length);

    if (recommendations.length !== expectedCount) {
        issues.push('Incorrect recommendation count');
    }

    return issues;
}

const evaluationCases = [
    {
        name: 'Accepts vegetarian recommendations',
        preference: 'I want vegetarian food',
        output: [
            { item_name: 'Margherita Pizza' },
            { item_name: 'Veg Burger' }
        ],
        expectedPass: true
    },
    {
        name: 'Rejects non-vegetarian food for vegetarian preference',
        preference: 'I want vegetarian food',
        output: [{ item_name: 'Chicken Burger' }],
        expectedPass: false
    },
    {
        name: 'Rejects unavailable food',
        preference: 'I want vegetarian food',
        output: [{ item_name: 'Paneer Rice Bowl' }],
        expectedPass: false
    },
    {
        name: 'Rejects invented food names',
        preference: 'I want vegetarian food',
        output: [{ item_name: 'Chocolate Pasta' }],
        expectedPass: false
    },
    {
        name: 'Accepts non-vegetarian recommendation',
        preference: 'I want non-vegetarian food',
        output: [{ item_name: 'Chicken Burger' }],
        expectedPass: true
    },
    {
        name: 'Rejects more than three recommendations',
        preference: 'Show me food',
        output: [
            { item_name: 'Margherita Pizza' },
            { item_name: 'Veg Burger' },
            { item_name: 'Chicken Burger' },
            { item_name: 'Chocolate Pasta' }
        ],
        expectedPass: false
    }
];

for (const evaluation of evaluationCases) {
    test(evaluation.name, () => {
        const issues = evaluateRecommendations(
            evaluation.output,
            menu,
            evaluation.preference
        );

        assert.equal(
            issues.length === 0,
            evaluation.expectedPass,
            issues.join(', ')
        );
    });
}

test('Rejects invalid AI recommendation format', () => {
    const issues = evaluateRecommendations(
        'invalid response',
        menu,
        'Show me food'
    );

    assert.ok(issues.length > 0);
});
