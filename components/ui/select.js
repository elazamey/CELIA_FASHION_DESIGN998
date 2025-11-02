import React, { useState, useRef, useEffect } from 'react';

const Select = ({ 
  children, 
  value, 
  onValueChange,
  className = "", 
  ...props 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedValue, setSelectedValue] = useState(value || "");
  const dropdownRef = useRef(null);

  useEffect(() => {
    setSelectedValue(value || "");
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleValueChange = (newValue) => {
    setSelectedValue(newValue);
    onValueChange?.(newValue);
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef} {...props}>
      {React.Children.map(children, child => {
        if (child.type === SelectTrigger) {
          return React.cloneElement(child, {
            onClick: () => setIsOpen(!isOpen),
            isOpen,
            value: selectedValue
          });
        }
        if (child.type === SelectContent) {
          return isOpen ? React.cloneElement(child, {
            onValueChange: handleValueChange
          }) : null;
        }
        return child;
      })}
    </div>
  );
};

const SelectTrigger = ({ 
  children, 
  className = "", 
  onClick, 
  isOpen, 
  value,
  ...props 
}) => {
  const baseClasses = "flex h-10 w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500";
  
  return (
    <button
      type="button"
      className={`${baseClasses} ${className}`}
      onClick={onClick}
      {...props}
    >
      <span className="truncate">{value}</span>
      <svg
        className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    </button>
  );
};

const SelectContent = ({ 
  children, 
  className = "", 
  onValueChange,
  ...props 
}) => {
  const baseClasses = "absolute z-50 min-w-[8rem] overflow-hidden rounded-md border border-gray-200 bg-white p-1 shadow-md";
  
  return (
    <div className={`${baseClasses} ${className}`} {...props}>
      {React.Children.map(children, child => {
        return React.cloneElement(child, {
          onValueChange
        });
      })}
    </div>
  );
};

const SelectItem = ({ 
  children, 
  value,
  className = "", 
  onValueChange,
  ...props 
}) => {
  const baseClasses = "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none hover:bg-gray-100 focus:bg-gray-100";
  
  const handleClick = () => {
    onValueChange?.(value);
  };

  return (
    <div
      className={`${baseClasses} ${className}`}
      onClick={handleClick}
      {...props}
    >
      {children}
    </div>
  );
};

const SelectValue = ({ 
  placeholder = "اختر...", 
  className = "",
  ...props 
}) => {
  return (
    <span className={`${className}`} {...props}>
      {placeholder}
    </span>
  );
};

export { 
  Select, 
  SelectTrigger, 
  SelectContent, 
  SelectItem, 
  SelectValue 
};