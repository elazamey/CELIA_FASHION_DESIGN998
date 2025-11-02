import React, { useState, useEffect } from 'react';

const Tabs = ({ 
  value, 
  defaultValue, 
  onValueChange, 
  children, 
  className = "",
  ...props 
}) => {
  const [activeTab, setActiveTab] = useState(value || defaultValue || '');

  useEffect(() => {
    if (value !== undefined) {
      setActiveTab(value);
    }
  }, [value]);

  const handleTabChange = (newValue) => {
    if (value === undefined) {
      setActiveTab(newValue);
    }
    onValueChange?.(newValue);
  };

  return (
    <div className={className} {...props}>
      {React.Children.map(children, child => {
        if (child.type === TabsList) {
          return React.cloneElement(child, {
            activeTab,
            onTabChange: handleTabChange
          });
        }
        if (child.type === TabsContent) {
          return activeTab === child.props.value ? child : null;
        }
        return child;
      })}
    </div>
  );
};

const TabsList = ({ 
  children, 
  activeTab, 
  onTabChange,
  className = "",
  ...props 
}) => {
  const baseClasses = "inline-flex h-10 items-center justify-center rounded-md bg-gray-100 p-1 text-gray-500";
  
  return (
    <div className={`${baseClasses} ${className}`} {...props}>
      {React.Children.map(children, child => {
        return React.cloneElement(child, {
          activeTab,
          onTabChange
        });
      })}
    </div>
  );
};

const TabsTrigger = ({ 
  children, 
  value,
  activeTab,
  onTabChange,
  className = "",
  ...props 
}) => {
  const isActive = activeTab === value;
  const baseClasses = "inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-white transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50";
  const activeClasses = "bg-white text-gray-950 shadow-sm";
  const inactiveClasses = "text-gray-600 hover:text-gray-900";
  
  const handleClick = () => {
    onTabChange?.(value);
  };

  return (
    <button
      className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses} ${className}`}
      onClick={handleClick}
      {...props}
    >
      {children}
    </button>
  );
};

const TabsContent = ({ 
  children, 
  value,
  className = "",
  ...props 
}) => {
  const baseClasses = "mt-2 ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2";
  
  return (
    <div className={`${baseClasses} ${className}`} {...props}>
      {children}
    </div>
  );
};

export { Tabs, TabsList, TabsTrigger, TabsContent };