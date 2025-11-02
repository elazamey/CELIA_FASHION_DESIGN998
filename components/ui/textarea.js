import React from 'react';

const Textarea = ({ 
  className = "", 
  ...props 
}) => {
  const baseClasses = "block w-full rounded-md border border-gray-300 px-3 py-2 text-sm placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-vertical";
  
  return (
    <textarea
      className={`${baseClasses} ${className}`}
      {...props}
    />
  );
};

export { Textarea };