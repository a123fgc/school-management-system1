import React from 'react';

const Button = ({ children, onClick, variant = "primary", className = "", ...props }) => {
  const baseStyle = "px-6 py-2.5 rounded-xl font-semibold uppercase tracking-wider text-[11px] transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 shadow-sm";
  
  const variants = {
    primary: "bg-brand-600 text-white hover:bg-brand-700 hover:shadow-soft-lg border border-brand-500",
    secondary: "bg-white text-slate-600 border border-slate-200/60 hover:bg-slate-50 hover:border-slate-300",
    danger: "bg-brand-error text-white hover:bg-rose-600 hover:shadow-soft-lg border border-rose-400",
    success: "bg-brand-success text-white hover:bg-emerald-700 hover:shadow-soft-lg border border-emerald-500",
    ghost: "bg-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-700"
  };

  return (
    <button 
      onClick={onClick} 
      className={`${baseStyle} ${variants[variant] || variants.primary} ${className}`} 
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;