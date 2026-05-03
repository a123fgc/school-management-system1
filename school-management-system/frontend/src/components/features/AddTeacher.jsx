import React, { useState, useEffect } from 'react';
import { Trash2, Plus, Mail, X, Edit } from 'lucide-react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import Card from '../ui/Card';
import Button from '../ui/Button';
import api from '../../services/api';
import FormError from '../ui/FormError';
import Skeleton from '../ui/Skeleton';

const AddTeacher = ({ data, setData }) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [listLoading, setListLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editingTeacher, setEditingTeacher] = useState(null);

  // Redundant internal fetch removed. App.jsx handles global teacher state.
  useEffect(() => {
    if (!data || data.length === 0) {
      setListLoading(true);
      // Brief delay to prevent 'flash' and show the skeleton properly
      const timer = setTimeout(() => setListLoading(false), 400);
      return () => clearTimeout(timer);
    } else {
      setListLoading(false);
    }
  }, [data]);

  const validationSchema = Yup.object().shape({
    name: Yup.string().required('Name is required'),
    subject: Yup.string().required('Subject specialization is required'),
    email: Yup.string().email('Invalid email').required('Email is required'),
    password: Yup.string().when('isEdit', {
      is: false,
      then: (schema) => schema.required('Password is required').min(6, 'Min 6 characters'),
      otherwise: (schema) => schema.optional()
    })
  });

  const initialValues = {
    name: editingTeacher?.name || '',
    subject: editingTeacher?.subject || '',
    email: editingTeacher?.email || '',
    password: 'password123',
    isEdit: !!editingId
  };

  const handleSubmit = async (values, { resetForm, setSubmitting }) => {
    try {
      if (editingId) {
        const res = await api.put(`/teachers/${editingId}`, {
          name: values.name,
          email: values.email,
          specialization: values.subject
        });

        setData(data.map(t => t.id === editingId ? res.data.data : t));
        toast.success("Teacher updated successfully", { autoClose: 5000 });
        setEditingId(null);
        setEditingTeacher(null);
      } else {
        const res = await api.post('/teachers', {
          name: values.name,
          email: values.email,
          password: values.password,
          specialization: values.subject
        });

        setData([...data, res.data.data]);
        toast.success("Teacher registered successfully", { autoClose: 5000 });
      }

      resetForm();
      setIsFormOpen(false);

    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save teacher", { autoClose: 5000 });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this teacher?")) return;

    try {
      await api.delete(`/teachers/${id}`);
      setData(data.filter(t => t.id !== id));
      toast.success("Teacher removed", { autoClose: 5000 });
    } catch (error) {
      toast.error("Failed to delete teacher", { autoClose: 5000 });
    }
  };

  const handleEdit = (teacher) => {
    setEditingTeacher(teacher);
    setEditingId(teacher.id);
    setIsFormOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold text-slate-800">Teacher Management</h2>
        
        <Button onClick={() => {
            setIsFormOpen(!isFormOpen);
            if(isFormOpen) { setEditingId(null); setEditingTeacher(null); }
        }}>
          {isFormOpen ? <><X size={18} className="mr-2" /> Cancel</> : <><Plus size={18} className="mr-2" /> Add Teacher</>}
        </Button>
      </div>

      {isFormOpen && (
        <Card className="p-6 bg-slate-50 border-slate-200 animate-in fade-in slide-in-from-top-4 duration-300">
          <h3 className="font-semibold text-lg mb-4 text-slate-800">
            {editingId ? "Update Teacher Details" : "Register New Teacher"}
          </h3>

          <Formik
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
            enableReinitialize
          >
            {({ errors, touched, isSubmitting }) => (
              <Form className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                <div className="relative">
                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Full Name</label>
                    <Field name="name" placeholder="Full Name" className={`w-full border p-2 rounded outline-none focus:ring-2 ${errors.name && touched.name ? 'border-red-500 focus:ring-red-200' : 'focus:ring-blue-500'}`} />
                    <ErrorMessage name="name">
                      {msg => <FormError message={msg} />}
                    </ErrorMessage>
                </div>

                <div className="relative">
                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Specialization</label>
                    <Field name="subject" placeholder="Subject / Specialization" className={`w-full border p-2 rounded outline-none focus:ring-2 ${errors.subject && touched.subject ? 'border-red-500 focus:ring-red-200' : 'focus:ring-blue-500'}`} />
                    <ErrorMessage name="subject">
                      {msg => <FormError message={msg} />}
                    </ErrorMessage>
                </div>

                <div className="relative">
                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Email Address</label>
                    <Field name="email" type="email" placeholder="Email" className={`w-full border p-2 rounded outline-none focus:ring-2 ${errors.email && touched.email ? 'border-red-500 focus:ring-red-200' : 'focus:ring-blue-500'}`} />
                    <ErrorMessage name="email">
                      {msg => <FormError message={msg} />}
                    </ErrorMessage>
                </div>

                <div className="relative flex items-end gap-2">
                    <div className="flex-1 relative">
                        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Password</label>
                        <Field name="password" type="password" className={`w-full border p-2 rounded outline-none focus:ring-2 ${errors.password && touched.password ? 'border-red-500 focus:ring-red-200' : 'focus:ring-blue-500'}`} />
                        <ErrorMessage name="password">
                          {msg => <FormError message={msg} />}
                        </ErrorMessage>
                    </div>

                    <Button type="submit" className="whitespace-nowrap" disabled={isSubmitting}>
                        {isSubmitting ? "Saving..." : (editingId ? "Update Teacher" : "Save Teacher")}
                    </Button>
                </div>
              </Form>
            )}
          </Formik>
        </Card>
      )}

      {/* LIST */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

        {listLoading || (data || []).length === 0 ? (
          [...Array(6)].map((_, i) => (
            <Card key={i} className="p-6 space-y-5 border-none shadow-soft transition-all duration-300 bg-white group relative">
              <div className="flex gap-4">
                {/* PROFILE CIRCLE */}
                <Skeleton variant="circle" className="w-12 h-12 shrink-0" />

                <div className="space-y-2 flex-1">
                  {/* NAME */}
                  <Skeleton variant="text" className="h-4 w-32" />
                  {/* SUBJECT BADGE */}
                  <Skeleton className="h-5 w-20 rounded-lg" />
                </div>
              </div>

              {/* DETAILS SECTION */}
              <div className="space-y-3 pt-2">
                 <div className="flex items-center gap-2">
                    <Skeleton variant="circle" className="w-4 h-4" />
                    <Skeleton variant="text" className="h-3 w-40" />
                 </div>
                 <div className="flex items-center gap-2">
                    <Skeleton variant="circle" className="w-4 h-4" />
                    <Skeleton variant="text" className="h-3 w-24" />
                 </div>
              </div>

              {/* ACTION BUTTON SKELETON */}
              <div className="flex justify-end pt-2">
                 <Skeleton variant="circle" className="h-8 w-8" />
              </div>
            </Card>
          ))
        ) : (data || []).length > 0 ? (

          data.map((teacher) => (
            <Card key={teacher.id} className="relative p-4 hover:shadow-md">

              {/* ACTIONS */}
              <div className="absolute top-3 right-3 flex gap-2">

                <button onClick={() => handleEdit(teacher)}>
                  <Edit size={16} className="text-blue-500" />
                </button>

                <button onClick={() => handleDelete(teacher.id)}>
                  <Trash2 size={16} className="text-red-500" />
                </button>

              </div>

              {/* INFO */}
              <div className="flex items-center gap-4 mb-4">

                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center font-bold">
                  {teacher.name?.charAt(0)}
                </div>

                <div>
                  <h3 className="font-semibold">{teacher.name}</h3>
                  <p className="text-sm text-blue-600">{teacher.subject}</p>
                </div>

              </div>

              {/* EMAIL */}
              <div className="flex items-center gap-2 text-sm text-gray-500 border-t pt-2">
                <Mail size={16} />
                <span>{teacher.email}</span>
              </div>

            </Card>
          ))

        ) : (
          <p className="col-span-full text-center text-gray-400">
            No teachers found
          </p>
        )}

      </div>

    </div>
  );
};

export default AddTeacher;
