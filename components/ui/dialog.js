import React, { useState, useEffect } from 'react';

const Dialog = ({ 
  children, 
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  ...props 
}) => {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;

  useEffect(() => {
    if (controlledOpen !== undefined) {
      setInternalOpen(controlledOpen);
    }
  }, [controlledOpen]);

  const handleOpenChange = (newOpen) => {
    if (controlledOpen === undefined) {
      setInternalOpen(newOpen);
    }
    onOpenChange?.(newOpen);
  };

  return (
    <>
      {React.Children.map(children, child => {
        if (child.type === DialogTrigger) {
          return React.cloneElement(child, {
            onOpenChange: handleOpenChange
          });
        }
        if (child.type === DialogContent) {
          return isOpen ? (
            <DialogOverlay onOpenChange={handleOpenChange}>
              {React.cloneElement(child, {
                onOpenChange: handleOpenChange
              })}
            </DialogOverlay>
          ) : null;
        }
        return child;
      })}
    </>
  );
};

const DialogOverlay = ({ 
  children, 
  onOpenChange,
  className = "",
  ...props 
}) => {
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onOpenChange?.(false);
    }
  };

  const baseClasses = "fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0";
  
  return (
    <div 
      className={`${baseClasses} ${className}`}
      onClick={handleBackdropClick}
      {...props}
    >
      {children}
    </div>
  );
};

const DialogContent = ({ 
  children, 
  onOpenChange,
  className = "",
  ...props 
}) => {
  const baseClasses = "fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border border-gray-200 bg-white p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg";
  
  return (
    <div className={`${baseClasses} ${className}`} {...props}>
      {children}
      <button
        onClick={() => onOpenChange?.(false)}
        className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-white transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        <span className="sr-only">إغلاق</span>
        <svg
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
};

const DialogHeader = ({ 
  children, 
  className = "",
  ...props 
}) => {
  const baseClasses = "flex flex-col space-y-1.5 text-center sm:text-left";
  
  return (
    <div className={`${baseClasses} ${className}`} {...props}>
      {children}
    </div>
  );
};

const DialogTitle = ({ 
  children, 
  className = "",
  ...props 
}) => {
  const baseClasses = "text-lg font-semibold leading-none tracking-tight";
  
  return (
    <h2 className={`${baseClasses} ${className}`} {...props}>
      {children}
    </h2>
  );
};

const DialogTrigger = ({ 
  children, 
  onOpenChange,
  asChild = false,
  ...props 
}) => {
  const handleClick = () => {
    onOpenChange?.(true);
  };

  if (asChild) {
    return React.cloneElement(children, {
      onClick: handleClick
    });
  }

  return (
    <button onClick={handleClick} {...props}>
      {children}
    </button>
  );
};

export { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
};