import React, { useState, useEffect } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import Card from '../ui/Card';
import api from '../../services/api';
import FormError from '../ui/FormError';
import Skeleton from '../ui/Skeleton';
import { Bell, Calendar as CalendarIcon, Info, Plus, X, Trash2 } from 'lucide-react';
import Badge from '../ui/Badge';


const NoticesFeature = ({ role }) => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const res = await api.get('/notices');
      setNotices(res.data.data);
    } catch (err) {
      toast.error("Failed to fetch notices", { autoClose: 5000 });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const validationSchema = Yup.object().shape({
    title: Yup.string().required('Title is required'),
    description: Yup.string().required('Description is required'),
    type: Yup.string().required('Category is required')
  });

  const handleAddNotice = async (values, { setSubmitting, resetForm }) => {
    try {
      await api.post('/notices', values);
      toast.success("Notice published successfully", { autoClose: 5000 });
      resetForm();
      setIsFormOpen(false);
      fetchNotices();
    } catch (err) {
      toast.error("Failed to post notice", { autoClose: 5000 });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this announcement?")) {
      try {
        await api.delete(`/notices/${id}`);
        toast.success("Notice removed", { autoClose: 5000 });
        fetchNotices();
      } catch (err) {
        toast.error("Failed to delete notice", { autoClose: 5000 });
      }
    }
  };

  if (loading && !isFormOpen) {
    return (
      <div className="space-y-8 animate-in">
        <div className="flex justify-between items-center bg-white p-8 rounded-[2rem] shadow-soft border border-slate-100">
          <div className="space-y-2">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          {role === 'admin' && <Skeleton className="h-12 w-48 rounded-xl" />}
        </div>
        <div className="grid gap-6">
          {[1, 2, 3].map(i => (
            <Card key={i} className="border-none shadow-soft p-8 space-y-6">
               <div className="flex items-center gap-3">
                  <Skeleton className="h-6 w-16 rounded-lg" />
                  <Skeleton className="h-3 w-24" />
               </div>
               <div className="space-y-3">
                  <Skeleton className="h-8 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/2" />
               </div>
               <div className="flex justify-between items-center pt-4 border-t border-slate-50">
                  <Skeleton className="h-3 w-32" />
                  <Skeleton className="h-10 w-24 rounded-xl" />
               </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }


  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center bg-white p-8 rounded-[2rem] shadow-soft border border-slate-100">
        <div>
          <h2 className="text-3xl font-semibold text-slate-800 tracking-tight">Notice Board</h2>
          <p className="text-slate-500 font-medium">System announcements and critical updates</p>
        </div>
        {role === 'admin' && (
          <button 
            onClick={() => setIsFormOpen(!isFormOpen)}
            className="flex items-center gap-2 px-6 py-3 bg-brand-600 text-white text-xs font-semibold uppercase tracking-wider rounded-xl hover:bg-brand-700 transition-all shadow-soft-lg group"
          >
            {isFormOpen ? <X size={18} /> : <Plus size={18} className="group-hover:rotate-90 transition-transform" />}
            {isFormOpen ? 'Cancel' : 'Post Announcement'}
          </button>
        )}
      </div>

      {isFormOpen && (
        <Card className="p-8 border-none shadow-soft-xl animate-in slide-in-from-top-4 duration-300">
          <h3 className="text-xl font-semibold text-slate-800 mb-6 flex items-center gap-2">
             <Bell size={20} className="text-brand-500" /> New Announcement
          </h3>
          <Formik
            initialValues={{ title: '', description: '', type: 'General' }}
            validationSchema={validationSchema}
            onSubmit={handleAddNotice}
          >
            {({ isSubmitting, errors, touched }) => (
              <Form className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2 relative">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 ml-1">Title</label>
                    <Field 
                      name="title"
                      className={`w-full bg-slate-50 border rounded-2xl p-4 text-sm font-semibold text-slate-800 focus:ring-2 outline-none transition-all ${errors.title && touched.title ? 'border-red-500 focus:ring-red-100' : 'border-transparent focus:ring-brand-500/20'}`}
                      placeholder="Ex: Annual Sports Day"
                    />
                    <ErrorMessage name="title">
                      {msg => <FormError message={msg} />}
                    </ErrorMessage>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 ml-1">Category</label>
                    <Field 
                      as="select"
                      name="type"
                      className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-brand-500/20 outline-none appearance-none"
                    >
                      <option>General</option>
                      <option>Urgent</option>
                      <option>Holiday</option>
                      <option>Academic</option>
                      <option>Event</option>
                    </Field>
                  </div>
                </div>
                <div className="space-y-2 relative">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 ml-1">Description</label>
                  <Field 
                    as="textarea"
                    name="description"
                    rows={4}
                    className={`w-full bg-slate-50 border rounded-2xl p-4 text-sm font-semibold text-slate-800 focus:ring-2 outline-none resize-none transition-all ${errors.description && touched.description ? 'border-red-500 focus:ring-red-100' : 'border-transparent focus:ring-brand-500/20'}`}
                    placeholder="Write the full announcement details here..."
                  />
                  <ErrorMessage name="description">
                    {msg => <FormError message={msg} />}
                  </ErrorMessage>
                </div>
                <div className="flex justify-end pt-2">
                  <button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="px-10 py-4 bg-brand-600 text-white text-xs font-semibold uppercase tracking-wider rounded-2xl shadow-soft-lg hover:bg-brand-700 transition-all disabled:opacity-50"
                  >
                    {isSubmitting ? 'Publishing...' : 'Publish to Board'}
                  </button>
                </div>
              </Form>
            )}
          </Formik>
        </Card>
      )}

      <div className="grid gap-6">
        {loading && notices.length === 0 ? (
          [...Array(3)].map((_, i) => (
             <Card key={i} className="p-8 space-y-4 shadow-soft border-none bg-white">
                <div className="space-y-3">
                   <div className="flex gap-3">
                      <Skeleton className="h-5 w-20" />
                      <Skeleton className="h-3 w-32 ml-auto" />
                   </div>
                   <Skeleton className="h-8 w-2/3" />
                   <Skeleton className="h-4 w-full" />
                   <Skeleton className="h-4 w-1/2" />
                </div>
             </Card>
          ))
        ) : notices.length > 0 ? notices.map(n => (
          <Card key={n.id} className="group border-none shadow-soft hover:shadow-xl hover:translate-y-[-2px] transition-all duration-300 p-8 relative overflow-hidden bg-white">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-brand-600 rounded-full" />
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div className="flex-1 space-y-4">
                <div className="flex items-center gap-3">
                   <Badge variant="blue" className="bg-brand-50 text-brand-600 border-none">{n.type || 'General'}</Badge>
                   <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                      <CalendarIcon size={12} />
                      {new Date(n.created_at).toLocaleDateString()}
                   </div>
                </div>
                <div>
                   <h3 className="text-2xl font-semibold text-slate-800 tracking-tight mb-2 group-hover:text-brand-600 transition-colors">
                      {n.title}
                   </h3>
                   <p className="text-slate-500 leading-relaxed max-w-3xl">
                      {n.description}
                   </p>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-widest pt-2">
                   <Info size={12} className="text-brand-300" />
                   Posted by School Administration
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                {role === 'admin' && (
                  <button 
                    onClick={() => handleDelete(n.id)}
                    className="p-3 text-slate-300 hover:text-brand-error hover:bg-rose-50 rounded-xl transition-all"
                    title="Delete Notice"
                  >
                    <Trash2 size={20} />
                  </button>
                )}
                <button className="px-6 py-3 bg-slate-50 text-slate-600 text-xs font-semibold uppercase tracking-wider rounded-xl hover:bg-slate-100 transition-all">
                   Details
                </button>
              </div>
            </div>
          </Card>
        )) : (
          <div className="text-center py-24 bg-white rounded-[2.5rem] shadow-soft border border-slate-100">
             <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-200">
                <Bell size={40} />
             </div>
             <p className="text-slate-500 font-semibold text-xl">No active announcements</p>
             <p className="text-slate-400 text-sm mt-2 max-w-xs mx-auto">We'll notify you when critical updates or news are posted to the board.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NoticesFeature;
