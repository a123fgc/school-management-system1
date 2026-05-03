import React from 'react';

const Card = ({ children, className = "", noPadding = false }) => (
  <div className={`
    bg-white 
    rounded-[2rem] 
    shadow-soft 
    border 
    border-slate-100 
    transition-all 
    duration-300 
    ${noPadding ? '' : 'p-8'} 
    ${className}
  `}>
    {children}
  </div>
);

export default Card;