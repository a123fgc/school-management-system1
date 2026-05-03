import React, { useState, useEffect } from 'react';
import { 
  Users, User, DollarSign, TrendingUp, Bell, 
  Calendar, BarChart2, Clock, MapPin, 
  ChevronRight, ArrowUpRight, Target,
  BookOpen, Info
} from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Skeleton from '../ui/Skeleton';


const DashboardContent = ({ role, user }) => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notices, setNotices] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [statsRes, noticesRes] = await Promise.all([
          api.get('/stats'),
          api.get('/notices')
        ]);
        setStats(statsRes.data.data);
        setNotices(noticesRes.data.data.slice(0, 3)); // Only show top 3
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    if (role === 'admin') {
      return (
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-3xl font-semibold text-slate-800 tracking-tight">System Overview</h2>
              <p className="text-slate-500 font-medium">Real-time performance metrics and insights</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="border-none shadow-soft p-6">
                <Skeleton className="w-12 h-12 rounded-2xl mb-4" />
                <Skeleton className="h-8 w-16 mb-2" />
                <Skeleton className="h-3 w-24" />
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-2 shadow-soft border-none p-8">
              <Skeleton className="h-6 w-48 mb-8" />
              <div className="flex items-end justify-between h-56 gap-4">
                {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-3">
                    <Skeleton className={`w-full rounded-2xl h-${[32, 48, 24, 56, 40, 52, 36][i-1]}`} />
                    <Skeleton className="h-2 w-8" />
                  </div>
                ))}
              </div>
            </Card>

            <div className="space-y-8">
              <Skeleton className="h-64 w-full rounded-[2rem]" />
              <Card className="shadow-soft border-none p-6">
                <Skeleton className="h-5 w-32 mb-5" />
                <div className="space-y-5">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex gap-4">
                      <Skeleton className="w-10 h-10 rounded-2xl shrink-0" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-2 w-16" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-2 w-12" />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-8">
        <div className="flex justify-between items-end">
          <div className="space-y-1">
             <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Welcome back</h2>
             <p className="text-slate-500 font-medium">Here's what's happening in your classes today.</p>
          </div>
          <div className="hidden md:block">
             <Skeleton className="h-24 w-48 rounded-[2rem]" />
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 shadow-soft border-none p-8">
             <Skeleton className="h-8 w-64 mb-8" />
             <Skeleton className="h-48 w-full rounded-[2rem]" />
          </Card>
          <Card className="shadow-soft border-none p-8">
             <Skeleton className="h-6 w-32 mb-6" />
             <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <Skeleton key={i} className="h-20 w-full rounded-2xl" />
                ))}
             </div>
          </Card>
        </div>
      </div>
    );
  }


  const adminStats = [
    { label: 'Total Students', value: stats?.total_students || 0, change: 'Real-time', icon: Users, color: 'indigo' },
    { label: 'Total Teachers', value: stats?.total_teachers || 0, change: 'Real-time', icon: User, color: 'purple' },
    { label: 'Total Classes', value: stats?.total_classrooms || 0, change: 'Real-time', icon: BookOpen, color: 'emerald' },
    { label: 'Avg Attendance', value: `${stats?.avg_attendance || 0}%`, change: 'Current', icon: BarChart2, color: 'blue' },
  ];

  if (role === 'admin') {
    return (
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-semibold text-slate-800 tracking-tight">System Overview</h2>
            <p className="text-slate-500 font-medium">Real-time performance metrics and insights</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {adminStats.map((stat) => {
            const colors = {
              indigo: 'bg-indigo-50 text-indigo-600',
              purple: 'bg-purple-50 text-purple-600',
              emerald: 'bg-emerald-50 text-emerald-600',
              blue: 'bg-blue-50 text-blue-600'
            };
            const overlayColors = {
              indigo: 'bg-indigo-500/5',
              purple: 'bg-purple-500/5',
              emerald: 'bg-emerald-500/5',
              blue: 'bg-blue-500/5'
            };

            return (
              <Card key={stat.label} className="group hover:scale-[1.02] hover:shadow-xl transition-all duration-300 overflow-hidden relative border-none shadow-soft">
                <div className={`absolute top-0 right-0 w-24 h-24 ${overlayColors[stat.color]} rounded-full -mr-8 -mt-8 group-hover:scale-150 transition-transform duration-500`} />
                <div className="flex justify-between items-start relative z-10">
                  <div className={`p-3 rounded-2xl ${colors[stat.color]}`}>
                    <stat.icon size={24} />
                  </div>
                </div>
                <div className="mt-5 relative z-10">
                  <h3 className="text-3xl font-semibold text-slate-800 tracking-tight">{stat.value}</h3>
                  <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mt-1">{stat.label}</p>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Middle Section: Insights & Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 shadow-soft border-none p-8">
            <div className="flex justify-between items-center mb-8">
               <div className="flex items-center gap-3">
                  <div className="w-1.5 h-6 bg-brand-600 rounded-full" />
                  <h3 className="text-xl font-semibold text-slate-800 tracking-tight">Attendance Dynamics</h3>
               </div>
            </div>
            
            <div className="flex items-end justify-between h-56 gap-4">
               {(stats?.attendance_chart?.data || [0,0,0,0,0,0,0]).map((val, idx) => (
                 <div key={idx} className="flex-1 flex flex-col items-center group gap-3">
                    <div className="w-full relative">
                        <div 
                          className={`w-full rounded-2xl bg-indigo-500/10 group-hover:bg-indigo-500/20 transition-all duration-300 relative flex items-end justify-center overflow-hidden`}
                          style={{ height: `${val*1.5}px` }}
                        >
                           <div className="w-full bg-brand-600 rounded-2xl transition-all duration-500" style={{ height: `${val}%` }} />
                        </div>
                    </div>
                    <span className="text-[10px] font-semibold text-slate-400 group-hover:text-brand-600 transition-colors uppercase tracking-wider">
                       {stats?.attendance_chart?.labels?.[idx] || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][idx]}
                    </span>
                 </div>
               ))}
            </div>
          </Card>

          <div className="space-y-8">
            <Card className="shadow-soft border-none bg-slate-900 text-white p-8 overflow-hidden relative">
               <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500 rounded-full blur-[80px] opacity-20 -mr-16 -mt-16" />
               <h3 className="text-xl font-semibold mb-6 flex items-center gap-2 relative z-10">
                  <Target size={20} className="text-brand-400" /> Command Center
               </h3>
               <div className="grid grid-cols-1 gap-3 relative z-10">
                  {[
                    { label: 'Enrol Student', path: '/students', icon: Users, color: 'bg-indigo-500' },
                    { label: 'Teacher Board', path: '/teachers', icon: User, color: 'bg-purple-500' },
                    { label: 'School Notices', path: '/notices', icon: Bell, color: 'bg-amber-500' }
                  ].map(action => (
                    <button 
                      key={action.label}
                      onClick={() => navigate(action.path)}
                      className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 hover:border-white/20 transition-all group"
                    >
                       <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-xl ${action.color}`}>
                             <action.icon size={18} className="text-white" />
                          </div>
                          <span className="text-sm font-semibold text-slate-200">{action.label}</span>
                       </div>
                       <ChevronRight size={16} className="text-slate-600 group-hover:text-white transition-all translate-x-0 group-hover:translate-x-1" />
                    </button>
                  ))}
               </div>
            </Card>

            <Card className="shadow-soft border-none p-6">
                <h3 className="text-lg font-semibold text-slate-800 mb-5">Latest Notices</h3>
                <div className="space-y-5">
                   {notices.length > 0 ? notices.map((notice) => (
                      <div key={notice.id} className="flex gap-4">
                         <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-400">
                            <Bell size={18} />
                         </div>
                         <div className="flex-1 border-b border-slate-50 pb-4">
                            <p className="text-xs font-semibold text-brand-600 uppercase tracking-wider mb-0.5">{notice.type || 'Notice'}</p>
                            <p className="text-sm font-semibold text-slate-800 leading-tight">{notice.title}</p>
                            <p className="text-[10px] font-medium text-slate-400 mt-1">{new Date(notice.created_at).toLocaleDateString()}</p>
                         </div>
                      </div>
                   )) : (
                     <div className="text-center py-4 text-slate-400 italic text-sm">No recent notices</div>
                   )}
                </div>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // TEACHER / STUDENT VIEW
  const assignedClass = role === 'teacher' ? user?.teacher?.classroom : user?.student?.classroom;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
           <div className="flex items-center gap-3 mb-2">
              <span className="px-2 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-semibold rounded-lg uppercase tracking-wider">Active Status</span>
              {assignedClass && (
                <span className="px-2 py-1 bg-brand-50 text-brand-600 text-[10px] font-semibold rounded-lg uppercase tracking-wider">
                  Assigned: {assignedClass.name}
                </span>
              )}
           </div>
           <h2 className="text-4xl font-semibold text-slate-800 tracking-tight">
             Hi, {user?.name || (role ? role.charAt(0).toUpperCase() + role.slice(1) : 'User')}
           </h2>
           <p className="text-slate-500 font-medium text-lg italic opacity-70 mt-1">Ready for today's session?</p>
        </div>
        <div className="text-right hidden md:block">
           <div className="p-4 bg-white rounded-[2rem] shadow-soft border border-slate-100">
             <div className="flex items-center gap-3 text-indigo-600">
                <Clock size={20} />
                <p className="text-2xl font-semibold tracking-tight">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
             </div>
             <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mt-1.5">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
           </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 shadow-soft border-none p-8 overflow-hidden relative">
          <div className="absolute top-0 right-0 p-8 opacity-5">
             <Calendar size={180} />
          </div>
          <div className="flex justify-between items-center mb-8 relative z-10">
            <h3 className="font-semibold text-2xl text-slate-800 tracking-tight flex items-center gap-3">
              <Calendar size={24} className="text-brand-600"/> {role === 'teacher' ? 'Your Assigned Classroom' : 'Current Schedule'}
            </h3>
          </div>
          
          <div className="relative z-10">
            {role === 'teacher' && assignedClass ? (
              <div className="bg-indigo-50 border border-indigo-100 rounded-[2rem] p-8 flex items-center justify-between group hover:shadow-xl transition-all duration-300">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-white rounded-3xl shadow-soft flex items-center justify-center text-indigo-600">
                    <BookOpen size={32} />
                  </div>
                  <div>
                    <h4 className="text-3xl font-semibold text-slate-800 leading-none mb-2">{assignedClass.name}</h4>
                    <p className="text-brand-600 font-semibold text-[10px] uppercase tracking-wider flex items-center gap-2">
                       <Users size={12} /> Capacity: {assignedClass.capacity} Students
                    </p>
                  </div>
                </div>
                <button className="p-4 bg-white rounded-2xl shadow-soft text-slate-400 group-hover:text-indigo-600 transition-colors">
                  <ChevronRight size={24} />
                </button>
              </div>
            ) : (
              <div className="bg-slate-50 rounded-[1.5rem] p-10 text-center flex flex-col items-center justify-center text-slate-400 border-2 border-dashed">
                 <Clock size={48} className="mb-4 opacity-20" />
                 <p className="font-bold">{role === 'teacher' ? 'You haven\'t been assigned a classroom yet.' : 'No classes scheduled for today.'}</p>
                 <p className="text-sm mt-1">Check back later for updates from the administration.</p>
              </div>
            )}
          </div>
        </Card>

        <div className="space-y-8">
          <Card className="shadow-soft border-none bg-gradient-to-br from-indigo-600 to-indigo-800 text-white p-8 overflow-hidden relative">
             <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full blur-3xl -mr-16 -mt-16" />
             <h3 className="font-semibold text-xl mb-6 flex items-center gap-2">
               <Bell size={20} className="text-brand-300"/> Notice Board
             </h3>
             <div className="space-y-4">
                {notices.length > 0 ? notices.map((notice) => (
                  <div key={notice.id} className="p-4 bg-white/10 rounded-2xl border border-white/10 hover:bg-white/20 transition-all cursor-pointer group">
                     <p className="text-sm font-bold leading-snug group-hover:translate-x-1 transition-transform">{notice.title}</p>
                     <p className="text-[10px] text-indigo-300 font-bold uppercase tracking-widest mt-2">{new Date(notice.created_at).toLocaleDateString()}</p>
                  </div>
                )) : (
                  <p className="text-sm text-indigo-200 italic">No announcements today.</p>
                )}
             </div>
             <button 
               onClick={() => navigate('/notices')}
               className="w-full mt-6 py-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/60 hover:text-white transition-colors"
             >
                View All Announcements
             </button>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DashboardContent;