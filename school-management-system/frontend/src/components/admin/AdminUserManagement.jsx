import React from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { UserPlus, Users, Key, UserCheck } from 'lucide-react';
import Card from '../ui/Card';
import FormError from '../ui/FormError';

const ROLES = ['admin', 'teacher', 'student'];

const validationSchema = Yup.object().shape({
  username: Yup.string().required('Username is required').min(3, 'Minimum 3 characters'),
  fullName: Yup.string().required('Full name is required'),
  password: Yup.string().required('Password is required').min(6, 'Minimum 6 characters'),
  role: Yup.string().oneOf(ROLES).required('Role is required')
});

const AdminUserManagement = ({ users, setUsers }) => {
  const handleSubmit = async (values, { resetForm, setSubmitting }) => {
    try {
      const trimmedUsername = values.username.trim();
      const exists = users.some(
        (u) => u.username.toLowerCase() === trimmedUsername.toLowerCase()
      );

      if (exists) {
        toast.error('Username already exists on this server.');
        return;
      }

      const nextId = users.length ? Math.max(...users.map((u) => u.id)) + 1 : 1;

      setUsers([
        ...users,
        {
          ...values,
          id: nextId,
          username: trimmedUsername,
        }
      ]);

      toast.success('User account created successfully!');
      resetForm();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-semibold text-slate-800 tracking-tight">Access Control</h2>
          <p className="text-slate-500 font-medium">Manage system credentials and administrative privileges</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-8">
        <Card className="lg:col-span-2 shadow-soft border-none p-8 h-fit">
          <div className="flex items-center gap-3 mb-8">
             <div className="p-3 bg-brand-50 text-brand-600 rounded-2xl">
                <UserPlus size={20} />
             </div>
             <h3 className="text-xl font-semibold text-slate-800">Identify New User</h3>
          </div>

          <Formik
            initialValues={{ username: '', fullName: '', password: '', role: 'teacher' }}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
          >
            {({ isSubmitting, errors, touched }) => (
              <Form className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider ml-1">Username</label>
                  <Field
                    name="username"
                    className={`w-full bg-slate-50 border rounded-2xl p-4 text-sm font-bold focus:ring-2 outline-none transition-all ${errors.username && touched.username ? 'border-red-500 focus:ring-red-100' : 'border-transparent focus:ring-brand-500/20'}`}
                    placeholder="e.g. teacher_ks"
                  />
                  <ErrorMessage name="username">
                    {msg => <FormError message={msg} />}
                  </ErrorMessage>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider ml-1">Legal Name</label>
                  <Field
                    name="fullName"
                    className={`w-full bg-slate-50 border rounded-2xl p-4 text-sm font-bold focus:ring-2 outline-none transition-all ${errors.fullName && touched.fullName ? 'border-red-500 focus:ring-red-100' : 'border-transparent focus:ring-brand-500/20'}`}
                    placeholder="e.g. Jonathan Smith"
                  />
                  <ErrorMessage name="fullName">
                    {msg => <FormError message={msg} />}
                  </ErrorMessage>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider ml-1">Secure Password</label>
                  <Field
                    name="password"
                    type="password"
                    className={`w-full bg-slate-50 border rounded-2xl p-4 text-sm font-bold focus:ring-2 outline-none transition-all ${errors.password && touched.password ? 'border-red-500 focus:ring-red-100' : 'border-transparent focus:ring-brand-500/20'}`}
                    placeholder="••••••••"
                  />
                  <ErrorMessage name="password">
                    {msg => <FormError message={msg} />}
                  </ErrorMessage>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider ml-1">System Privilege</label>
                  <Field
                    as="select"
                    name="role"
                    className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-brand-500/20 outline-none appearance-none"
                  >
                    {ROLES.map((role) => (
                      <option key={role} value={role}>
                        {role.charAt(0).toUpperCase() + role.slice(1)} Access
                      </option>
                    ))}
                  </Field>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-14 bg-brand-600 text-white font-bold uppercase tracking-widest text-xs rounded-2xl shadow-lg shadow-brand-500/20 hover:bg-brand-700 active:scale-95 transition-all"
                >
                  {isSubmitting ? 'Saving...' : 'Generate Credentials'}
                </button>
              </Form>
            )}
          </Formik>
        </Card>

        <Card className="lg:col-span-3 shadow-soft border-none p-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-slate-50 text-slate-600 rounded-2xl">
                <Users size={20} />
              </div>
              <h3 className="text-xl font-semibold text-slate-800">Existing Registries</h3>
            </div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{users.length} Active Records</span>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[10px] text-slate-400 font-bold uppercase tracking-widest border-b border-slate-50">
                  <th className="pb-4">Authorized User</th>
                  <th className="pb-4">Credential ID</th>
                  <th className="pb-4 text-right">Clearance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {users.map((u) => (
                  <tr key={u.id} className="group hover:bg-slate-50/50 transition-all">
                    <td className="py-5">
                       <p className="font-bold text-slate-800">{u.fullName}</p>
                       <p className="text-[10px] text-slate-400 font-medium">Registered: Active</p>
                    </td>
                    <td className="py-5">
                       <div className="flex items-center gap-2 font-mono text-xs text-brand-600">
                          <Key size={12} className="opacity-40" />
                          {u.username}
                       </div>
                    </td>
                    <td className="py-5 text-right">
                       <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                          u.role === 'admin' ? 'bg-rose-50 text-rose-600' :
                          u.role === 'teacher' ? 'bg-indigo-50 text-indigo-600' :
                          'bg-emerald-50 text-emerald-600'
                       }`}>
                          {u.role}
                       </span>
                    </td>
                  </tr>
                ))}
                {!users.length && (
                  <tr>
                    <td colSpan={3} className="py-20 text-center">
                       <div className="flex flex-col items-center opacity-30">
                          <UserCheck size={48} className="mb-3" />
                          <p className="font-bold">No accounts registered yet.</p>
                       </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AdminUserManagement;
