import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Users, BookOpen, Calendar, CheckSquare, 
  FileText, BarChart2, Bell, X, User, GraduationCap,
  LayoutDashboard, Settings, HelpCircle, ChevronRight
} from 'lucide-react';

function Sidebar({ role, isOpen, setIsOpen, user }) { 
  // Ensure user always exists
  const safeUser = user || {};
  
  const commonMenus = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { id: 'notices', label: 'Notice Board', icon: Bell, path: '/notices' },
  ];

  const roleMenus = {
    admin: [
      { id: 'students', label: 'Students', icon: Users, path: '/students' },
      { id: 'teachers', label: 'Teachers', icon: User, path: '/teachers' },
      { id: 'classes', label: 'Classes', icon: BookOpen, path: '/classes' },
      { id: 'timetable', label: 'Timetable', icon: Calendar, path: '/timetable' },
      { id: 'fees', label: 'Fee Management', icon: FileText, path: '/fees' },
    ],
    teacher: [
      { id: 'attendance', label: 'Attendance', icon: CheckSquare, path: '/attendance' },
      { id: 'grades', label: 'Grades & Marks', icon: GraduationCap, path: '/grades' },
      { id: 'homework', label: 'Homework & Diary', icon: BookOpen, path: '/homework' },
      { id: 'timetable', label: 'My Schedule', icon: Calendar, path: '/timetable' },
    ],
    student: [
      { id: 'homework', label: 'Homework', icon: BookOpen, path: '/homework' },
      { id: 'timetable', label: 'Timetable', icon: Calendar, path: '/timetable' },
      { id: 'attendance', label: 'My Attendance', icon: CheckSquare, path: '/attendance' },
      { id: 'fees', label: 'My Fees', icon: FileText, path: '/fees' },
      { id: 'grades', label: 'Report Card', icon: GraduationCap, path: '/grades' },
    ]
  };

  const menuItems = [...commonMenus.slice(0,1), ...(roleMenus[role] || []), ...commonMenus.slice(1)];

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={`fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsOpen(false)}
      />
      
      {/* Sidebar Container */}
      <div className={`fixed inset-y-0 left-0 w-64 bg-slate-800 text-slate-200 z-50 transform transition-transform duration-500 cubic-bezier(0.16, 1, 0.3, 1) md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'} border-r border-slate-700/50 shadow-xl`}>
        
        {/* Header / Logo */}
        <div className="p-6 flex justify-between items-center border-b border-slate-700/30">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-brand-500 to-brand-600 p-2 rounded-xl shadow-lg shadow-brand-500/10">
              <GraduationCap size={22} className="text-white" />
            </div>
            <div>
              <span className="text-xl font-semibold tracking-tight text-white">EduNexus</span>
              <p className="text-[10px] uppercase tracking-wider font-medium text-slate-400 -mt-0.5">Management</p>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="md:hidden text-slate-500 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="px-4 py-6 space-y-1 overflow-y-auto max-h-[calc(100vh-180px)] custom-scrollbar">
          <p className="px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Main Navigation</p>
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.id}
                to={item.path} 
                onClick={() => setIsOpen(false)}
                className={({ isActive }) => `group w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive 
                    ? 'bg-brand-500 text-white shadow-soft-lg' 
                    : 'text-slate-400 hover:bg-slate-700/50 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon size={18} className="group-hover:scale-110 transition-transform" />
                  <span className="text-sm font-semibold">{item.label}</span>
                </div>
                <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity translate-x-1" />
              </NavLink>
            );
          })}
          
          <div className="pt-6">
            <p className="px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Support</p>
            <NavLink 
              to="/settings"
              onClick={() => setIsOpen(false)}
              className={({ isActive }) => `w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-semibold ${
                isActive ? 'bg-brand-500 text-white shadow-soft-lg' : 'text-slate-400 hover:bg-slate-700/50 hover:text-white'
              }`}
            >
              <Settings size={18} />
              <span>Settings</span>
            </NavLink>
            <NavLink 
              to="/help-center"
              onClick={() => setIsOpen(false)}
              className={({ isActive }) => `w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-semibold ${
                isActive ? 'bg-brand-500 text-white shadow-soft-lg' : 'text-slate-400 hover:bg-slate-700/50 hover:text-white'
              }`}
            >
              <HelpCircle size={18} />
              <span>Help Center</span>
            </NavLink>
          </div>
        </div>

        {/* User Profile Section */}
        <div className="absolute bottom-0 w-full p-4 border-t border-slate-800 bg-slate-950/30">
          <NavLink 
            to="/settings"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-800/50 transition-colors cursor-pointer group"
          >
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm shadow-inner overflow-hidden">
                {safeUser?.profile_image ? (
                  <img src={safeUser.profile_image} alt="User" className="w-full h-full object-cover" />
                ) : (
                  role ? role[0].toUpperCase() : '?'
                )}
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-slate-900 rounded-full" />
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-semibold text-white truncate capitalize">{safeUser?.name || role}</p>
              <p className="text-[10px] text-slate-500 font-medium tracking-wider uppercase">Active Session</p>
            </div>
            <Settings size={16} className="text-slate-600 group-hover:text-slate-400 transition-colors" />
          </NavLink>
        </div>
      </div>
    </>
  );
}

export default Sidebar;