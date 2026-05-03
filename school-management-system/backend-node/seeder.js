const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const FeeType = require('./models/FeeType');
const Classroom = require('./models/Classroom');
const Teacher = require('./models/Teacher');

dotenv.config();

const seedSystem = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB connected for system initialization...');

        // Clear all existing data for a clean start
        const collections = await mongoose.connection.db.collections();
        for (let collection of collections) {
            await collection.deleteMany({});
        }
        console.log('Database cleared for clean initialization.');

        // 1. Create System Admin
        const admin = new User({
            name: 'System Administrator',
            email: 'admin@school.com',
            password: 'admin_password123',
            role: 'admin'
        });
        await admin.save();

        // 2. Create Standard User (Teacher Role)
        const user = new User({
            name: 'Standard User',
            email: 'user@school.com',
            password: 'user_password123',
            role: 'teacher'
        });
        await user.save();

        const teacher = new Teacher({ user: user._id, specialization: 'General' });
        await teacher.save();

        // 3. Create Default Class
        const classroom = new Classroom({
            name: 'Default Class (9-A)',
            capacity: 30,
            teacher: teacher._id
        });
        await classroom.save();

        // 4. Create Default Fee Types
        await FeeType.insertMany([
            { name: 'Monthly Tuition', description: 'Standard tuition fee' },
            { name: 'Admission Fee', description: 'One-time admission charge' },
            { name: 'Exam Fee', description: 'Term examination fee' }
        ]);

        console.log('-----------------------------------------');
        console.log('System Initialized with Default Metadata!');
        console.log('-----------------------------------------');
        console.log('ADMIN LOGIN:');
        console.log('Email: admin@school.com');
        console.log('Password: admin_password123');
        console.log('-----------------------------------------');
        console.log('USER LOGIN (Teacher):');
        console.log('Email: user@school.com');
        console.log('Password: user_password123');
        console.log('-----------------------------------------');

        process.exit();
    } catch (err) {
        console.error('Initialization error:', err);
        process.exit(1);
    }
};

seedSystem();
