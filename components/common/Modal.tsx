'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence, Variants } from 'motion/react';
import { CLOSE_SVG } from '../icons/Icons';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const backdropVariants: Variants = {
    visible: { opacity: 1 },
    hidden: { opacity: 0 },
};

const modalVariants: Variants = {
    hidden: {
        y: "-50px",
        scale: 0.95,
        opacity: 0,
    },
    visible: {
        y: "0",
        scale: 1,
        opacity: 1,
        transition: {
            duration: 0.2,
            ease: "easeOut"
        }
    },
    exit: {
        y: "50px",
        scale: 0.95,
        opacity: 0,
        transition: {
            duration: 0.15,
            ease: "easeIn"
        }
    }
};

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
    }
    return () => {
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
        {isOpen && (
            <motion.div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm"
                onClick={onClose}
                variants={backdropVariants}
                initial="hidden"
                animate="visible"
                exit="hidden"
                transition={{ duration: 0.2 }}
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-title"
            >
                <motion.div
                    className="bg-dark-card rounded-lg shadow-xl w-full max-w-fit m-4 border border-dark-border flex flex-col"
                    onClick={(e) => e.stopPropagation()}
                    variants={modalVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                >
                    <header className="flex items-center justify-between p-4 border-b border-dark-border">
                    <h2 id="modal-title" className="text-lg font-bold text-dark-text">
                        {title}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-1 rounded-full text-dark-text-secondary hover:text-dark-text hover:bg-dark-border transition-colors"
                        aria-label="Close modal"
                    >
                        {CLOSE_SVG}
                    </button>
                    </header>
                    <div className="p-1 sm:p-2 overflow-auto">
                    {children}
                    </div>
                </motion.div>
            </motion.div>
        )}
    </AnimatePresence>
  );
};

export default Modal;