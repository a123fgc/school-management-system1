import React, { useState, useEffect } from 'react';
import Card from '../components/ui/Card';
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import api from '../services/api';
import FormError from '../components/ui/FormError';
import {
  Landmark, Receipt, Plus, Search, DollarSign,
  Calendar, Filter, FileText, Settings,
  History, TrendingUp, AlertCircle, ChevronRight,
  Trash2, CreditCard, Wallet, Download, User
} from 'lucide-react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import Skeleton from '../components/ui/Skeleton';


export default function FeesManagement({ role }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [classrooms, setClassrooms] = useState([]);
  const [feeTypes, setFeeTypes] = useState([]);
  const [feeStructures, setFeeStructures] = useState([]);

  const [showPayModal, setShowPayModal] = useState(false);
  const [showTypeModal, setShowTypeModal] = useState(false);
  const [showStructureModal, setShowStructureModal] = useState(false);
  const [showReceipt, setShowReceipt] = useState(null);

  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [paymentForm, setPaymentForm] = useState({ amount_paid: '', method: 'cash', payment_date: new Date().toISOString().split('T')[0] });
  const [searchTerm, setSearchTerm] = useState('');

  const [typeForm, setTypeForm] = useState({ name: '', description: '' });
  const [structureForm, setStructureForm] = useState({ classroom_id: '', fee_type_id: '', amount: '' });

  const [filterStatus, setFilterStatus] = useState('all');
  const [filterClassroom, setFilterClassroom] = useState('all');

  const triggerPrint = (invoice) => {
    setSelectedInvoice(invoice);
    // Use requestAnimationFrame or setTimeout to ensure state is flushed before showing print dialog
    setTimeout(() => {
      window.print();
    }, 500);
  };

  useEffect(() => {
    fetchAllData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchStats(),
        fetchInvoices(),
        fetchPayments(),
        fetchMetadata()
      ]);
    } catch (err) {
      console.error("Error loading fee data:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    const res = await api.get('/fees/stats');
    setStats(res.data);
  };

  const fetchInvoices = async () => {
    const res = await api.get('/fees/invoices');
    setInvoices(res.data);
  };

  const fetchPayments = async () => {
    const res = await api.get('/fees/payments');
    setPayments(res.data);
  };

  const fetchMetadata = async () => {
    const [clsRes, typeRes, strRes] = await Promise.all([
      api.get('/classrooms'),
      api.get('/fees/types'),
      api.get('/fees/structures')
    ]);
    setClassrooms(clsRes.data.data);
    setFeeTypes(typeRes.data);
    setFeeStructures(strRes.data);
  };

  const handlePay = async (values, { setSubmitting }) => {
    try {
      await api.post('/fees/payments', {
        fee_invoice_id: selectedInvoice.id,
        ...values
      });
      setShowPayModal(false);
      toast.success("Payment recorded successfully!", { autoClose: 5000 });
      fetchAllData();
    } catch (err) {
      toast.error("Payment recording failed: " + (err.response?.data?.message || err.message), { autoClose: 5000 });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddType = async (values, { setSubmitting, resetForm }) => {
    try {
      await api.post('/fees/types', values);
      setShowTypeModal(false);
      resetForm();
      toast.success("Fee category added!", { autoClose: 5000 });
      fetchMetadata();
    } catch (err) {
      toast.error("Failed to add fee type", { autoClose: 5000 });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddStructure = async (values, { setSubmitting, resetForm }) => {
    try {
      await api.post('/fees/structures', values);
      setShowStructureModal(false);
      resetForm();
      toast.success("Pricing structure updated!", { autoClose: 5000 });
      fetchMetadata();
    } catch (err) {
      toast.error("Failed to add pricing structure", { autoClose: 5000 });
    } finally {
      setSubmitting(false);
    }
  };

  const deleteType = async (id) => {
    if (!window.confirm("Remove this category? Invoices might be affected.")) return;
    try {
      await api.delete(`/fees/types/${id}`);
      toast.success("Category removed", { autoClose: 5000 });
      fetchMetadata();
    } catch (err) {
      toast.error("Failed to delete category", { autoClose: 5000 });
    }
  };

  const deleteStructure = async (id) => {
    if (!window.confirm("Remove this pricing?")) return;
    try {
      await api.delete(`/fees/structures/${id}`);
      toast.success("Pricing removed", { autoClose: 5000 });
      fetchMetadata();
    } catch (err) {
      toast.error("Failed to delete pricing", { autoClose: 5000 });
    }
  };

  const filteredInvoices = invoices.filter(inv => {
    const matchesSearch =
      inv.student?.user?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.student?.roll_number.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = filterStatus === 'all' || inv.status === filterStatus;
    const matchesClassroom = filterClassroom === 'all' || inv.student?.classroom_id?.toString() === filterClassroom;

    return matchesSearch && matchesStatus && matchesClassroom;
  });

  if (loading) {
    return (
      <div className="space-y-8 animate-in">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-2">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-4 w-96" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <Card key={i} className="border-none shadow-soft p-6 space-y-4">
              <Skeleton className="w-12 h-12 rounded-2xl" />
              <div className="space-y-2">
                 <Skeleton className="h-3 w-20" />
                 <Skeleton className="h-8 w-32" />
              </div>
              <Skeleton className="h-2 w-24" />
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           <Card className="lg:col-span-2 border-none shadow-soft p-8">
              <Skeleton className="h-6 w-48 mb-10" />
              <div className="flex items-end justify-between h-64 gap-3">
                 {[1, 2, 3, 4, 5, 6].map(i => (
                   <div key={i} className="flex-1 space-y-4 px-1">
                      <Skeleton className={`w-full rounded-2xl h-${[32, 48, 24, 56, 40, 52][i-1]}`} />
                      <Skeleton className="h-2 w-8 mx-auto" />
                   </div>
                 ))}
              </div>
           </Card>
           <div className="space-y-8">
              <Skeleton className="h-48 w-full rounded-[2rem]" />
              <Card className="border-none shadow-soft p-8">
                 <Skeleton className="h-6 w-32 mb-6" />
                 <div className="space-y-6">
                    {[1, 2].map(i => (
                      <div key={i} className="flex gap-4">
                         <Skeleton className="w-10 h-10 rounded-2xl shrink-0" />
                         <div className="space-y-2 flex-1">
                            <Skeleton className="h-4 w-24" />
                            <Skeleton className="h-2 w-full" />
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
    <div className="space-y-8 animate-in fade-in duration-700">

      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 bg-emerald-100 text-emerald-600 rounded-xl">
              <Landmark size={24} />
            </div>
            <h2 className="text-3xl font-semibold text-slate-800 tracking-tight">Fee Management</h2>
          </div>
          <p className="text-slate-500 font-medium ml-1">Precision revenue tracking and student billing system</p>
        </div>
        <div className="flex gap-2">
          {role === 'admin' && (
            <Button onClick={() => setActiveTab('generate')} variant="primary" className="bg-brand-600 hover:bg-brand-700 shadow-soft">
              <Plus size={18} className="mr-2" /> Bulk Billing
            </Button>
          )}
        </div>
      </div>

      {/* DASHBOARD STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 no-print">
        <Card className="bg-white border-none shadow-soft overflow-hidden relative group p-6">
          <div className="absolute -top-4 -right-4 w-24 h-24 bg-emerald-50 rounded-full opacity-20 group-hover:scale-150 transition-transform duration-700" />
          <div className="relative z-10">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl w-fit mb-4 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-300">
              <Wallet size={20} />
            </div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Expected</p>
            <h3 className="text-3xl font-black text-slate-800 tracking-tight">Rs. {stats?.total_expected?.toLocaleString() || 0}</h3>
            <div className="mt-4 flex items-center gap-2">
              <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Gross Potential</span>
            </div>
          </div>
        </Card>

        <Card className="bg-slate-900 border-none shadow-xl overflow-hidden relative group p-6">
          <div className="absolute -top-4 -right-4 w-24 h-24 bg-emerald-500 rounded-full opacity-10 group-hover:scale-150 transition-transform duration-700" />
          <div className="relative z-10">
            <div className="p-3 bg-emerald-500 text-white rounded-2xl w-fit mb-4">
              <History size={20} />
            </div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Collection</p>
            <h3 className="text-3xl font-black text-white tracking-tight">Rs. {stats?.total_collected?.toLocaleString() || 0}</h3>
            <div className="mt-4 flex items-center gap-2">
              <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] font-bold text-emerald-400/80 uppercase tracking-wider">Realized Revenue</span>
            </div>
          </div>
        </Card>

        <Card className="bg-white border-none shadow-soft overflow-hidden relative group p-6">
          <div className="absolute -top-4 -right-4 w-24 h-24 bg-rose-50 rounded-full opacity-20 group-hover:scale-150 transition-transform duration-700" />
          <div className="relative z-10">
            <div className="p-3 bg-rose-50 text-rose-500 rounded-2xl w-fit mb-4 group-hover:bg-rose-500 group-hover:text-white transition-all duration-300">
              <AlertCircle size={20} />
            </div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Outstanding</p>
            <h3 className="text-3xl font-black text-brand-error tracking-tight">Rs. {stats?.pending?.toLocaleString() || 0}</h3>
            <div className="mt-4 flex items-center gap-2">
              <TrendingUp size={12} className="text-rose-500" />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Awaiting Settlement</span>
            </div>
          </div>
        </Card>

        <Card className="bg-white border-none shadow-soft overflow-hidden relative group p-6">
          <div className="absolute -top-4 -right-4 w-24 h-24 bg-brand-50 rounded-full opacity-20 group-hover:scale-150 transition-transform duration-700" />
          <div className="relative z-10">
            <div className="p-3 bg-brand-50 text-brand-600 rounded-2xl w-fit mb-4 group-hover:bg-brand-600 group-hover:text-white transition-all duration-300">
              <TrendingUp size={20} />
            </div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Recovery Rate</p>
            <h3 className="text-3xl font-black text-slate-800 tracking-tight">
              {stats ? Math.round((stats.total_collected / stats.total_expected) * 100) || 0 : 0}%
            </h3>
            <div className="mt-4 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div
                className="h-full bg-brand-500 transition-all duration-1000"
                style={{ width: `${stats ? (stats.total_collected / stats.total_expected) * 100 : 0}%` }}
              />
            </div>
          </div>
        </Card>
      </div>

      {/* NAVIGATION TABS */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-white border border-slate-100 rounded-2xl w-fit shadow-soft no-print">
        {[
          { id: 'overview', label: 'Dashboard', icon: TrendingUp },
          { id: 'invoices', label: 'Billing Ledger', icon: FileText },
          { id: 'payments', label: 'Transactions', icon: History },
          { id: 'config', label: 'Configuration', icon: Settings, adminOnly: true }
        ].filter(t => !t.adminOnly || role === 'admin').map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2.5 px-6 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === tab.id
              ? 'bg-slate-900 text-white shadow-xl shadow-slate-900/10'
              : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
              }`}
          >
            <tab.icon size={18} className={activeTab === tab.id ? 'text-brand-400' : ''} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB CONTENT: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in slide-in-from-left-4 duration-500">
          <Card className="lg:col-span-2 border-none shadow-soft p-8">
            <div className="flex justify-between items-center mb-10">
              <h3 className="text-xl font-semibold text-slate-800 tracking-tight flex items-center gap-3">
                <TrendingUp size={20} className="text-brand-500" /> Collection Trend
              </h3>
              <Badge variant="success" className="bg-brand-50 text-brand-600 border-none">Real-time Data</Badge>
            </div>
            <div className="flex items-end justify-between h-64 gap-3">
              {stats?.trends?.length > 0 ? stats.trends.map((t, i) => (
                <div key={i} className="flex-1 flex flex-col items-center group gap-4 px-1">
                  <div className="w-full relative">
                    <div
                      className="bg-emerald-50 w-full rounded-2xl relative flex items-end justify-center overflow-hidden h-48 group-hover:bg-emerald-100 transition-colors"
                    >
                      <div
                        className="bg-emerald-500 w-full rounded-2xl transition-all duration-1000 delay-100"
                        style={{ height: `${(t.total / stats.total_collected) * 100}%` }}
                      />
                      <div className="absolute top-2 text-[10px] font-black text-emerald-700 opacity-0 group-hover:opacity-100 transition-opacity">
                        Rs.{t.total}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold text-slate-400 group-hover:text-slate-900 transition-colors uppercase tracking-wider">{t.month}</span>
                </div>
              )) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 font-bold italic border-2 border-dashed rounded-3xl">
                  <TrendingUp size={48} className="mb-2 opacity-20" />
                  No collection data available
                </div>
              )}
            </div>
          </Card>

          <div className="space-y-8">
            <Card className="border-none shadow-soft p-8 bg-slate-900 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <Landmark size={120} />
              </div>
              <h3 className="text-lg font-semibold mb-6 relative z-10">Quick Actions</h3>
              <div className="space-y-3 relative z-10">
                <button
                  onClick={() => setActiveTab('generate')}
                  className="w-full flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-500 rounded-xl"><FileText size={18} /></div>
                    <span className="text-sm text-black font-semibold">Process Billing</span>
                  </div>
                  <ChevronRight size={16} className="text-slate-500 group-hover:text-white transition-all group-hover:translate-x-1" />
                </button>
                <button
                  onClick={() => setActiveTab('config')}
                  className="w-full flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-500 rounded-xl"><Settings size={18} /></div>
                    <span className="text-sm text-black font-semibold ">Configure Pricing</span>
                  </div>
                  <ChevronRight size={16} className="text-slate-500 group-hover:text-white transition-all group-hover:translate-x-1" />
                </button>
              </div>
            </Card>

            <Card className="border-none shadow-soft p-8">
              <h3 className="text-lg font-semibold text-slate-800 mb-6 flex items-center gap-2">
                <AlertCircle size={20} className="text-rose-500" /> Active Issues
              </h3>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-rose-50 flex flex-col items-center justify-center text-rose-500 shrink-0">
                    <AlertCircle size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-700 tracking-tight">Defaulter Alert</p>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">34 students have overdue library fees.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-amber-50 flex flex-col items-center justify-center text-amber-500 shrink-0">
                    <History size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-700 tracking-tight">Pending Billing</p>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">April 2024 monthly billing is due for generation.</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* TAB CONTENT: INVOICES */}
      {activeTab === 'invoices' && (
        <Card className="border-none shadow-soft overflow-hidden animate-in zoom-in-95 duration-500">
          <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <h3 className="text-xl font-semibold text-slate-800 tracking-tight">Billing Ledger</h3>
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search Student..."
                  className="w-full pl-12 pr-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500/20 transition-all"
                />
              </div>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-600 outline-none"
              >
                <option value="all">All Status</option>
                <option value="paid">Paid</option>
                <option value="unpaid">Unpaid</option>
                <option value="partial">Partial</option>
              </select>

              <select
                value={filterClassroom}
                onChange={(e) => setFilterClassroom(e.target.value)}
                className="px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-600 outline-none"
              >
                <option value="all">All Classes</option>
                {classrooms.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>

              <button
                onClick={() => { setSearchTerm(''); setFilterStatus('all'); setFilterClassroom('all'); }}
                className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-rose-500 transition-colors"
                title="Reset Filters"
              >
                <History size={18} />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50/50">
                <tr className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                  <th className="px-8 py-5">Student Details</th>
                  <th className="px-6 py-5">Fee Category</th>
                  <th className="px-6 py-5 text-right">Amount</th>
                  <th className="px-6 py-5">Due Date</th>
                  <th className="px-6 py-5">Payment Status</th>
                  <th className="px-8 py-5 text-right">Operations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredInvoices.length === 0 ? (
                  <tr><td colSpan="6" className="py-20 text-center font-bold text-slate-300 italic">No corresponding invoices found.</td></tr>
                ) : filteredInvoices.map(inv => (
                  <tr key={inv.id} className="group hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-2xl bg-brand-50 flex items-center justify-center text-brand-600 font-semibold text-xs">
                          {inv.student?.user?.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800 leading-tight mb-0.5">{inv.student?.user?.name}</p>
                          <p className="text-[10px] font-medium text-brand-500 tracking-wider uppercase">ID: {inv.student?.roll_number}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center gap-2">
                        <Badge variant="indigo" className="bg-indigo-50/50 text-indigo-700 border-none px-2 py-1">
                          {inv.structure?.fee_type?.name}
                        </Badge>
                      </div>
                    </td>
                    <td className="px-6 py-6 text-right">
                      <p className="font-semibold text-slate-800">Rs.{inv.amount.toLocaleString()}</p>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center gap-2 text-slate-500 font-semibold text-xs">
                        <Calendar size={12} />
                        {new Date(inv.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <Badge variant={inv.status === 'paid' ? 'success' : inv.status === 'partial' ? 'warning' : 'danger'} className="font-semibold uppercase tracking-wider text-[9px] px-3 py-1">
                        {inv.status}
                      </Badge>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex justify-end items-center gap-2">
                        {inv.status !== 'paid' && role === 'admin' && (
                          <button
                            onClick={() => { setSelectedInvoice(inv); setShowPayModal(true); }}
                            className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-semibold uppercase tracking-wider hover:bg-brand-700 transition-all shadow-sm"
                          >
                            Collect
                          </button>
                        )}
                        <button
                          onClick={() => { setShowReceipt(inv); }}
                          className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all"
                          title="View Receipt"
                        >
                          <Receipt size={18} />
                        </button>
                        <button
                          onClick={() => triggerPrint(inv)}
                          className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                          title="Print Fee Slip"
                        >
                          <Download size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* TAB CONTENT: PAYMENTS */}
      {activeTab === 'payments' && (
        <Card className="border-none shadow-soft overflow-hidden animate-in zoom-in-95 duration-500">
          <div className="p-8 border-b border-slate-50 flex justify-between items-center">
            <h3 className="text-xl font-semibold text-slate-800 tracking-tight">Financial Transactions</h3>
            <Button variant="secondary" onClick={fetchPayments} className="border-none bg-slate-50 text-slate-500">
              <History size={16} className="mr-2" /> Refresh Base
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50/50">
                <tr className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-slate-100">
                  <th className="px-8 py-5">Date</th>
                  <th className="px-6 py-5">Payee Details</th>
                  <th className="px-6 py-5">Reference</th>
                  <th className="px-6 py-5">Method</th>
                  <th className="px-8 py-5 text-right">Amount Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {payments.length === 0 ? (
                  <tr><td colSpan="5" className="py-20 text-center font-bold text-slate-300 italic">No transaction history found.</td></tr>
                ) : payments.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-6">
                      <div className="flex flex-col">
                        <span className="text-xs font-semibold text-slate-800">{new Date(p.payment_date).toLocaleDateString()}</span>
                        <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">{new Date(p.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-100 rounded-xl text-slate-600"><User size={14} /></div>
                        <span className="text-sm font-bold text-slate-800">{p.invoice?.student?.user?.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">{p.invoice?.structure?.fee_type?.name}</span>
                    </td>
                    <td className="px-6 py-6">
                      <Badge variant="indigo" className="uppercase text-[9px] font-semibold">{p.method}</Badge>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <span className="text-brand-600 font-semibold tracking-tight">Rs.{p.amount_paid.toLocaleString()}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* TAB CONTENT: SETUP (Categories & Pricing) */}
      {activeTab === 'config' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in slide-in-from-right-4 duration-500">
          {/* CATEGORIES */}
          <Card className="border-none shadow-soft p-8">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-semibold text-slate-800 tracking-tight">Fee Categories</h3>
              <Button onClick={() => setShowTypeModal(true)} variant="secondary" className="bg-indigo-50 text-indigo-600 border-none">
                <Plus size={16} className="mr-2" /> Define New
              </Button>
            </div>
            <div className="space-y-4">
              {feeTypes.map(t => (
                <div key={t.id} className="flex justify-between items-center p-5 bg-slate-50 rounded-2xl hover:bg-white border border-transparent hover:border-slate-100 transition-all group">
                  <div>
                    <p className="font-semibold text-slate-800">{t.name}</p>
                    <p className="text-xs font-medium text-slate-400 mt-0.5">{t.description || 'Global Category'}</p>
                  </div>
                  <button
                    onClick={() => deleteType(t.id)}
                    className="p-2 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </Card>

          {/* STRUCTURES / PRICING */}
          <Card className="border-none shadow-soft p-8">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-semibold text-slate-800 tracking-tight">Grade-wise Pricing</h3>
              <Button onClick={() => setShowStructureModal(true)} variant="secondary" className="bg-emerald-50 text-emerald-600 border-none">
                <Plus size={16} className="mr-2" /> Set Price
              </Button>
            </div>
            <div className="space-y-4">
              {feeStructures.length === 0 ? (
                <div className="py-10 text-center font-bold text-slate-300 italic">No pricing models defined.</div>
              ) : feeStructures.map(s => (
                <div key={s.id} className="flex justify-between items-center p-5 bg-white border border-slate-100 rounded-2xl hover:shadow-md transition-all group">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                      <Landmark size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase">{s.classroom?.name}</p>
                      <p className="font-semibold text-slate-900">{s.fee_type?.name}</p>
                    </div>
                  </div>
                  <div className="text-right flex items-center gap-6">
                    <p className="text-lg font-semibold text-brand-600 tracking-tight">Rs.{s.amount.toLocaleString()}</p>
                    <button
                      onClick={() => deleteStructure(s.id)}
                      className="p-2 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* TAB CONTENT: BULK BILLING */}
      {activeTab === 'generate' && (
        <div className="animate-in slide-in-from-bottom-8 duration-700">
          <Card className="max-w-4xl mx-auto border-none shadow-2xl overflow-hidden rounded-[2.5rem] bg-white">
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-12 text-white relative">
              <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                <Landmark size={200} />
              </div>
              <div className="relative z-10">
                {/* <Badge className="bg-black text-white border-none mb-6 px-4 py-1.5 text-xs font- uppercase tracking-[0.3em]">Institutional Protocol</Badge> */}
                <h3 className="text-4xl font-black tracking-tighter mb-4">Bulk Billing Engine</h3>
                <p className="text-slate-400 font-medium text-lg leading-relaxed max-w-xl">
                  Deploy automated invoicing across specific grades with unified pricing structures.
                  This action synchronizes the institutional ledger in real-time.
                </p>
              </div>
            </div>

            <div className="p-12">
              <Formik
                initialValues={{ classroom: '', type: '', due: '' }}
                validationSchema={Yup.object().shape({
                  classroom: Yup.string().required('Required'),
                  type: Yup.string().required('Required'),
                  due: Yup.date().required('Required')
                })}
                onSubmit={async (values, { setSubmitting }) => {
                  try {
                    await api.post('/fees/generate-invoices', {
                      classroom_id: values.classroom,
                      fee_type_id: values.type,
                      due_date: values.due
                    });
                    toast.success("Success: Ledger synchronized with target classrooms.", { autoClose: 5000 });
                    setActiveTab('invoices');
                    fetchAllData();
                  } catch (err) {
                    toast.error("Deployment Interrupted: " + (err.response?.data?.message || "Check parameters."), { autoClose: 5000 });
                  } finally {
                    setSubmitting(false);
                  }
                }}
              >
                {({ isSubmitting, errors, touched }) => (
                  <Form className="space-y-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Target Grade / Classroom</label>
                        <Field as="select" name="classroom" className={`w-full bg-slate-50 border-2 rounded-3xl p-5 text-sm font-bold text-slate-900 focus:ring-4 outline-none transition-all cursor-pointer ${errors.classroom && touched.classroom ? 'border-red-500 focus:ring-red-100' : 'border-slate-50 focus:border-brand-500 focus:ring-brand-500/5'}`}>
                          <option value="">Select Class</option>
                          {classrooms.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </Field>
                        <ErrorMessage name="classroom">
                          {msg => <FormError message={msg} />}
                        </ErrorMessage>
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Financial Category</label>
                        <Field as="select" name="type" className={`w-full bg-slate-50 border-2 rounded-3xl p-5 text-sm font-bold text-slate-900 focus:ring-4 outline-none transition-all cursor-pointer ${errors.type && touched.type ? 'border-red-500 focus:ring-red-100' : 'border-slate-50 focus:border-brand-500 focus:ring-brand-500/5'}`}>
                          <option value="">Select Category</option>
                          {feeTypes.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </Field>
                        <ErrorMessage name="type">
                          {msg => <FormError message={msg} />}
                        </ErrorMessage>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Institutional Settlement Deadline</label>
                      <Field name="due" type="date" className={`w-full bg-slate-50 border-2 rounded-3xl p-5 text-sm font-bold text-slate-900 focus:ring-4 outline-none transition-all ${errors.due && touched.due ? 'border-red-500 focus:ring-red-100' : 'border-slate-50 focus:border-brand-500 focus:ring-brand-500/5'}`} />
                      <ErrorMessage name="due">
                        {msg => <FormError message={msg} />}
                      </ErrorMessage>
                    </div>

                    <div className="pt-8 flex items-center justify-between border-t border-slate-100">
                      <div className="flex items-center gap-3 text-amber-500">
                        <AlertCircle size={20} />
                        <p className="text-[10px] font-bold uppercase tracking-widest">Verify parameters before execution</p>
                      </div>
                      <Button type="submit" disabled={isSubmitting} className="px-10 h-16 bg-brand-600 hover:bg-brand-700 shadow-xl shadow-brand-500/20 text-white font-black uppercase tracking-widest text-[11px] rounded-2xl">
                        {isSubmitting ? 'Executing...' : 'Execute Billing Protocol'}
                      </Button>
                    </div>
                  </Form>
                )}
              </Formik>
            </div>
          </Card>
        </div>
      )}

      {/* MODALS */}

      {/* COLLECTION MODAL */}
      {showPayModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-md transition-all animate-in fade-in duration-300 px-4">
          <div
            className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md p-10 relative animate-in zoom-in-95 slide-in-from-bottom-8 duration-500"
            onClick={e => e.stopPropagation()}
          >
            <h3 className="text-3xl font-semibold text-slate-800 tracking-tight mb-2">Record Payment</h3>
            <p className="text-slate-500 font-medium mb-10 leading-relaxed">
              Updating ledger for <span className="text-indigo-600 font-bold">{selectedInvoice?.student?.user?.name}</span>. Ensure the amount matches the physical receipt.
            </p>

            <Formik
              initialValues={{ amount_paid: '', method: 'cash', payment_date: new Date().toISOString().split('T')[0] }}
              validationSchema={Yup.object().shape({
                amount_paid: Yup.number().min(1, 'Amount must be positive').required('Amount required'),
                method: Yup.string().required('Method required')
              })}
              onSubmit={handlePay}
            >
              {({ isSubmitting, errors, touched }) => (
                <Form className="space-y-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider ml-1">Received Amount (Rs.)</label>
                    <div className="relative">
                      <DollarSign size={24} className="absolute left-6 top-1/2 -translate-y-1/2 text-emerald-500" />
                      <Field
                        name="amount_paid"
                        type="number"
                        className={`w-full text-4xl font-semibold bg-slate-50 border-none rounded-[1.5rem] pl-16 pr-8 py-8 focus:ring-4 outline-none text-slate-800 tracking-tight ${errors.amount_paid && touched.amount_paid ? 'ring-2 ring-red-500' : 'focus:ring-brand-500/10'}`}
                        placeholder="0.00"
                      />
                    </div>
                    <ErrorMessage name="amount_paid">
                      {msg => <FormError message={msg} />}
                    </ErrorMessage>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2 relative">
                      <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider ml-1">Payment Channel</label>
                      <Field
                        as="select"
                        name="method"
                        className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500/10 outline-none appearance-none"
                      >
                        <option value="cash">Physical Cash</option>
                        <option value="bank">Direct Transfer</option>
                        <option value="check">Certified Check</option>
                      </Field>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider ml-1">Transaction Date</label>
                      <Field name="payment_date" type="date" className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-bold text-slate-900 outline-none border-0" disabled />
                    </div>
                  </div>

                  <div className="pt-6 flex gap-4">
                    <Button type="button" onClick={() => setShowPayModal(false)} className="flex-1 h-14 bg-slate-100 text-slate-500 border-none font-medium">Discard</Button>
                    <Button type="submit" disabled={isSubmitting} className="flex-1 h-14 bg-brand-600 hover:bg-brand-700 text-white font-semibold uppercase tracking-wider text-xs">
                      {isSubmitting ? 'Processing...' : 'Verify & Post'}
                    </Button>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
        </div>
      )}

      {/* SYSTEM CATEGORY MODAL */}
      {showTypeModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-md transition-all animate-in fade-in duration-300">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-sm p-10 relative">
            <h3 className="text-2xl font-semibold text-slate-800 tracking-tight mb-8">Define Category</h3>
            <Formik
              initialValues={{ name: '', description: '' }}
              validationSchema={Yup.object().shape({
                name: Yup.string().required('Name is required'),
                description: Yup.string().optional()
              })}
              onSubmit={handleAddType}
            >
              {({ isSubmitting, errors, touched }) => (
                <Form className="space-y-6">
                  <div className="relative">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider ml-1">Internal Name</label>
                    <Field
                      name="name"
                      className={`w-full bg-slate-50 border rounded-2xl p-4 text-sm font-bold focus:ring-2 outline-none transition-all ${errors.name && touched.name ? 'border-red-500 focus:ring-red-100' : 'border-transparent focus:ring-indigo-500/20'}`}
                      placeholder="e.g. Sports Fee"
                    />
                    <ErrorMessage name="name">
                      {msg => <FormError message={msg} />}
                    </ErrorMessage>
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider ml-1">Public Description</label>
                    <Field
                      as="textarea"
                      name="description"
                      className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-indigo-500/20 outline-none resize-none"
                      rows="3"
                      placeholder="Optional info..."
                    />
                  </div>
                  <div className="pt-4 flex gap-4">
                    <Button type="button" onClick={() => setShowTypeModal(false)} className="flex-1 bg-slate-100 text-slate-500 border-none font-bold">Abort</Button>
                    <Button type="submit" disabled={isSubmitting} className="flex-1 bg-slate-900 text-white font-bold">
                       {isSubmitting ? 'Creating...' : 'Create Category'}
                    </Button>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
        </div>
      )}

      {/* PRICING STRUCTURE MODAL */}
      {showStructureModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-md transition-all animate-in fade-in duration-300">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md p-10 relative">
            <h3 className="text-2xl font-semibold text-slate-800 tracking-tight mb-8">Establish Pricing</h3>
            <Formik
              initialValues={{ classroom_id: '', fee_type_id: '', amount: '' }}
              validationSchema={Yup.object().shape({
                classroom_id: Yup.string().required('Required'),
                fee_type_id: Yup.string().required('Required'),
                amount: Yup.number().min(0, 'Invalid amount').required('Required')
              })}
              onSubmit={handleAddStructure}
            >
              {({ isSubmitting, errors, touched }) => (
                <Form className="space-y-6">
                  <div className="relative">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider ml-1">Target Classroom</label>
                    <Field
                      as="select"
                      name="classroom_id"
                      className={`w-full bg-slate-50 border rounded-2xl p-4 text-sm font-bold focus:ring-2 outline-none transition-all appearance-none ${errors.classroom_id && touched.classroom_id ? 'border-red-500 focus:ring-red-100' : 'border-transparent focus:ring-indigo-500/20'}`}
                    >
                      <option value="">Select Class</option>
                      {classrooms.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </Field>
                    <ErrorMessage name="classroom_id">
                      {msg => <FormError message={msg} />}
                    </ErrorMessage>
                  </div>
                  <div className="relative">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider ml-1">Fee Model</label>
                    <Field
                      as="select"
                      name="fee_type_id"
                      className={`w-full bg-slate-50 border rounded-2xl p-4 text-sm font-bold focus:ring-2 outline-none transition-all appearance-none ${errors.fee_type_id && touched.fee_type_id ? 'border-red-500 focus:ring-red-100' : 'border-transparent focus:ring-indigo-500/20'}`}
                    >
                      <option value="">Select Category</option>
                      {feeTypes.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </Field>
                    <ErrorMessage name="fee_type_id">
                      {msg => <FormError message={msg} />}
                    </ErrorMessage>
                  </div>
                  <div className="relative">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider ml-1">Standard Amount (Rs.)</label>
                    <Field
                      name="amount"
                      type="number"
                      className={`w-full bg-slate-50 border rounded-2xl p-4 text-xl font-semibold focus:ring-2 outline-none transition-all ${errors.amount && touched.amount ? 'border-red-500 focus:ring-red-100' : 'border-transparent focus:ring-emerald-500/20'}`}
                      placeholder="0.00"
                    />
                    <ErrorMessage name="amount">
                      {msg => <FormError message={msg} />}
                    </ErrorMessage>
                  </div>
                  <div className="pt-4 flex gap-4">
                    <Button type="button" onClick={() => setShowStructureModal(false)} className="flex-1 bg-slate-100 text-slate-500 border-none font-medium">Abort</Button>
                    <Button type="submit" disabled={isSubmitting} className="flex-1 bg-brand-600 text-white font-bold">
                      {isSubmitting ? 'Deploying...' : 'Deploy Pricing'}
                    </Button>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
        </div>
      )}

      {/* RECEIPT VIEW MODAL */}
      {showReceipt && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-xl transition-all animate-in fade-in duration-300 px-4">
          <Card className="bg-white rounded-none w-full max-w-sm p-0 overflow-hidden shadow-2xl relative">
            <div className="bg-slate-900 text-white p-8 pb-12 flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center mb-4">
                <Receipt size={32} />
              </div>
              <h4 className="text-2xl font-semibold uppercase tracking-tighter">Official Receipt</h4>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.3em] mt-1">Transaction Verified</p>
            </div>

            <div className="px-8 -mt-6">
              <div className="bg-white border-2 border-slate-50 rounded-3xl p-6 shadow-xl">
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-[10px] font-semibold uppercase text-slate-400 tracking-wider">
                    <span>Reference</span>
                    <span>#{showReceipt.id.toString().padStart(6, '0')}</span>
                  </div>
                  <div className="border-b border-slate-50 pb-2">
                    <p className="text-xs font-medium text-slate-400 uppercase">Payee</p>
                    <p className="text-lg font-semibold text-slate-900">{showReceipt.student?.user?.name}</p>
                  </div>
                  <div className="border-b border-slate-50 pb-2">
                    <p className="text-xs font-medium text-slate-400 uppercase">Billing Category</p>
                    <p className="text-sm font-semibold text-slate-900">{showReceipt.structure?.fee_type?.name}</p>
                  </div>
                  <div className="flex justify-between items-center py-4">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Amount Paid</span>
                    <span className="text-2xl font-semibold text-emerald-600 tracking-tight">Rs. {showReceipt.amount.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-8 space-y-3">
              <Button
                onClick={() => triggerPrint(showReceipt)}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white py-4 rounded-2xl font-bold uppercase tracking-widest text-[10px] shadow-lg shadow-slate-900/20"
              >
                <Download size={14} className="mr-2" /> Generate Official PDF
              </Button>
              <Button
                onClick={() => setShowReceipt(null)}
                className="w-full  text-slate-400 py-2 font-bold text-sm border-none shadow-none"
              >
                Dismiss
              </Button>
            </div>
          </Card>
        </div>
      )}


      {/* PRINTABLE SLIP */}
      <div className="printable-area" style={{ height: 0, overflow: 'hidden' }}>
        <style>
          {`
            @media print {
              .fee-slip-container {
                display: flex;
                flex-direction: column;
                gap: 20px;
                padding: 10px;
                background: white;
                font-family: 'Inter', sans-serif;
              }
              .slip-part {
                border: 2px dashed #334155;
                padding: 20px;
                position: relative;
                page-break-inside: avoid;
              }
              .slip-header {
                display: flex;
                justify-content: space-between;
                border-bottom: 2px solid #0f172a;
                padding-bottom: 10px;
                margin-bottom: 15px;
              }
              .school-info h2 {
                font-size: 24px;
                font-weight: 900;
                color: #0f172a;
                margin: 0;
              }
              .copy-tag {
                background: #f1f5f9;
                padding: 4px 12px;
                border-radius: 8px;
                font-size: 10px;
                font-weight: 800;
                text-transform: uppercase;
                letter-spacing: 1px;
              }
              .slip-body {
                display: grid;
                grid-cols: 2;
                gap: 20px;
              }
              .details-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 10px;
              }
              .label {
                font-size: 9px;
                font-weight: 800;
                color: #64748b;
                text-transform: uppercase;
              }
              .value {
                font-size: 14px;
                font-weight: 700;
                color: #0f172a;
              }
              .amount-box {
                background: #f8fafc;
                border: 1px solid #e2e8f0;
                padding: 15px;
                border-radius: 12px;
                text-align: right;
              }
              .total-amount {
                font-size: 28px;
                font-weight: 900;
                color: #0f172a;
              }
              .slip-footer {
                margin-top: 20px;
                display: flex;
                justify-content: space-between;
                align-items: flex-end;
              }
              .signature-line {
                width: 150px;
                border-top: 1px solid #94a3b8;
                text-align: center;
                font-size: 10px;
                color: #64748b;
                padding-top: 5px;
              }
            }
          `}
        </style>
        
        <div className="fee-slip-container">
          {['Bank Copy', 'School Copy', 'Student Copy'].map((copyType, index) => (
            <div key={index} className="slip-part">
              <div className="slip-header">
                <div className="school-info">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-slate-900 text-white rounded-lg flex items-center justify-center">
                      <Landmark size={20} />
                    </div>
                    <div>
                      <h2>PRESTIGE ACADEMY</h2>
                      <p style={{ fontSize: '8px', fontWeight: '800', letterSpacing: '2px', color: '#94a3b8', margin: 0 }}>OFFICIAL FEE ASSESSMENT</p>
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="copy-tag">{copyType}</div>
                  <p style={{ fontSize: '12px', fontWeight: '800', marginTop: '5px' }}>INV-{selectedInvoice?.id?.toString().padStart(6, '0')}</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
                <div className="details-grid">
                  <div>
                    <p className="label">Student Name</p>
                    <p className="value">{selectedInvoice?.student?.user?.name}</p>
                  </div>
                  <div>
                    <p className="label">Roll Number</p>
                    <p className="value">{selectedInvoice?.student?.roll_number}</p>
                  </div>
                  <div>
                    <p className="label">Grade / Class</p>
                    <p className="value">{selectedInvoice?.student?.classroom?.name || 'General'}</p>
                  </div>
                  <div>
                    <p className="label">Due Date</p>
                    <p className="value">{selectedInvoice?.due_date ? new Date(selectedInvoice.due_date).toLocaleDateString() : 'N/A'}</p>
                  </div>
                  <div style={{ gridColumn: 'span 2' }}>
                    <p className="label">Fee Description</p>
                    <p className="value">{selectedInvoice?.structure?.fee_type?.name} - Monthly Billing</p>
                  </div>
                </div>

                <div className="amount-box">
                  <p className="label">Total Payable</p>
                  <p className="total-amount">Rs. {selectedInvoice?.amount?.toLocaleString()}</p>
                  <p style={{ fontSize: '8px', color: '#64748b', fontStyle: 'italic' }}>Inclusive of all administrative charges</p>
                </div>
              </div>

              <div className="slip-footer">
                <div style={{ fontSize: '9px', color: '#94a3b8', maxWidth: '300px' }}>
                  <strong>Note:</strong> Please deposit the amount by the due date. A late fee may apply after the deadline. This slip is generated electronically.
                </div>
                <div className="signature-line">Authorized Signatory</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

