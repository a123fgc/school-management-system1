import React from 'react';

const Badge = ({ children, variant = "default", className = "" }) => {
  const variants = {
    default: "bg-slate-100 text-slate-600 border-slate-200/60",
    success: "bg-brand-50 text-brand-success border-brand-100/50",
    warning: "bg-amber-50 text-amber-600 border-amber-100/50",
    danger: "bg-rose-50 text-brand-error border-rose-100/50",
    blue: "bg-brand-50 text-brand-600 border-brand-100/50"
  };

  return (
    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-medium uppercase tracking-wider border shadow-sm transition-all hover:translate-y-[-1px] ${variants[variant] || variants.default} ${className}`}>
      {children}
    </span>
  );
};

export default Badge;