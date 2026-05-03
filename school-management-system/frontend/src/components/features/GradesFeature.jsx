import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import api from '../../services/api';
import { Award, BookOpen, ChevronRight, Save, Search } from 'lucide-react';
import Skeleton from '../ui/Skeleton';


const GradesFeature = ({ role }) => {
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [classrooms, setClassrooms] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [students, setStudents] = useState([]);
  const [entryData, setEntryData] = useState({});

  useEffect(() => {
    if (role === 'student') {
      fetchStudentGrades();
    } else {
      fetchClassrooms();
    }
  }, [role]);

  const fetchStudentGrades = async () => {
    try {
      setLoading(true);
      const res = await api.get('/grades');
      setGrades(res.data.data);
    } catch (err) {
      toast.error("Failed to fetch student grades");
    } finally {
      setLoading(false);
    }
  };

  const fetchClassrooms = async () => {
    try {
      setLoading(true);
      const res = await api.get('/classrooms');
      setClassrooms(res.data.data);
    } catch (err) {
      toast.error("Failed to fetch classrooms");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedClass) {
      fetchClassStudents();
    }
  }, [selectedClass]);

  const fetchClassStudents = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/students?classroom_id=${selectedClass}`);
      setStudents(res.data.data);
    } catch (err) {
      toast.error("Failed to fetch students");
    } finally {
      setLoading(false);
    }
  };

  const handleGradeEntry = (studentId, marks) => {
    setEntryData(prev => ({
      ...prev,
      [studentId]: marks
    }));
  };

  const saveGrade = async (studentId) => {
    try {
      const marks = entryData[studentId];
      if (!marks) return toast.warning("Please enter marks");
      
      await api.post('/grades', {
        student_id: studentId,
        subject: 'General', 
        marks: parseInt(marks),
        term: 'Final'
      });
      toast.success("Grade saved successfully!");
    } catch (err) {
      toast.error("Failed to save grade");
    }
  };

  if (loading && !grades.length && !classrooms.length) {
    if (role === 'student') {
      return (
        <div className="space-y-8 animate-in">
          <div className="flex justify-between items-center">
            <div className="space-y-2">
              <Skeleton className="h-10 w-64" />
              <Skeleton className="h-4 w-48" />
            </div>
            <Skeleton className="w-12 h-12 rounded-2xl" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <Card key={i} className="shadow-soft border-none p-6 space-y-4">
                <Skeleton className="h-3 w-16" />
                <div className="flex justify-between items-end">
                   <Skeleton className="h-10 w-16" />
                   <Skeleton className="h-6 w-10 rounded-lg" />
                </div>
                <Skeleton className="h-3 w-24 mt-4" />
              </Card>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-8 animate-in">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-12 w-full md:w-64 rounded-2xl" />
        </div>
        <Card className="shadow-soft border-none p-0 overflow-hidden">
          <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-24" />
          </div>
          <div className="p-8 space-y-4">
             {[1, 2, 3, 4, 5].map(i => (
               <div key={i} className="flex items-center justify-between py-4 border-b border-slate-50 last:border-0">
                  <div className="flex items-center gap-4">
                     <Skeleton className="w-10 h-10 rounded-2xl" />
                     <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-2 w-16" />
                     </div>
                  </div>
                  <Skeleton className="h-10 w-32 rounded-xl" />
               </div>
             ))}
          </div>
        </Card>
      </div>
    );
  }


  if (role === 'student') {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Academic Performance</h2>
            <p className="text-slate-500 font-medium tracking-tight">Your grade report for the current term</p>
          </div>
          <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600 shadow-sm">
             <Award size={24} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {grades.length > 0 ? grades.map((g, idx) => (
            <Card key={g.id || idx} className="group hover:shadow-xl transition-all duration-300 border-none shadow-soft p-6 relative overflow-hidden bg-white">
              <div className="absolute top-0 right-0 p-4 opacity-5 bg-indigo-600 rounded-full -mr-4 -mt-4" />
              <div className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">{g.subject}</div>
              <div className="flex justify-between items-end">
                <span className="text-4xl font-black text-slate-900 tracking-tight">{g.marks}%</span>
                <Badge variant={g.marks >= 80 ? "success" : g.marks >= 60 ? "info" : "warning"} className="font-black">
                   {g.marks >= 80 ? 'A' : g.marks >= 60 ? 'B' : 'C'}
                </Badge>
              </div>
              <p className="text-xs font-bold text-slate-500 mt-4 flex items-center gap-1 opacity-60">
                 Term: {g.term} <ChevronRight size={12} />
              </p>
            </Card>
          )) : (
            <div className="col-span-full py-20 text-center bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
               <BookOpen size={48} className="mx-auto mb-4 text-slate-300 opacity-50" />
               <p className="text-slate-500 font-bold">No grades assigned yet.</p>
            </div>
          )}
        </div>

        {grades.length > 0 && (
          <Card className="shadow-soft border-none p-8">
            <h3 className="font-black text-xl text-slate-900 mb-6 tracking-tight">Detailed Breakdown</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-xs text-slate-400 font-black uppercase tracking-widest border-b border-slate-100">
                    <th className="pb-4 px-2">Subject</th>
                    <th className="pb-4">Term</th>
                    <th className="pb-4">Score</th>
                    <th className="pb-4 text-right">Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {grades.map((g, idx) => (
                    <tr key={g.id || idx} className="group hover:bg-slate-50/50 transition-all">
                      <td className="py-5 px-2 font-bold text-slate-800">{g.subject}</td>
                      <td className="py-5 text-slate-600 font-medium italic">{g.term}</td>
                      <td className="py-5 font-black text-slate-900">{g.marks}/100</td>
                      <td className="py-5 text-right">
                         <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg font-black text-xs">
                            {g.marks >= 80 ? 'A' : g.marks >= 60 ? 'B' : 'C'}
                         </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Grade Entry</h2>
          <p className="text-slate-500 font-medium tracking-tight">Manage and record student performance</p>
        </div>
        
        <div className="flex flex-wrap gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <select 
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm appearance-none"
            >
              <option value="">Select Classroom</option>
              {classrooms.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {!selectedClass ? (
        <div className="bg-slate-50 border-2 border-dashed rounded-[2.5rem] py-24 text-center flex flex-col items-center justify-center text-slate-400">
          <BookOpen size={64} className="mb-4 opacity-10" />
          <p className="max-w-xs font-bold text-lg italic">Please select a classroom from the dropdown above to manage grades.</p>
        </div>
      ) : (
        <Card className="shadow-soft border-none p-0 overflow-hidden bg-white">
          <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
             <div className="flex items-center gap-3">
                <div className="w-1.5 h-6 bg-indigo-600 rounded-full" />
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Student Roster</h3>
             </div>
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{students.length} Students</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 text-[10px] text-slate-400 font-black uppercase tracking-widest">
                  <th className="py-4 pl-8">Student Detail</th>
                  <th className="py-4">Current Marks</th>
                  <th className="py-4">New Score</th>
                  <th className="py-4 pr-8 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {students.map((student) => (
                  <tr key={student.id} className="group hover:bg-slate-50/20 transition-all">
                    <td className="py-6 pl-8">
                      <div className="flex items-center gap-4">
                         <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-sm">
                            {student.name[0]}
                         </div>
                         <div>
                            <div className="font-black text-slate-800 leading-none mb-1.5">{student.name}</div>
                            <div className="text-[10px] font-black text-indigo-500 uppercase tracking-wider">Roll #{student.roll_number}</div>
                         </div>
                      </div>
                    </td>
                    <td className="py-6">
                       <span className="text-sm font-bold text-slate-400 italic">Not Assigned</span>
                    </td>
                    <td className="py-6">
                      <input 
                        type="number" 
                        value={entryData[student.id] || ''}
                        onChange={(e) => handleGradeEntry(student.id, e.target.value)}
                        className="w-24 bg-slate-50 border border-slate-100 rounded-xl px-4 py-2 font-black text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-300" 
                        placeholder="0-100" 
                      />
                    </td>
                    <td className="py-6 pr-8 text-right">
                      <button 
                        onClick={() => saveGrade(student.id)}
                        className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-slate-900 transition-all shadow-md shadow-indigo-600/10"
                      >
                         <Save size={14} /> Update Grade
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};

export default GradesFeature;
