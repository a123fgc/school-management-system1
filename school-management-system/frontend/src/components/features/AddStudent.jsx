import React, { useState, useEffect } from 'react';
import { Trash2, Plus, Pen, X } from 'lucide-react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import Card from '../ui/Card';
import Button from '../ui/Button';
import api from '../../services/api';
import FormError from '../ui/FormError';
import Skeleton from '../ui/Skeleton';

const AddStudent = ({ data, setData }) => {
  const [editId, setEditId] = useState(null);
  const [editingStudent, setEditingStudent] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [classrooms, setClassrooms] = useState([]);
  const [feeTypes, setFeeTypes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetadata = async () => {
      setLoading(true);
      try {
        const [classRes, feeRes] = await Promise.all([
          api.get('/classrooms'),
          api.get('/fees/types')
        ]);
        setClassrooms(classRes.data.data);
        setFeeTypes(feeRes.data.data);
      } catch (err) {
        console.error("Metadata fetch error:", err);
        toast.error("Connectivity issue: Some form options may be missing.", { autoClose: 3000 });
      } finally {
        setTimeout(() => {
          setLoading(false);
        }, 400); // Brief delay so the skeleton is visible
      }

    };
    fetchMetadata();
  }, []);

  const validationSchema = Yup.object().shape({

    name: Yup.string().required('Full name is required'),
    email: Yup.string().email('Invalid email format').required('Email is required'),
    password: Yup.string().when('isEdit', {
      is: false,
      then: (schema) => schema.required('Password is required').min(6, 'Password must be at least 6 characters'),
      otherwise: (schema) => schema.optional()
    }),
    roll_number: Yup.string().required('Roll number is required'),
    classroom_id: Yup.string().required('Class is required'),
    admission_date: Yup.date().required('Admission date is required'),
    fee_amount: Yup.number().typeError('Must be a number').nullable(),
    fee_type_id: Yup.string().nullable()
  });

  const initialValues = {
    name: editingStudent?.name || '',
    email: editingStudent?.email || '',
    password: 'password',
    roll_number: editingStudent?.roll_number || '',
    classroom_id: editingStudent?.classroom_id || '',
    admission_date: editingStudent?.admission_date || new Date().toISOString().split('T')[0],
    fee_amount: editingStudent?.fee_amount || '',
    fee_type_id: editingStudent?.fee_type_id || '',
    isEdit: !!editId
  };

  const handleAddNew = () => {
    if (isFormOpen) {
      setIsFormOpen(false);
      setEditId(null);
      setEditingStudent(null);
    } else {
      setEditId(null);
      setEditingStudent(null);
      setIsFormOpen(true);
    }
  };

  const handleEdit = (student) => {
    setEditingStudent(student);
    setEditId(student.id);
    setIsFormOpen(true);
  };

  const handleSubmit = async (values, { resetForm, setSubmitting }) => {
    try {
      if (editId) {
        const response = await api.put(`/students/${editId}`, values);
        setData(data.map(s => s.id === editId ? response.data.data : s));
        toast.success("Student updated successfully!", { autoClose: 5000 });
      } else {
        const response = await api.post('/students', values);
        setData([...data, response.data.data]);
        toast.success("Student added successfully!", { autoClose: 5000 });
      }
      resetForm();
      setEditId(null);
      setEditingStudent(null);
      setIsFormOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save student", { autoClose: 5000 });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to remove this student?")) {
      try {
        await api.delete(`/students/${id}`);
        setData(data.filter(student => student.id !== id));
        toast.success("Student deleted successfully", { autoClose: 5000 });
      } catch (error) {
        toast.error("Failed to delete student", { autoClose: 5000 });
      }
    }
  };


  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <h2 className="text-2xl font-semibold text-slate-800 tracking-tight">Student Management</h2>
        
        <Button onClick={handleAddNew} className="shadow-sm">
          {isFormOpen ? <><X size={18} className="mr-2" /> Cancel</> : <><Plus size={18} className="mr-2" /> Add Student</>}
        </Button>
      </div>

      {isFormOpen && (
        loading ? (
          <Card className="p-6 space-y-4">
            <Skeleton variant="text" className="h-5 w-40" />
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton variant="text" className="h-3 w-20" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ))}
            </div>
          </Card>
        ) : (
          <Card className="bg-brand-50/50 border-brand-100 animate-in fade-in slide-in-from-top-4 duration-300">
            <h3 className="font-semibold text-lg mb-4 text-brand-900">
              {editId ? "Edit Student Details" : "Add New Student"}
            </h3>

            <Formik
              initialValues={initialValues}
              validationSchema={validationSchema}
              onSubmit={handleSubmit}
              enableReinitialize
            >
              {({ errors, touched, values, isSubmitting }) => (
                <Form className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                    <Field
                      name="name"
                      className={`w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 ${errors.name && touched.name ? 'border-red-500 focus:ring-red-200' : 'focus:ring-indigo-500'}`}
                      placeholder="Muhammad Hasan"
                      style={{ textTransform: 'capitalize' }}
                    />
                    <ErrorMessage name="name">
                      {msg => <FormError message={msg} />}
                    </ErrorMessage>
                  </div>

                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <Field
                      name="email"
                      type="email"
                      className={`w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 ${errors.email && touched.email ? 'border-red-500 focus:ring-red-200' : 'focus:ring-indigo-500'}`}
                      placeholder='hasan@example.com'
                    />
                    <ErrorMessage name="email">
                      {msg => <FormError message={msg} />}
                    </ErrorMessage>
                  </div>

                  {!editId && (
                    <div className="relative">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                      <Field
                        name="password"
                        type="password"
                        className={`w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 ${errors.password && touched.password ? 'border-red-500 focus:ring-red-200' : 'focus:ring-indigo-500'}`}
                      />
                      <ErrorMessage name="password">
                        {msg => <FormError message={msg} />}
                      </ErrorMessage>
                    </div>
                  )}

                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Admission Date</label>
                    <Field
                      type='date'
                      name="admission_date"
                      className={`w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 ${errors.admission_date && touched.admission_date ? 'border-red-500 focus:ring-red-200' : 'focus:ring-indigo-500'} text-gray-700 font-sans`}
                    />
                    <ErrorMessage name="admission_date">
                      {msg => <FormError message={msg} />}
                    </ErrorMessage>
                  </div>

                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Roll No</label>
                    <Field
                      name="roll_number"
                      className={`w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 ${errors.roll_number && touched.roll_number ? 'border-red-500 focus:ring-red-200' : 'focus:ring-indigo-500'}`}
                      placeholder="Ex. 101"
                    />
                    <ErrorMessage name="roll_number">
                      {msg => <FormError message={msg} />}
                    </ErrorMessage>
                  </div>

                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
                    <Field
                      as="select"
                      name="classroom_id"
                      className={`w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 bg-white ${errors.classroom_id && touched.classroom_id ? 'border-red-500 focus:ring-red-200' : 'focus:ring-indigo-500'}`}
                    >
                      <option value="">Select Class</option>
                      {classrooms.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </Field>
                    <ErrorMessage name="classroom_id">
                      {msg => <FormError message={msg} />}
                    </ErrorMessage>
                  </div>

                  {!editId && (
                    <>
                      <div className="relative">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Initial Fee (Optional)</label>
                        <Field
                          name="fee_amount"
                          type="number"
                          className={`w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 ${errors.fee_amount && touched.fee_amount ? 'border-red-500 focus:ring-red-200' : 'focus:ring-indigo-500'}`}
                          placeholder="Ex. 5000"
                        />
                        <ErrorMessage name="fee_amount">
                          {msg => <FormError message={msg} />}
                        </ErrorMessage>
                      </div>
                      <div className="relative">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Fee Category</label>
                        <Field
                          as="select"
                          name="fee_type_id"
                          className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 bg-white focus:ring-indigo-500"
                        >
                          <option value="">Select Category</option>
                          {feeTypes.map(t => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                          ))}
                        </Field>
                      </div>
                    </>
                  )}

                  <Button type="submit" variant="primary" disabled={isSubmitting}>
                    {isSubmitting ? "Saving..." : (editId ? "Update Student" : "Save Student")}
                  </Button>
                </Form>
              )}
            </Formik>
          </Card>
        )
      )}

      {/* STUDENT LIST TABLE */}
      <Card className="overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 text-slate-400 uppercase text-[10px] font-semibold tracking-wider">
            <tr>
              <th className="px-6 py-3">Roll No</th>
              <th className="px-6 py-3">Name</th>
              <th className="px-6 py-3">Class</th>
              <th className="px-6 py-3">Fees Due</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {/* Show skeletons while loading metadata OR if no data exists yet */}
            {loading || data.length === 0 ? (
              [...Array(6)].map((_, i) => (
                <tr key={i}>
                  <td className="px-6 py-4">
                    {/* ROLL NO SKELETON */}
                    <div className="flex items-center gap-1.5">
                       <Skeleton className="h-4 w-1 font-mono rounded-none" />
                       <Skeleton className="h-4 w-10 font-mono" />
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    {/* NAME SKELETON */}
                    <div className="space-y-2">
                       <Skeleton variant="text" className="h-4 w-32" />
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    {/* CLASS SKELETON */}
                    <Skeleton className="h-6 w-20 rounded-lg" />
                  </td>

                  <td className="px-6 py-4">
                    {/* FEES SKELETON */}
                    <div className="flex flex-col gap-1">
                       <Skeleton variant="text" className="h-3 w-8" />
                       <Skeleton variant="text" className="h-4 w-16" />
                    </div>
                  </td>

                  <td className="px-6 py-4 text-right">
                    {/* ACTIONS SKELETON */}
                    <div className="flex justify-end gap-3">
                       <Skeleton variant="circle" className="h-9 w-9" />
                       <Skeleton variant="circle" className="h-9 w-9" />
                    </div>
                  </td>
                </tr>
              ))
            ) : data.length > 0 ? (
              data.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-mono text-brand-600 font-medium">#{student.roll_number}</td>
                  <td className="px-6 py-4 font-semibold text-slate-800">
                    {student.name}
                  </td>
                  <td className="px-6 py-4">
                    <span className="bg-slate-100 text-slate-600 py-1 px-2 rounded-lg text-xs font-semibold">
                      {student.classroom?.name}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`font-bold text-xs ${student.fee_balance > 0 ? 'text-red-500' : 'text-emerald-500'}`}>
                      Rs. {student.fee_balance?.toLocaleString() || 0}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right flex justify-end gap-2">
                    {/* EDIT BUTTON */}
                    <button
                      onClick={() => handleEdit(student)}
                      className="text-blue-500 hover:text-blue-700 hover:bg-blue-50 p-2 rounded-full transition-colors"
                      title="Edit Student"
                    >
                      <Pen size={18} />
                    </button>

                    {/* DELETE BUTTON */}
                    <button
                      onClick={() => handleDelete(student.id)}
                      className="text-red-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-full transition-colors"
                      title="Delete Student"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center py-8 text-gray-400">No students found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

export default AddStudent;
