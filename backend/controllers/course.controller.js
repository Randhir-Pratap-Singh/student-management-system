import { Course } from '../models/course.model.js';

export const getCourses = async (req, res) => {
    try {
        const courses = await Course.find();
        res.json(courses);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createCourse = async (req, res) => {
    try {
        const { name, duration, totalFees, description } = req.body;
        const course = await Course.create({ name, duration, totalFees, description });
        res.status(201).json(course);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const deleteCourse = async (req, res) => {
    try {
        await Course.findByIdAndDelete(req.params.id);
        res.json({ message: 'Course removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
