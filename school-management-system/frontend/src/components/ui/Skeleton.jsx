import React from 'react';

const Skeleton = ({ className = '', variant = 'rect' }) => {
  // Use a slightly more visible base color and ensure the animation is active
  const baseClasses = 'animate-pulse bg-slate-200/80 transition-opacity duration-1000';
  
  const variants = {
    rect: 'rounded-xl',
    circle: 'rounded-full',
    text: 'h-2 rounded-lg'
  };

  return (
    <div 
      className={`${baseClasses} ${variants[variant] || variants.rect} ${className}`}
      aria-hidden="true"
    />
  );
};

export default Skeleton;
