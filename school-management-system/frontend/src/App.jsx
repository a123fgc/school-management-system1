import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { Menu, Search, Bell, LogOut } from 'lucide-react';
import Classes from "./pages/Classes";
import FeesManagement from "./pages/FeesManagement";
import api from './services/api';

// Layout Components
import Sidebar from './components/layout/Sidebar';
import LoginScreen from './components/layout/LoginScreen';

// Feature Components
import DashboardContent from './components/features/DashboardContent';
import AttendanceFeature from './components/features/AttendanceFeature';
import TimetableFeature from './components/features/TimetableFeature';
import GradesFeature from './components/features/GradesFeature';
import HomeworkFeature from './components/features/HomeworkFeature';
import NoticesFeature from './components/features/NoticesFeature';
import AddStudent from './components/features/AddStudent';
import AddTeacher from './components/features/AddTeacher';
import AdminUserManagement from './components/admin/AdminUserManagement';
import ChatBot from './components/features/ChatBot';
import Settings from './pages/Settings';
import HelpCenter from './pages/HelpCenter';


import RequireRole from './components/auth/RequireRole';


// Profile Avatar uses useNavigate hook (must be inside Router context, so it's a separate component)
function ProfileAvatar({ currentUser }) {
  const navigate = useNavigate();
  return (
    <div
      onClick={() => navigate('/settings')}
      className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-500 to-brand-600 p-0.5 shadow-md cursor-pointer hover:scale-105 active:scale-95 transition-all overflow-hidden"
    >
      {currentUser?.profile_image ? (
        <img src={currentUser.profile_image} alt="User" className="w-full h-full object-cover rounded-[10px]" />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-white font-bold text-xs">
          {currentUser?.name?.[0]?.toUpperCase() ?? '?'}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [cachedRole, setCachedRole] = useState(() => localStorage.getItem('school_role'));
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('school_token');
    if (token) {
      api.get('/user')
        .then(response => {
          setCurrentUser(response.data);
          setCachedRole(response.data?.role ?? null);
          if (response.data?.role) {
            localStorage.setItem('school_role', response.data.role);
          } else {
            localStorage.removeItem('school_role');
          }
        })
        .catch(() => {
          localStorage.removeItem('school_token');
          localStorage.removeItem('school_role');
          setCachedRole(null);
          setCurrentUser(null);
        })
        .finally(() => {
          setIsInitializing(false);
        });
    } else {
      setIsInitializing(false);
    }
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      localStorage.removeItem('school_token');
      localStorage.removeItem('school_role');
      setCachedRole(null);
      setCurrentUser(null);
    };

    window.addEventListener('auth-unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth-unauthorized', handleUnauthorized);
  }, []);

  useEffect(() => {
    if (currentUser) {
      // Fetch Students
      api.get('/students').then(res => setStudents(res.data.data));
      // Fetch Teachers
      api.get('/teachers').then(res => setTeachers(res.data.data));
    }
  }, [currentUser]);

  const location = useLocation();
  const userRole = currentUser?.role ?? (isInitializing ? cachedRole : null);
  const hasSessionToken = Boolean(localStorage.getItem('school_token'));


  // LOGIN FUNCTION
  const handleLogin = async (email, password) => {
    try {
      const response = await api.post('/login', {
        email: email.trim(),
        password,
        device_name: 'webapp'
      });

      const { token, user } = response.data;
      localStorage.setItem('school_token', token);
      localStorage.setItem('school_role', user.role);
      setCachedRole(user.role);
      setCurrentUser(user);
      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        message: error.response?.data?.message || "Invalid email or password"
      };
    }
  };

  // LOGOUT FUNCTION
  const handleLogout = async () => {
    try {
      await api.post('/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('school_token');
      localStorage.removeItem('school_role');
      setCachedRole(null);
      setCurrentUser(null);
    }
  };

  // Dynamic Page Title
  const getPageTitle = () => {
    const path = location.pathname.replace("/", "");
    if (!path) return "Dashboard";

    const normalized = path.replace("-", " ");
    return normalized
      .split("/")
      .slice(-1)[0]
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  // If not logged in → show login only
  if (!currentUser && !isInitializing) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-600">
      <Sidebar role={userRole} isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} user={currentUser} />

      <div className="md:ml-64 transition-all duration-300">
        {/* MODERN HEADER */}
        <header className="header-glass sticky top-0 z-20 transition-all duration-300">
          <div className="flex items-center justify-between px-6 py-4 md:px-10">
            <div className="flex items-center gap-5">
              <button
                className="md:hidden p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 shadow-sm hover:shadow-md transition-all active:scale-95"
                onClick={() => setIsSidebarOpen(true)}
              >
                <Menu size={22} />
              </button>

              <div className="hidden sm:block">
                <h1 className="text-xl font-semibold text-slate-800 tracking-tight leading-none">
                  {getPageTitle()}
                </h1>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <p className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">
                    SYSTEM STATUS: OPTIMAL
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden lg:flex items-center gap-3 px-4 py-2 rounded-xl bg-white border border-slate-200/60 focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-500/5 transition-all shadow-sm">
                <Search size={18} className="text-slate-400" />
                <input
                  className="bg-transparent text-sm font-medium outline-none w-56 placeholder:text-slate-400"
                  placeholder="Universal Search..."


                />
              </div>

              <div className="flex items-center gap-2 border-l border-slate-200 pl-4 ml-1">
                <button className="p-2.5 rounded-xl text-slate-500 hover:bg-slate-100 transition-colors relative">
                  <Bell size={20} />
                  <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 border-2 border-white rounded-full" />
                </button>

                <ProfileAvatar currentUser={currentUser} />

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 text-rose-600 text-xs font-semibold uppercase tracking-wider border border-rose-100 hover:bg-rose-100/50 transition-all active:scale-95 group shadow-sm"
                >
                  <LogOut size={16} className="group-hover:translate-x-0.5 transition-transform" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            </div>
          </div>
        </header>


        <main className="p-4 md:p-8">
          <div className="max-w-6xl mx-auto">
            <Routes>
              <Route path="/" element={<DashboardContent role={userRole} user={currentUser} />} />
              <Route path="/attendance" element={<AttendanceFeature role={userRole} />} />
              <Route path="/timetable" element={<TimetableFeature />} />
              <Route path="/grades" element={<GradesFeature role={userRole} />} />
              <Route path="/homework" element={<HomeworkFeature role={userRole} />} />
              <Route path="/notices" element={<NoticesFeature role={userRole} />} />
              <Route path="/settings" element={<Settings user={currentUser} onUpdateUser={setCurrentUser} />} />
              <Route path="/help-center" element={<HelpCenter />} />


              <Route
                path="/students"
                element={
                  <RequireRole
                    allowedRoles="admin"
                    currentRole={userRole}
                    isCheckingAuth={isInitializing && hasSessionToken}
                  >
                    <AddStudent data={students} setData={setStudents} />
                  </RequireRole>
                }
              />


              <Route
                path="/teachers"
                element={
                  <RequireRole
                    allowedRoles="admin"
                    currentRole={userRole}
                    isCheckingAuth={isInitializing && hasSessionToken}
                  >
                    <AddTeacher data={teachers} setData={setTeachers} />
                  </RequireRole>
                }
              />


              <Route
                path="/admin/users"
                element={
                  <RequireRole
                    allowedRoles="admin"
                    currentRole={userRole}
                    isCheckingAuth={isInitializing && hasSessionToken}
                  >
                    <AdminUserManagement users={users} setUsers={setUsers} />
                  </RequireRole>
                }
              />


              <Route
                path="/classes"
                element={
                  <RequireRole
                    allowedRoles="admin"
                    currentRole={userRole}
                    isCheckingAuth={isInitializing && hasSessionToken}
                  >
                    <Classes />
                  </RequireRole>
                }
              />


              <Route
                path="/fees"
                element={
                  <RequireRole
                    allowedRoles="admin"
                    currentRole={userRole}
                    isCheckingAuth={isInitializing && hasSessionToken}
                  >
                    <FeesManagement role={userRole} />
                  </RequireRole>
                }
              />


              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </div>
        </main>

        {/* AI Chatbot */}
        <ChatBot />
      </div>
      <ToastContainer 
        position="top-right" 
        autoClose={4000} 
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />
    </div>

  );
}