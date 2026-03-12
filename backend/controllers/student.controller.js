import { Student } from '../models/student.model.js';
import { Fee } from '../models/fee.model.js';

export const getStudents = async (req, res) => {
    try {
        const students = await Student.find()
            .populate('course', 'name totalFees')
            .populate('batch', 'name timings');

        // Fetch all fees related to the retrieved students
        const studentIds = students.map(s => s._id);
        const feesAggregation = await Fee.aggregate([
            { $match: { student: { $in: studentIds } } },
            { $group: { _id: '$student', totalPaid: { $sum: '$amountPaid' } } }
        ]);

        const feeMap = new Map();
        feesAggregation.forEach(f => {
            feeMap.set(f._id.toString(), f.totalPaid);
        });

        // Add fee details to each student record
        const studentsWithFees = students.map(student => {
            const studentObj = student.toObject();
            const totalPaid = feeMap.get(student._id.toString()) || 0;
            const totalFees = studentObj.course?.totalFees || 0;
            const dueAmount = totalFees - totalPaid;

            return {
                ...studentObj,
                totalPaid,
                dueAmount
            };
        });

        res.json(studentsWithFees);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createStudent = async (req, res) => {
    try {
        const { name, email, phone, address, course, batch } = req.body;
        const student = await Student.create({
            name, email, phone, address, course, batch
        });

        // Populate before sending response
        await student.populate('course', 'name');
        await student.populate('batch', 'name');

        res.status(201).json(student);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const updateStudentStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );
        res.json(student);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const deleteStudent = async (req, res) => {
    try {
        await Student.findByIdAndDelete(req.params.id);
        res.json({ message: 'Student removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
