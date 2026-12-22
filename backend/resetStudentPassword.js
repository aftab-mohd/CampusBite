require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

async function resetPassword() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log('MongoDB connected successfully');

        const hashedPassword = await bcrypt.hash('Student@123', 12);

        const user = await User.findOneAndUpdate(
            { email: 'student@campusbite.com' },
            { password: hashedPassword },
            { new: true }
        );

        if (!user) {
            console.log('Student account not found');
            return;
        }

        console.log('Student password reset successfully');
        console.log('Email:', user.email);

    } catch (error) {
        console.error('Password reset failed:', error.message);
    } finally {
        await mongoose.disconnect();
    }
}

resetPassword();