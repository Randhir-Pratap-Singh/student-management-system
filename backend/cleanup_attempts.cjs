const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const testAttemptSchema = new mongoose.Schema({
    studentId: mongoose.Schema.Types.ObjectId,
    testSeriesId: mongoose.Schema.Types.ObjectId,
    completedAt: Date
});
const TestAttempt = mongoose.model('TestAttempt', testAttemptSchema);

async function cleanupDuplicates() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Find all attempts grouped by student and test
        const duplicates = await TestAttempt.aggregate([
            {
                $group: {
                    _id: { studentId: "$studentId", testSeriesId: "$testSeriesId" },
                    count: { $sum: 1 },
                    ids: { $push: "$_id" },
                    latest: { $max: "$completedAt" }
                }
            },
            {
                $match: {
                    count: { $gt: 1 }
                }
            }
        ]);

        console.log(`Found ${duplicates.length} sets of duplicates.`);

        for (const set of duplicates) {
            // Keep the one with the latest completedAt, delete others
            // Find the ID of the latest one
            const latestAttempt = await TestAttempt.findOne({ 
                studentId: set._id.studentId, 
                testSeriesId: set._id.testSeriesId 
            }).sort({ completedAt: -1 });

            if (latestAttempt) {
                const deleted = await TestAttempt.deleteMany({
                    studentId: set._id.studentId,
                    testSeriesId: set._id.testSeriesId,
                    _id: { $ne: latestAttempt._id }
                });
                console.log(`Deleted ${deleted.deletedCount} old attempts for student ${set._id.studentId}`);
            }
        }

        console.log('Cleanup completed.');
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

cleanupDuplicates();
