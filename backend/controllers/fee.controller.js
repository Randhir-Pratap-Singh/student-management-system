import { Fee } from '../models/fee.model.js';

export const getFees = async (req, res) => {
    try {
        const fees = await Fee.find().populate({
            path: 'student',
            select: 'name email phone'
        }).sort({ paymentDate: -1 });
        res.json(fees);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const addFee = async (req, res) => {
    try {
        const { student, amountPaid, paymentDate, paymentMode, receiptNumber, remarks } = req.body;

        // Check if receipt number already exists
        const existingFee = await Fee.findOne({ receiptNumber });
        if (existingFee) {
            return res.status(400).json({ message: 'Receipt number already exists' });
        }

        const fee = await Fee.create({
            student, amountPaid, paymentDate, paymentMode, receiptNumber, remarks
        });

        await fee.populate('student', 'name email phone');
        res.status(201).json(fee);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const deleteFee = async (req, res) => {
    try {
        await Fee.findByIdAndDelete(req.params.id);
        res.json({ message: 'Fee record removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
