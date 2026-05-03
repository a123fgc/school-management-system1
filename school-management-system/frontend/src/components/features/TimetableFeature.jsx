import React, { useState, useEffect } from 'react';
import Card from '../ui/Card';
import { Calendar, Clock, MapPin, ChevronLeft, ChevronRight, Info } from 'lucide-react';

const TimetableFeature = () => {
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Timetable feature is currently in preparation for backend integration.
    // We initialize it with an empty state to remove mock data usage.
    setTimetable([]);
  }, []);

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Academic Timetable</h2>
          <p className="text-slate-500 font-medium tracking-tight">Weekly schedule and classroom assignments</p>
        </div>
        <div className="flex items-center gap-3 bg-white p-2 rounded-2xl border border-slate-200 shadow-soft">
           <button className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 transition-colors"><ChevronLeft size={20} /></button>
           <span className="text-xs font-black text-indigo-600 uppercase tracking-widest px-4 border-l border-r border-slate-100">Winter Term 2026</span>
           <button className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 transition-colors"><ChevronRight size={20} /></button>
        </div>
      </div>

      <Card className="overflow-hidden border-none shadow-soft p-0 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50/50">
              <tr>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Timing Slot</th>
                {days.map(day => (
                  <th key={day} className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">{day}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {timetable.length > 0 ? (
                // If we had real data, we would map it here
                timetable.map((slot, idx) => (
                   <tr key={idx} className="group hover:bg-slate-50/30 transition-all border-b border-slate-50">
                      <td className="px-8 py-6 font-black text-indigo-600 italic whitespace-nowrap">{slot.time}</td>
                      {/* Additional cells here... */}
                   </tr>
                ))
              ) : (
                <tr>
                   <td colSpan="7" className="py-32 text-center bg-slate-50/30">
                      <div className="flex flex-col items-center justify-center text-slate-400">
                         <div className="p-6 bg-white rounded-[2.5rem] shadow-soft border border-slate-100 mb-6 group-hover:scale-110 transition-transform duration-500">
                            <Clock size={48} className="opacity-20 translate-x-1" />
                         </div>
                         <p className="font-black text-xl text-slate-500 tracking-tight max-w-sm">Schedule is currently being finalized for the upcoming session.</p>
                         <div className="mt-6 flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest">
                            <Info size={14} /> Please check back soon
                         </div>
                      </div>
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 opacity-80">
         <div className="p-6 bg-white border border-slate-100 rounded-3xl shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600"><MapPin size={20} /></div>
            <h4 className="font-black text-slate-800 tracking-tight italic">Classroom Allocation</h4>
            <p className="text-xs text-slate-500 font-medium leading-relaxed">Room assignments are dynamically updated based on class occupancy and teacher availability.</p>
         </div>
         <div className="p-6 bg-white border border-slate-100 rounded-3xl shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600"><Clock size={20} /></div>
            <h4 className="font-black text-slate-800 tracking-tight italic">Session Timings</h4>
            <p className="text-xs text-slate-500 font-medium leading-relaxed">Standard sessions are 45 minutes with a 30-minute break between morning and afternoon blocks.</p>
         </div>
         <div className="p-6 bg-white border border-slate-100 rounded-3xl shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600"><Calendar size={20} /></div>
            <h4 className="font-black text-slate-800 tracking-tight italic">Term Dates</h4>
            <p className="text-xs text-slate-500 font-medium leading-relaxed">Winter Term spans from Jan 5th to April 20th, 2026, inclusive of mid-term examinations.</p>
         </div>
      </div>
    </div>
  );
};

export default TimetableFeature;
