import { Attendance } from '../models/attendance.model.js';
import mongoose from 'mongoose';

export const getAttendance = async (req, res) => {
    try {
        const { batchId, date } = req.query;

        let query = {};
        if (batchId) query.batch = batchId;
        if (date) {
            // Find records for the specific date
            const queryDate = new Date(date);
            const nextDate = new Date(queryDate);
            nextDate.setDate(queryDate.getDate() + 1);

            query.date = {
                $gte: queryDate,
                $lt: nextDate
            };
        }

        const attendance = await Attendance.find(query)
            .populate('batch', 'name')
            .populate('presentStudents', 'name');

        res.json(attendance);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const markAttendance = async (req, res) => {
    try {
        const { batch, date, presentStudents } = req.body;

        // Check if attendance already exists for this batch on this date
        const queryDate = new Date(date);
        queryDate.setHours(0, 0, 0, 0); // Start of day

        const existingRecord = await Attendance.findOne({
            batch,
            date: queryDate
        });

        if (existingRecord) {
            existingRecord.presentStudents = presentStudents;
            await existingRecord.save();
            return res.json(existingRecord);
        }

        const attendance = await Attendance.create({
            batch,
            date: queryDate,
            presentStudents
        });

        res.status(201).json(attendance);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
