const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, 'backend', '.env') });

const userSchema = new mongoose.Schema({
    username: String,
    role: String
});
const User = mongoose.model('User', userSchema);

async function findAdmin() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');
        
        const admin = await User.findOne({ role: 'admin' });
        if (admin) {
            console.log(`Found Admin: ${admin.username}`);
        } else {
            console.log('No admin found');
        }
        
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

findAdmin();
