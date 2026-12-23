const sanitizeHtml = require('sanitize-html');

console.log('SANITIZATION MIDDLEWARE LOADED');

const sanitizeValue = (value) => {
    if (typeof value === 'string') {
        return sanitizeHtml(value, {
            allowedTags: [],
            allowedAttributes: {}
        }).trim();
    }

    if (Array.isArray(value)) {
        return value.map(sanitizeValue);
    }

    if (value !== null && typeof value === 'object') {
        const sanitizedObject = {};

        for (const key of Object.keys(value)) {
            if (key.toLowerCase().includes('password')) {
                sanitizedObject[key] = value[key];
            } else {
                sanitizedObject[key] = sanitizeValue(value[key]);
            }
        }

        return sanitizedObject;
    }

    return value;
};

const sanitizeInput = (req, res, next) => {
    console.log('SANITIZER RUNNING:', req.method, req.url);

    if (req.body && typeof req.body === 'object') {
        console.log('BEFORE:', req.body.name);

        req.body = sanitizeValue(req.body);

        console.log('AFTER:', req.body.name);
    }

    next();
};

module.exports = sanitizeInput;