import React from 'react';

const Progress = ({ 
  value = 0, 
  className = "",
  ...props 
}) => {
  const percentage = Math.min(Math.max(value, 0), 100);
  
  const baseClasses = "relative w-full overflow-hidden rounded-full bg-gray-200";
  
  return (
    <div className={`${baseClasses} ${className}`} {...props}>
      <div
        className="h-full bg-blue-600 transition-all duration-300 ease-in-out"
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
};

export { Progress };