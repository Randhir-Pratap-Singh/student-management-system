const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, 'backend', '.env') });

const userSchema = new mongoose.Schema({
    username: String,
    role: String,
});
const User = mongoose.model('User', userSchema);

const studentSchema = new mongoose.Schema({
    name: String,
    studentId: String,
});
const Student = mongoose.model('Student', studentSchema);

async function checkDB() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');
        
        const users = await User.find({ role: 'student' });
        const students = await Student.find();
        
        console.log('\n--- STUDENT USERS ---');
        users.forEach(u => {
            const hasRecord = students.some(s => s.studentId === u.username);
            console.log(`- User: ${u.username}, Linked Record: ${hasRecord ? 'YES' : 'NO'}`);
        });

        console.log('\n--- STUDENT RECORDS MISSING USERS ---');
        students.forEach(s => {
            const hasUser = users.some(u => u.username === s.studentId);
            if (!hasUser) console.log(`- Student: ${s.name} (${s.studentId})`);
        });
        
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkDB();
