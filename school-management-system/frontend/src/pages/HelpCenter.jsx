import React from 'react';
import { Search, Book, MessageCircle, Phone, Mail, ChevronRight, PlayCircle, FileText } from 'lucide-react';
import Card from '../components/ui/Card';

const HelpCenter = () => {
  const faqs = [
    { q: "How do I mark attendance?", a: "Go to the Attendance tab, select your classroom, and mark students as Present, Absent, or Late. Don't forget to click 'Finalize & Save' at the bottom." },
    { q: "Can I change my role?", a: "Roles are assigned by the system administrator. If you believe your role is incorrect, please contact the IT support department." },
    { q: "How to generate fee slips?", a: "Admins can go to Fee Management, select a student or class, and click on 'Generate Slip'. You can then print or download the PDF." },
    { q: "Where can I see the timetable?", a: "The Timetable feature is available in your main sidebar. It shows your scheduled classes and room assignments for the week." }
  ];

  const categories = [
    { title: "Getting Started", icon: PlayCircle, count: 5, color: "text-blue-500", bg: "bg-blue-50" },
    { title: "Academic Record", icon: FileText, count: 8, color: "text-emerald-500", bg: "bg-emerald-50" },
    { title: "Fee & Finance", icon: Book, count: 12, color: "text-amber-500", bg: "bg-amber-50" },
    { title: "System Status", icon: Shield, icon: Shield, count: 3, color: "text-rose-500", bg: "bg-rose-50" }
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-12 animate-in">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-[3rem] bg-slate-900 px-8 py-16 text-center shadow-2xl">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
            <div className="absolute top-10 left-10 w-64 h-64 bg-brand-500 rounded-full blur-[100px]" />
            <div className="absolute bottom-10 right-10 w-64 h-64 bg-indigo-500 rounded-full blur-[100px]" />
        </div>
        
        <h1 className="relative text-4xl md:text-5xl font-black text-white mb-6 tracking-tight">How can we help you today?</h1>
        <div className="relative max-w-2xl mx-auto">
          <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-2 pl-6 focus-within:bg-white focus-within:ring-4 focus-within:ring-brand-500/20 transition-all group">
            <Search className="text-white/40 group-focus-within:text-brand-500" size={20} />
            <input 
              type="text" 
              placeholder="Search for articles, guides, and more..."
              className="w-full bg-transparent border-none outline-none text-white group-focus-within:text-slate-800 py-3 font-medium placeholder:text-white/30"
            />
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {categories.map((cat, idx) => (
          <button key={idx} className="group p-8 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all text-left">
            <div className={`w-14 h-14 ${cat.bg} ${cat.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
              <cat.icon size={28} />
            </div>
            <h3 className="text-lg font-black text-slate-800 mb-1">{cat.title}</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{cat.count} Articles</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* FAQs */}
        <div className="lg:col-span-2 space-y-8">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-2">Frequently Asked Questions</h2>
            <p className="text-slate-500 font-medium text-sm">Quick answers to common questions about the system</p>
          </div>
          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div key={idx} className="group p-6 bg-white rounded-3xl border border-slate-100 hover:border-brand-200 transition-all cursor-pointer shadow-sm">
                <div className="flex justify-between items-center gap-4">
                  <h4 className="font-bold text-slate-700 leading-tight">{faq.q}</h4>
                  <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-brand-50 group-hover:text-brand-500 transition-colors">
                    <ChevronRight size={18} />
                  </div>
                </div>
                <p className="mt-4 text-sm text-slate-500 leading-relaxed opacity-0 max-h-0 overflow-hidden group-hover:opacity-100 group-hover:max-h-40 transition-all duration-500">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Support Section */}
        <div className="space-y-8">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-2">Still Need Help?</h2>
            <p className="text-slate-500 font-medium text-sm">Our support team is here to assist you</p>
          </div>
          <Card className="p-8 border-none shadow-xl shadow-slate-200/60 bg-gradient-to-br from-brand-600 to-indigo-700 text-white">
            <h3 className="text-xl font-black mb-6">Contact Support</h3>
            <div className="space-y-4">
              <a href="mailto:support@edunexus.com" className="flex items-center gap-4 p-4 bg-white/10 hover:bg-white/20 rounded-2xl transition-colors">
                <Mail size={20} />
                <div className="text-left">
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">Email Us</p>
                  <p className="font-bold">support@edunexus.com</p>
                </div>
              </a>
              <a href="tel:+1234567890" className="flex items-center gap-4 p-4 bg-white/10 hover:bg-white/20 rounded-2xl transition-colors">
                <Phone size={20} />
                <div className="text-left">
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">Call Us</p>
                  <p className="font-bold">+1 (234) 567-890</p>
                </div>
              </a>
              <button className="w-full flex items-center gap-4 p-4 bg-white text-brand-600 rounded-2xl hover:bg-brand-50 transition-colors">
                <MessageCircle size={20} />
                <div className="text-left">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-brand-400">Live Chat</p>
                  <p className="font-bold">Chat with an Expert</p>
                </div>
              </button>
            </div>
          </Card>

          <Card className="p-6 border-slate-100 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400">
                <FileText size={24} />
              </div>
              <div>
                <h4 className="font-black text-slate-800 text-sm">Documentation</h4>
                <p className="text-xs font-medium text-slate-400">Read full user manual</p>
              </div>
              <ChevronRight className="ml-auto text-slate-300" size={16} />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default HelpCenter;
