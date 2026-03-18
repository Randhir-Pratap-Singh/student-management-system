const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const studentSchema = new mongoose.Schema({
    name: String,
    studentId: String,
    phone: String
});
const Student = mongoose.model('Student', studentSchema);

const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, default: 'student' }
}, { timestamps: true });

userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

const User = mongoose.model('User', userSchema);

async function syncUsers() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const students = await Student.find();
        let createdCount = 0;

        for (const student of students) {
            const existingUser = await User.findOne({ username: student.studentId });
            if (!existingUser) {
                console.log(`Creating user for: ${student.studentId} (${student.name})`);
                await User.create({
                    username: student.studentId,
                    password: student.phone,
                    role: 'student'
                });
                createdCount++;
            }
        }

        console.log(`\nSync complete. Created ${createdCount} missing user accounts.`);
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

syncUsers();
