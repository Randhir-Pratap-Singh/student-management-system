const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const userSchema = new mongoose.Schema({
    username: String,
    role: String
});
const User = mongoose.model('User', userSchema);

async function listAdmins() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');
        
        const admins = await User.find({ role: 'admin' });
        console.log('\n--- ADMIN USERS ---');
        admins.forEach(admin => {
            console.log(`Username: ${admin.username}`);
        });
        
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

listAdmins();
