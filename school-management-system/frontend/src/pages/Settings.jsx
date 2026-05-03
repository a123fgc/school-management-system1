import React, { useState } from 'react';
import { User, Lock, Bell, Shield, Camera, Check } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { toast } from 'react-toastify';
import api from '../services/api';

const Settings = ({ user, onUpdateUser }) => {
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    profile_image: user?.profile_image || ''
  });

  const [passwordData, setPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await api.put('/update-profile', {
        name: profileData.name,
        profile_image: profileData.profile_image
      });
      toast.success('Profile updated successfully!');
      if (onUpdateUser) onUpdateUser(res.data.user);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return toast.error('New passwords do not match');
    }
    try {
      setLoading(true);
      await api.put('/change-password', {
        oldPassword: passwordData.oldPassword,
        newPassword: passwordData.newPassword
      });
      toast.success('Password changed successfully!');
      setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileData(prev => ({ ...prev, profile_image: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in">
      <div className="flex flex-col gap-1">
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Account Settings</h2>
        <p className="text-slate-500 font-medium">Manage your profile, security and preferences</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Navigation Tabs (Visual only for now) */}
        <div className="space-y-2">
          {[
            { id: 'profile', label: 'Profile Info', icon: User, active: true },
            { id: 'security', label: 'Security', icon: Lock },
            { id: 'notifications', label: 'Notifications', icon: Bell },
            { id: 'privacy', label: 'Privacy', icon: Shield },
          ].map((item) => (
            <button
              key={item.id}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 ${
                item.active 
                ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20' 
                : 'text-slate-500 hover:bg-white hover:shadow-sm'
              }`}
            >
              <item.icon size={18} />
              <span className="font-bold text-sm">{item.label}</span>
            </button>
          ))}
        </div>

        {/* Settings Forms */}
        <div className="md:col-span-2 space-y-8">
          {/* Profile Section */}
          <Card className="overflow-hidden border-none shadow-xl shadow-slate-200/50">
            <div className="p-6 border-b border-slate-50 bg-slate-50/50">
              <h3 className="font-black text-slate-800">Profile Information</h3>
            </div>
            <form onSubmit={handleProfileUpdate} className="p-8 space-y-6">
              <div className="flex flex-col items-center sm:flex-row gap-8">
                <div className="relative group">
                  <div className="w-24 h-24 rounded-[2rem] bg-gradient-to-br from-brand-400 to-brand-600 p-1 shadow-lg overflow-hidden">
                    {profileData.profile_image ? (
                      <img src={profileData.profile_image} alt="Profile" className="w-full h-full object-cover rounded-[1.8rem]" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white text-3xl font-black">
                        {user?.name?.[0].toUpperCase()}
                      </div>
                    )}
                  </div>
                  <label className="absolute -bottom-2 -right-2 p-2 bg-white rounded-xl shadow-xl border border-slate-100 cursor-pointer hover:scale-110 transition-transform text-brand-600">
                    <Camera size={18} />
                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                  </label>
                </div>
                <div className="flex-1 space-y-1 text-center sm:text-left">
                  <h4 className="text-xl font-black text-slate-900">{profileData.name || 'Your Name'}</h4>
                  <p className="text-slate-500 font-medium">{profileData.email}</p>
                  <p className="text-[10px] font-bold text-brand-500 uppercase tracking-widest mt-2 px-2 py-1 bg-brand-50 inline-block rounded-lg">{user?.role}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Full Name</label>
                  <input 
                    type="text" 
                    value={profileData.name}
                    onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-100 focus:bg-white focus:ring-4 focus:ring-brand-500/5 focus:border-brand-500 transition-all outline-none font-semibold text-slate-700"
                    placeholder="Enter your name"
                  />
                </div>
              </div>

              <Button type="submit" disabled={loading} className="w-full sm:w-auto px-8">
                {loading ? 'Saving...' : 'Save Changes'}
              </Button>
            </form>
          </Card>

          {/* Password Section */}
          <Card className="overflow-hidden border-none shadow-xl shadow-slate-200/50">
            <div className="p-6 border-b border-slate-50 bg-slate-50/50">
              <h3 className="font-black text-slate-800">Change Password</h3>
            </div>
            <form onSubmit={handleChangePassword} className="p-8 space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Current Password</label>
                  <input 
                    type="password" 
                    value={passwordData.oldPassword}
                    onChange={(e) => setPasswordData({...passwordData, oldPassword: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-100 focus:bg-white focus:ring-4 focus:ring-brand-500/5 focus:border-brand-500 transition-all outline-none font-semibold text-slate-700"
                    placeholder="••••••••"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest">New Password</label>
                    <input 
                      type="password" 
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-100 focus:bg-white focus:ring-4 focus:ring-brand-500/5 focus:border-brand-500 transition-all outline-none font-semibold text-slate-700"
                      placeholder="••••••••"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Confirm Password</label>
                    <input 
                      type="password" 
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-100 focus:bg-white focus:ring-4 focus:ring-brand-500/5 focus:border-brand-500 transition-all outline-none font-semibold text-slate-700"
                      placeholder="••••••••"
                    />
                  </div>
                </div>
              </div>

              <Button variant="secondary" type="submit" disabled={loading} className="w-full sm:w-auto px-8">
                {loading ? 'Updating...' : 'Update Password'}
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Settings;
