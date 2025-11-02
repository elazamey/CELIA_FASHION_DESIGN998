import React from 'react';

const Label = ({ 
  children, 
  className = "", 
  htmlFor,
  ...props 
}) => {
  const baseClasses = "text-sm font-medium text-gray-700";
  
  return (
    <label
      htmlFor={htmlFor}
      className={`${baseClasses} ${className}`}
      {...props}
    >
      {children}
    </label>
  );
};

export { Label };