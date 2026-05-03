import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import api from '../../services/api';
import { Users, Calendar, CheckCircle, XCircle, Clock, PieChart, TrendingUp } from 'lucide-react';
import Skeleton from '../ui/Skeleton';


const AttendanceFeature = ({ role }) => {
  const [classrooms, setClassrooms] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [students, setStudents] = useState([]);
  const [marked, setMarked] = useState({});
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [personalAttendance, setPersonalAttendance] = useState([]);
  const [stats, setStats] = useState({ rate: 0, presentCount: 0 });

  useEffect(() => {
    if (role !== 'student') {
      api.get('/classrooms').then(res => setClassrooms(res.data.data)).catch(() => toast.error("Failed to load classrooms"));
    } else {
      fetchPersonalAttendance();
    }
  }, [role]);

  const fetchPersonalAttendance = async () => {
    try {
      setLoading(true);
      const res = await api.get('/attendances');
      const data = res.data.data;
      setPersonalAttendance(data);
      
      if (data.length > 0) {
        const present = data.filter(a => a.status === 'present').length;
        const rate = Math.round((present / data.length) * 100);
        setStats({ rate, presentCount: present });
      }
    } catch (err) {
      toast.error("Error fetching personal attendance");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedClass) {
      fetchStudents();
    }
  }, [selectedClass]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/students?classroom_id=${selectedClass}`);
      setStudents(res.data.data);
      const initial = {};
      res.data.data.forEach(s => {
        initial[s.id] = 'present';
      });
      setMarked(initial);
    } catch (err) {
      toast.error("Failed to load students");
    } finally {
      setLoading(false);
    }
  };

  const handleMark = (id, status) => {
    setMarked(prev => ({ ...prev, [id]: status }));
  };

  const markAll = (status) => {
    const updated = {};
    students.forEach(s => {
      updated[s.id] = status;
    });
    setMarked(updated);
  };

  const handleSave = async () => {
    if (Object.keys(marked).length === 0) {
        toast.warning("No attendance records to save");
        return;
    }

    try {
      setSaving(true);
      const payload = {
        date,
        attendances: Object.keys(marked).map(id => ({
          student_id: id,
          status: marked[id]
        }))
      };
      await api.post('/attendances', payload);
      toast.success("Attendance saved successfully!");
    } catch (err) {
      toast.error("Failed to save attendance");
    } finally {
      setSaving(false);
    }
  };

  if (role === 'student') {
    return (
      <Card className="max-w-2xl mx-auto border-t-4 border-indigo-500 shadow-xl">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h3 className="text-2xl font-black text-slate-900 tracking-tight">My Attendance</h3>
            <p className="text-slate-500 font-medium">Your personal presence record</p>
          </div>
          <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
            <Calendar size={24} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 mb-8">
          <div className="p-6 bg-gradient-to-br from-indigo-50 to-white rounded-[2rem] border border-indigo-100 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <TrendingUp size={48} />
            </div>
            <p className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-2">Attendance Rate</p>
            <p className="text-4xl font-black text-slate-900">{stats.rate}%</p>
          </div>
          <div className="p-6 bg-gradient-to-br from-emerald-50 to-white rounded-[2rem] border border-emerald-100 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <CheckCircle size={48} />
            </div>
            <p className="text-xs font-black text-emerald-600 uppercase tracking-widest mb-2">Present Days</p>
            <p className="text-4xl font-black text-slate-900">{stats.presentCount}</p>
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="font-black text-slate-900 mb-4 tracking-tight">Recent History</h4>
          {loading ? (
            <div className="space-y-4">
               {[1, 2, 3, 4].map(i => (
                 <div key={i} className="flex justify-between items-center p-4 bg-white border border-slate-100 rounded-2xl">
                    <div className="flex items-center gap-4">
                       <Skeleton className="w-2 h-2 rounded-full" />
                       <Skeleton className="h-4 w-32" />
                    </div>
                    <Skeleton className="h-6 w-16 rounded-lg" />
                 </div>
               ))}
            </div>
          ) : personalAttendance.length > 0 ? (
            personalAttendance.slice(0, 7).map((record) => (
              <div key={record.id} className="flex justify-between items-center p-4 bg-white border border-slate-100 rounded-2xl hover:shadow-md transition-all group">
                <div className="flex items-center gap-4">
                   <div className={`w-2 h-2 rounded-full ${record.status === 'present' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                   <span className="text-slate-700 font-bold tracking-tight">{new Date(record.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                </div>
                <Badge variant={record.status === 'present' ? "success" : "danger"} className="font-black uppercase tracking-widest text-[10px]">
                  {record.status}
                </Badge>
              </div>
            ))
          ) : (
            <div className="text-center py-10 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
               <PieChart size={48} className="mx-auto mb-3 text-slate-300 opacity-50" />
               <p className="text-slate-400 font-bold">No attendance records found.</p>
            </div>
          )}
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Class Attendance</h2>
          <p className="text-sm text-gray-500">Mark daily student presence</p>
        </div>
        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border shadow-sm">
          <Calendar size={16} className="text-indigo-500" />
          <input 
            type="date" 
            value={date} 
            onChange={(e) => setDate(e.target.value)}
            className="text-sm font-medium focus:outline-none bg-transparent"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="h-fit">
          <h3 className="font-bold mb-4 text-gray-700">Select Classroom</h3>
          <div className="space-y-2">
            {classrooms.map(c => (
              <button
                key={c.id}
                onClick={() => setSelectedClass(c.id)}
                className={`w-full text-left px-4 py-3 rounded-lg transition-all border ${
                  selectedClass === c.id 
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-bold shadow-sm' 
                  : 'bg-white border-transparent text-gray-600 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Users size={16} />
                  {c.name}
                </div>
              </button>
            ))}
          </div>
        </Card>

        <div className="md:col-span-3 space-y-4">
          {loading && students.length === 0 ? (
            <Card className="p-8">
               <div className="flex justify-between items-center mb-6">
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-4 w-24" />
               </div>
               <div className="space-y-6">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="flex items-center justify-between py-4 border-b border-slate-50 last:border-0">
                       <div className="flex items-center gap-4">
                          <Skeleton className="h-4 w-12" />
                          <Skeleton className="h-4 w-48" />
                       </div>
                       <Skeleton className="h-10 w-32 rounded-xl" />
                    </div>
                  ))}
               </div>
            </Card>
          ) : !selectedClass ? (
            <div className="bg-gray-50 border-2 border-dashed rounded-2xl py-20 text-center flex flex-col items-center justify-center text-gray-400">
              <Users size={48} className="mb-4 opacity-20" />
              <p className="max-w-xs">Select a classroom from the left to start marking attendance.</p>
            </div>
          ) : (
            <Card>
              <div className="flex justify-between items-center mb-6">
                <div className="flex gap-2">
                  <button 
                    onClick={() => markAll('present')}
                    className="text-xs font-bold px-3 py-1 bg-green-50 text-green-700 border border-green-100 rounded-full hover:bg-green-100"
                  >
                    All Present
                  </button>
                  <button 
                    onClick={() => markAll('absent')}
                    className="text-xs font-bold px-3 py-1 bg-red-50 text-red-700 border border-red-100 rounded-full hover:bg-red-100"
                  >
                    All Absent
                  </button>
                </div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-widest">{students.length} Students Total</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-xs text-gray-400 uppercase tracking-wider border-b">
                      <th className="pb-3 px-2 font-medium">Roll No</th>
                      <th className="pb-3 font-medium">Name</th>
                      <th className="pb-3 text-right font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {students.map((student) => (
                      <tr key={student.id} className="group hover:bg-gray-50/50">
                        <td className="py-4 px-2 font-mono text-xs text-indigo-400 font-bold">#{student.roll_number}</td>
                        <td className="py-4 font-semibold text-gray-700">{student.name}</td>
                        <td className="py-4 text-right">
                          <div className="inline-flex p-1 bg-gray-100 rounded-xl gap-1 border border-gray-200">
                            {[
                              { label: 'P', value: 'present', icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-100' },
                              { label: 'A', value: 'absent', icon: XCircle, color: 'text-red-500', bg: 'bg-red-100' },
                              { label: 'L', value: 'late', icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-100' }
                            ].map((s) => (
                              <button
                                key={s.value}
                                onClick={() => handleMark(student.id, s.value)}
                                className={`w-8 h-8 flex items-center justify-center rounded-lg transition-all ${
                                  marked[student.id] === s.value
                                  ? `${s.bg} ${s.color} shadow-sm border border-${s.color.split('-')[1]}-200`
                                  : 'text-gray-400 hover:bg-white'
                                }`}
                                title={s.value.toUpperCase()}
                              >
                                <span className="text-xs font-bold uppercase">{s.label}</span>
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              <div className="mt-8 border-t pt-6 flex justify-between items-center">
                <div className="text-sm text-gray-500 italic">
                  Changes will be recorded for {date}
                </div>
                <Button 
                  onClick={handleSave} 
                  disabled={saving || loading}
                  className="px-8 shadow-md"
                >
                  {saving ? "Saving..." : "Finalize & Save Attendance"}
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default AttendanceFeature;
