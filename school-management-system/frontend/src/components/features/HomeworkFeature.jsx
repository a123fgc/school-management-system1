import React, { useState, useEffect } from 'react';
import { BookOpen, ChevronRight, Plus, Calendar, CheckSquare, Clock } from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import api from '../../services/api';
import Skeleton from '../ui/Skeleton';

const HomeworkFeature = ({ role }) => {
  const [homeworks, setHomeworks] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Homework feature is currently in preparation for backend integration.
    // We initialize it with an empty state to remove mock data usage.
    setHomeworks([]);
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Homework & Assignments</h2>
          <p className="text-slate-500 font-medium tracking-tight">Track and manage student workloads</p>
        </div>
        {role === 'teacher' && (
          <Button className="px-8 shadow-lg shadow-indigo-600/10">
            <Plus size={18} className="mr-2" /> New Assignment
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6">
        {loading ? (
          [...Array(3)].map((_, i) => (
             <Card key={i} className="p-8 space-y-4">
                <div className="flex items-center gap-5">
                   <Skeleton className="w-16 h-16 rounded-2xl" />
                   <div className="flex-1 space-y-3">
                      <Skeleton className="h-6 w-1/3" />
                      <div className="flex gap-4">
                         <Skeleton className="h-2 w-20" />
                         <Skeleton className="h-2 w-20" />
                      </div>
                   </div>
                </div>
             </Card>
          ))
        ) : homeworks.length > 0 ? (
          homeworks.map((hw) => (
            <Card key={hw.id} className="group flex flex-col md:flex-row md:items-center justify-between gap-6 p-8 border-none shadow-soft hover:shadow-xl transition-all duration-300 bg-white relative overflow-hidden">
               <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-600 rounded-full" />
               <div className="flex items-start gap-5">
                  <div className={`p-4 rounded-2xl ${hw.status === 'Submitted' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-amber-50 text-amber-600 border border-amber-100'} transition-colors`}>
                    <BookOpen size={28} />
                  </div>
                  <div>
                    <h4 className="font-black text-slate-800 text-xl tracking-tight leading-tight group-hover:text-indigo-600 transition-colors">{hw.title}</h4>
                    <div className="flex flex-wrap gap-4 mt-3">
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 leading-none">
                          <CheckSquare size={12} className="text-indigo-400" /> {hw.subject}
                       </span>
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 leading-none">
                          <Calendar size={12} className="text-indigo-400" /> Due: {hw.due}
                       </span>
                    </div>
                  </div>
               </div>
               
               <div className="flex items-center gap-4">
                  {role === 'student' ? (
                    <Badge variant={hw.status === 'Submitted' ? 'success' : 'warning'} className="font-black px-4 py-1.5 uppercase tracking-widest text-[10px] rounded-xl">
                       {hw.status}
                    </Badge>
                  ) : (
                    <div className="text-right hidden sm:block">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Submission Rate</p>
                      <div className="flex items-center gap-2">
                         <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                           <div className="w-4/5 h-full bg-indigo-600" />
                         </div>
                         <span className="text-xs font-black text-slate-700">80%</span>
                      </div>
                    </div>
                  )}
                  <button className="p-3 bg-slate-50 rounded-xl text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all">
                     <ChevronRight size={20} />
                  </button>
               </div>
            </Card>
          ))
        ) : (
          <div className="text-center py-24 bg-slate-50/50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
             <Clock size={64} className="mx-auto mb-4 text-slate-300 opacity-20" />
             <p className="text-slate-500 font-bold text-lg italic tracking-tight">No active assignments found.</p>
             <p className="text-slate-400 text-sm mt-1">Assignments will appear here once posted by the faculty.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HomeworkFeature;
