import React from 'react';
import { AlertCircle } from 'lucide-react';

const FormError = ({ message }) => {
  if (!message) return null;

  return (
    <div className="flex items-center gap-1.5 text-rose-500 font-bold text-[10px] mt-1.5 animate-in slide-in-from-top-1 duration-300">
      <AlertCircle size={12} className="shrink-0" />
      <span className="uppercase tracking-wider">{message}</span>
    </div>
  );
};

export default FormError;
