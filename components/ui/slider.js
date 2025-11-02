import React, { useState, useRef, useEffect } from 'react';

const Slider = ({ 
  value = [0], 
  onValueChange,
  min = 0, 
  max = 100, 
  step = 1,
  className = "",
  ...props 
}) => {
  const [internalValue, setInternalValue] = useState(value);
  const sliderRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    setInternalValue(value);
  }, [value]);

  const handleMouseDown = (e) => {
    setIsDragging(true);
    handleMouseMove(e);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const handleMouseMove = (e) => {
    if (!isDragging && e.type !== 'mousedown') return;
    
    if (sliderRef.current) {
      const rect = sliderRef.current.getBoundingClientRect();
      const percentage = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
      const newValue = min + (max - min) * percentage;
      const steppedValue = Math.round(newValue / step) * step;
      
      setInternalValue([steppedValue]);
      onValueChange?.([steppedValue]);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
  };

  const percentage = ((internalValue[0] - min) / (max - min)) * 100;

  const baseClasses = "relative w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer";
  
  return (
    <div className={`${className}`} {...props}>
      <div
        ref={sliderRef}
        className={baseClasses}
        onMouseDown={handleMouseDown}
        style={{
          background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${percentage}%, #e5e7eb ${percentage}%, #e5e7eb 100%)`
        }}
      >
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={internalValue[0]}
          className="absolute w-full h-2 bg-transparent appearance-none cursor-pointer slider-thumb"
          onChange={(e) => {
            const newValue = [parseFloat(e.target.value)];
            setInternalValue(newValue);
            onValueChange?.(newValue);
          }}
        />
        <style jsx>{`
          .slider-thumb::-webkit-slider-thumb {
            appearance: none;
            height: 20px;
            width: 20px;
            border-radius: 50%;
            background: #3b82f6;
            cursor: pointer;
            border: 2px solid #ffffff;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          }
          
          .slider-thumb::-moz-range-thumb {
            height: 20px;
            width: 20px;
            border-radius: 50%;
            background: #3b82f6;
            cursor: pointer;
            border: 2px solid #ffffff;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          }
        `}</style>
      </div>
      <div className="flex justify-between text-xs text-gray-500 mt-1">
        <span>{min}</span>
        <span className="font-medium">{internalValue[0]}</span>
        <span>{max}</span>
      </div>
    </div>
  );
};

export { Slider };