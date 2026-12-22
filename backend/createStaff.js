
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const createStaff = async () => {
    try {
        if (!process.env.STAFF_EMAIL || !process.env.STAFF_PASSWORD) {
            throw new Error('Staff credentials are missing');
        }

        await mongoose.connect(process.env.MONGODB_URI);

        const email = process.env.STAFF_EMAIL.trim().toLowerCase();

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            console.log('An account with this email already exists');
            return;
        }

        const hashedPassword = await bcrypt.hash(
            process.env.STAFF_PASSWORD,
            12
        );

        await User.create({
            name: process.env.STAFF_NAME || 'CampusBite Staff',
            email,
            password: hashedPassword,
            role: 'STAFF'
        });

        console.log('STAFF account created successfully');

    } catch (error) {
        console.error('Staff creation failed:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

createStaff();
