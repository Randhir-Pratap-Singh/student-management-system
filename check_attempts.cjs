const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, 'backend', '.env') });

const testAttemptSchema = new mongoose.Schema({
    studentId: mongoose.Schema.Types.ObjectId,
    testSeriesId: mongoose.Schema.Types.ObjectId,
    score: Number,
}, { timestamps: true });
const TestAttempt = mongoose.model('TestAttempt', testAttemptSchema);

async function checkAttempts() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');
        
        const attempts = await TestAttempt.find().sort({ createdAt: -1 });
        console.log(`\nTotal Attempts: ${attempts.length}`);
        
        const groupings = {};
        attempts.forEach(a => {
            const key = `${a.studentId}_${a.testSeriesId}`;
            if (!groupings[key]) groupings[key] = [];
            groupings[key].push(a);
        });

        console.log('\n--- ATTEMPTS PER STUDENT/TEST ---');
        for (const key in groupings) {
            console.log(`Key ${key}: ${groupings[key].length} attempts`);
            groupings[key].forEach((a, i) => {
                console.log(`  [${i}] ID: ${a._id}, Date: ${a.createdAt}, Score: ${a.score}`);
            });
        }
        
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkAttempts();
