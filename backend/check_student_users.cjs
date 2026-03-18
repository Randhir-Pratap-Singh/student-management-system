const mongoose = require('mongoose');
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
    username: String,
    role: String
});
const User = mongoose.model('User', userSchema);

async function checkSync() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const students = await Student.find();
        console.log(`\nTotal Students: ${students.length}`);

        for (const student of students) {
            const user = await User.findOne({ username: student.studentId });
            console.log(`Student ${student.studentId} (${student.name}): ${user ? '✅ User account exists' : '❌ NO USER ACCOUNT'}`);
        }

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkSync();
