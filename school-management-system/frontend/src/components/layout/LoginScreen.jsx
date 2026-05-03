import React from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { GraduationCap, User, Lock, ArrowRight, ShieldCheck } from 'lucide-react';
import FormError from '../ui/FormError';

const LoginScreen = ({ onLogin }) => {
  const validationSchema = Yup.object().shape({
    username: Yup.string().email('Enter a valid school email').required('Email is required'),
    password: Yup.string().required('Password is required')
  });

  const handleSubmit = async (values, { setSubmitting, setStatus }) => {
    setStatus(null);
    try {
      const result = await onLogin(values.username, values.password);
      if (!result || !result.success) {
        setStatus(result?.message || 'Invalid credentials');
      }
    } catch (err) {
      setStatus('System error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Abstract Background Blobs */}
      <div className="absolute top-0 -left-4 w-72 h-72 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob" />
      <div className="absolute top-0 -right-4 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000" />
      <div className="absolute -bottom-8 left-20 w-72 h-72 bg-emerald-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000" />

      <div className="max-w-4xl w-full grid md:grid-cols-2 bg-white rounded-[2rem] shadow-2xl overflow-hidden relative z-10">
        {/* Left Side: Brand & Visual */}
        <div className="hidden md:flex flex-col justify-between p-12 bg-gradient-to-br from-brand-600 to-indigo-700 text-white relative">
            <div className="relative z-10">
                <div className="inline-flex p-3 bg-white/20 rounded-2xl mb-6 backdrop-blur-md border border-white/20">
                    <GraduationCap size={32} />
                </div>
                <h1 className="text-4xl font-semibold tracking-tight mb-4 leading-tight">
                    Manage your school <br/> 
                    <span className="text-brand-200">with intelligence.</span>
                </h1>
                <p className="text-brand-100 text-lg font-medium opacity-80">
                    The most advanced platform for modern educational institutions.
                </p>
            </div>

            <div className="relative z-10 flex items-center gap-4 bg-white/10 p-4 rounded-2xl border border-white/10 backdrop-blur-sm">
                <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400">
                    <ShieldCheck size={24} />
                </div>
                <div>
                    <p className="text-sm font-semibold uppercase tracking-wider text-brand-100">Security Verified</p>
                    <p className="text-xs text-brand-100/60">Enterprise-grade encryption active</p>
                </div>
            </div>

            {/* Decorative circles */}
            <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-white/5 rounded-full blur-3xl" />
        </div>

        {/* Right Side: Login Form */}
        <div className="p-8 md:p-14 space-y-8 flex flex-col justify-center bg-white">
          <Formik
            initialValues={{ username: '', password: '' }}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
          >
            {({ isSubmitting, status, errors, touched }) => (
              <Form className="space-y-5">
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 ml-1">
                    Username / Email
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                      <User size={18} />
                    </div>
                    <Field
                      name="username"
                      type="text"
                      className={`w-full pl-11 pr-4 py-3.5 bg-slate-50 border rounded-2xl focus:outline-none focus:ring-4 focus:bg-white text-sm font-semibold transition-all placeholder:text-slate-300 ${errors.username && touched.username ? 'border-red-500 focus:ring-red-100' : 'border-slate-200 focus:ring-indigo-100'}`}
                      placeholder="name@school.com"
                    />
                    <ErrorMessage name="username">
                      {msg => <FormError message={msg} />}
                    </ErrorMessage>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 ml-1">
                    Security Password
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                      <Lock size={18} />
                    </div>
                    <Field
                      name="password"
                      type="password"
                      className={`w-full pl-11 pr-4 py-3.5 bg-slate-50 border rounded-2xl focus:outline-none focus:ring-4 focus:bg-white text-sm font-semibold transition-all placeholder:text-slate-300 ${errors.password && touched.password ? 'border-red-500 focus:ring-red-100' : 'border-slate-200 focus:ring-indigo-100'}`}
                      placeholder="••••••••"
                    />
                    <ErrorMessage name="password">
                      {msg => <FormError message={msg} />}
                    </ErrorMessage>
                  </div>
                </div>

                {status && (
                  <div className="animate-in fade-in slide-in-from-top-2 duration-300 bg-rose-50 border border-rose-100 text-rose-600 text-xs font-semibold rounded-xl px-4 py-3 flex items-center gap-2 shadow-sm">
                    <div className="w-1 h-4 bg-brand-error rounded-full" />
                    {status}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold uppercase tracking-wider rounded-2xl shadow-soft-lg transition-all active:scale-95 disabled:opacity-50 group hover:-translate-y-0.5"
                >
                  {isSubmitting ? 'Authenticating...' : 'Sign In to Portal'}
                  {!isSubmitting && <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />}
                </button>
              </Form>
            )}
          </Formik>

          <footer className="pt-6 border-t border-slate-100">
             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] text-center mb-4">Verification Logs</p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: "Admin", val: "admin@school.com" },
                  { label: "Teacher", val: "teacher@school.com" },
                  { label: "Student", val: "student@school.com" }
                ].map(acc => (
                  <div key={acc.label} className="p-2 bg-slate-50/50 rounded-lg border border-slate-100 text-center hover:bg-white hover:shadow-sm transition-all cursor-help group" title="Password: password">
                    <p className="text-[9px] font-semibold text-brand-600 uppercase mb-0.5">{acc.label}</p>
                    <p className="text-[8px] text-slate-400 font-medium truncate">{acc.val}</p>
                  </div>
                ))}
              </div>
          </footer>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
