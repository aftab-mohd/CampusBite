
const test = require('node:test');
const assert = require('node:assert/strict');

const sanitizeInput = require('../backend/middleware/sanitizeInput');
test('removes HTML and script tags from user input', () => {
    const req = {
        body: {
            name: '<script>alert(1)</script>CampusBite',
            email: 'student@example.com',
            password: 'Test@12345'
        }
    };

    let nextCalled = false;

    sanitizeInput(req, {}, () => {
        nextCalled = true;
    });

    assert.equal(req.body.name, 'CampusBite');
    assert.equal(req.body.email, 'student@example.com');

    // Password should remain unchanged.
    assert.equal(req.body.password, 'Test@12345');

    assert.equal(nextCalled, true);
});

test('sanitizes nested objects and arrays', () => {
    const req = {
        body: {
            items: [
                {
                    name: '<b>Pizza</b>',
                    quantity: 2
                }
            ]
        }
    };

    sanitizeInput(req, {}, () => {});

    assert.equal(req.body.items[0].name, 'Pizza');
    assert.equal(req.body.items[0].quantity, 2);
});

