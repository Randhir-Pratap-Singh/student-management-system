import { useState, useEffect } from 'react';
import { Save, Calendar as CalendarIcon, Users } from 'lucide-react';
import api from '../lib/axios';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function Attendance() {
    const [batches, setBatches] = useState([]);
    const [students, setStudents] = useState([]);
    const [selectedBatch, setSelectedBatch] = useState('');
    const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));

    const [attendanceData, setAttendanceData] = useState([]);
    const [presentMap, setPresentMap] = useState({});
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        fetchBatches();
    }, []);

    useEffect(() => {
        if (selectedBatch && selectedDate) {
            loadAttendance();
        }
    }, [selectedBatch, selectedDate]);

    const fetchBatches = async () => {
        try {
            const { data } = await api.get('/batches');
            setBatches(data);
        } catch (error) {
            toast.error('Failed to load batches');
        }
    };

    const loadAttendance = async () => {
        setIsLoading(true);
        try {
            // Get all students for this batch
            const studentsRes = await api.get('/students');
            const batchStudents = studentsRes.data.filter(s => s.batch?._id === selectedBatch);
            setStudents(batchStudents);

            // Get existing attendance record for the date
            const { data: records } = await api.get(
                `/attendance?batchId=${selectedBatch}&date=${selectedDate}`
            );

            const record = records[0];
            const initialMap = {};

            batchStudents.forEach(student => {
                if (record) {
                    // Check if student ID exists in presentStudents array
                    initialMap[student._id] = record.presentStudents.some(
                        p => p._id === student._id || p === student._id
                    );
                } else {
                    // Default to absent if no record
                    initialMap[student._id] = false;
                }
            });

            setPresentMap(initialMap);
        } catch (error) {
            toast.error('Failed to load attendance records');
        } finally {
            setIsLoading(false);
        }
    };

    const handleToggle = (studentId) => {
        setPresentMap(prev => ({
            ...prev,
            [studentId]: !prev[studentId]
        }));
    };

    const markAll = (status) => {
        const newMap = {};
        students.forEach(s => {
            newMap[s._id] = status;
        });
        setPresentMap(newMap);
    };

    const handleSave = async () => {
        const presentStudents = Object.keys(presentMap).filter(id => presentMap[id]);

        try {
            await api.post('/attendance', {
                batch: selectedBatch,
                date: selectedDate,
                presentStudents
            });
            toast.success('Attendance saved successfully');
        } catch (error) {
            toast.error('Failed to save attendance');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900">Attendance</h1>
                    <p className="text-sm text-gray-500 mt-1">Track daily presence of students by batch</p>
                </div>
            </div>

            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Select Batch</label>
                        <select
                            value={selectedBatch}
                            onChange={e => setSelectedBatch(e.target.value)}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all bg-white"
                        >
                            <option value="">Choose a batch...</option>
                            {batches.map(b => (
                                <option key={b._id} value={b._id}>{b.name} ({b.timings})</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Select Date</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <CalendarIcon className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={e => setSelectedDate(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all text-gray-900"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {selectedBatch && !isLoading && students.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden fade-in animate-in">
                    <div className="p-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-4 bg-gray-50/50">
                        <div className="flex items-center gap-2">
                            <Users className="h-5 w-5 text-primary" />
                            <h3 className="font-semibold text-gray-900">Class Roster ({students.length} students)</h3>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                onClick={() => markAll(true)}
                                className="px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-md transition-colors"
                            >
                                Mark All Present
                            </button>
                            <button
                                onClick={() => markAll(false)}
                                className="px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-md transition-colors"
                            >
                                Mark All Absent
                            </button>
                            <button
                                onClick={handleSave}
                                className="ml-auto bg-primary hover:bg-primary/90 text-white px-4 py-1.5 rounded-md text-sm font-medium flex items-center transition-colors shadow-sm ml-2"
                            >
                                <Save className="h-4 w-4 mr-2" />
                                Save Records
                            </button>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left whitespace-nowrap">
                            <thead>
                                <tr className="border-b border-gray-200">
                                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-white">Student Name</th>
                                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-white">Contact ID</th>
                                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-white text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {students.map((student) => (
                                    <tr key={student._id} className={`transition-colors ${presentMap[student._id] ? 'bg-emerald-50/20' : 'bg-red-50/20'}`}>
                                        <td className="px-6 py-3">
                                            <div className="flex items-center">
                                                <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-medium text-sm mr-3">
                                                    {student.name.charAt(0).toUpperCase()}
                                                </div>
                                                <span className="text-sm font-medium text-gray-900">{student.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-3">
                                            <span className="text-sm text-gray-500 font-mono">{student.phone}</span>
                                        </td>
                                        <td className="px-6 py-3 text-right">
                                            <button
                                                onClick={() => handleToggle(student._id)}
                                                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${presentMap[student._id] ? 'bg-emerald-500' : 'bg-red-500'
                                                    }`}
                                                role="switch"
                                                aria-checked={presentMap[student._id]}
                                            >
                                                <span className="sr-only">Toggle presence</span>
                                                <span
                                                    aria-hidden="true"
                                                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${presentMap[student._id] ? 'translate-x-5' : 'translate-x-0'
                                                        }`}
                                                />
                                            </button>
                                            <div className={`text-xs mt-1 font-medium ${presentMap[student._id] ? 'text-emerald-600' : 'text-red-600'}`}>
                                                {presentMap[student._id] ? 'Present' : 'Absent'}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {selectedBatch && !isLoading && students.length === 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center fade-in animate-in">
                    <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900">No students enrolled</h3>
                    <p className="text-sm text-gray-500 mt-1">There are no students currently assigned to this batch.</p>
                </div>
            )}

            {!selectedBatch && (
                <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
                    <CalendarIcon className="h-10 w-10 text-gray-300 mb-2" />
                    <p className="text-sm font-medium text-gray-500">Select a batch to start taking attendance</p>
                </div>
            )}
        </div>
    );
}
