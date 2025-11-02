import React from 'react';

const Separator = ({ 
  className = "",
  orientation = "horizontal",
  ...props 
}) => {
  const baseClasses = orientation === "vertical" 
    ? "w-px bg-gray-200" 
    : "h-px bg-gray-200";
  
  return (
    <div
      className={`${baseClasses} ${className}`}
      {...props}
    />
  );
};

export { Separator };