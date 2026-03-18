import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: './backend/.env' });

const questionSchema = new mongoose.Schema({
    testSeriesId: mongoose.Schema.Types.ObjectId,
    questionText: String,
});
const Question = mongoose.model('Question', questionSchema);

async function checkQuestions() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');
        
        const questions = await Question.find();
        console.log(`Found ${questions.length} questions:`);
        questions.forEach(q => {
            console.log(`- ID: ${q._id}, Text: ${q.questionText.substring(0, 30)}..., SeriesID: ${q.testSeriesId}`);
        });
        
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkQuestions();
