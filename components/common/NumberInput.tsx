'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, PanInfo } from 'motion/react';

interface NumberInputProps {
  value: number;
  onChange: (newValue: number) => void;
  min?: number;
  max?: number;
}

const NumberInput: React.FC<NumberInputProps> = ({ value, onChange, min = 0, max = 99 }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState(value);
  const dragStartValue = useRef(0);

  useEffect(() => {
    if (!isEditing) {
        setInputValue(value);
    }
  }, [value, isEditing]);
  
  const handleDragStart = () => {
    dragStartValue.current = value;
  };

  const handleDrag = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const pixelsPerUnit = 10; // Drag 10px to change value by 1
    const delta = -Math.round(info.offset.y / pixelsPerUnit);
    let newValue = dragStartValue.current + delta;
    newValue = Math.max(min, Math.min(max, newValue));
    if (newValue !== value) {
      onChange(newValue);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Allow empty string for temporary state
    if (e.target.value === '') {
        setInputValue('' as any);
        return;
    }
    setInputValue(parseInt(e.target.value, 10));
  };

  const handleInputBlur = () => {
    let finalValue = isNaN(parseInt(String(inputValue), 10)) ? min : parseInt(String(inputValue), 10);
    finalValue = Math.max(min, Math.min(max, finalValue));
    onChange(finalValue);
    setIsEditing(false);
  };
  
  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
        handleInputBlur();
        (e.target as HTMLInputElement).blur(); // Remove focus
    } else if (e.key === 'Escape') {
        setInputValue(value); // Revert
        setIsEditing(false);
        (e.target as HTMLInputElement).blur(); // Remove focus
    }
  };
  
  return (
    <div className="flex items-center w-16 h-10 bg-dark-bg border border-dark-border rounded-md p-0 overflow-hidden text-lg">
      {isEditing ? (
        <input
          type="number"
          value={inputValue}
          onChange={handleInputChange}
          onBlur={handleInputBlur}
          onKeyDown={handleInputKeyDown}
          className="w-full h-full bg-dark-bg text-center font-semibold focus:outline-none focus:ring-2 focus:ring-brand-primary appearance-none m-0 p-0"
          style={{MozAppearance: 'textfield'}}
          autoFocus
          min={min}
          max={max}
        />
      ) : (
        <motion.div
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={0.1}
          onDragStart={handleDragStart}
          onDrag={handleDrag}
          onClick={() => setIsEditing(true)}
          className="relative w-full h-full flex items-center justify-center font-semibold cursor-ns-resize"
          title="Click to type, or drag up/down to change value"
        >
          <AnimatePresence mode="popLayout">
            <motion.span
                key={value}
                initial={{ y: -10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 10, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="absolute"
            >
                {value}
            </motion.span>
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
};

export default NumberInput;