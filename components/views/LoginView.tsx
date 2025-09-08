'use client';

import React from 'react';

interface LoginViewProps {
  onLogin: (asAdmin: boolean) => void;
}

const LoginView: React.FC<LoginViewProps> = ({ onLogin }) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-dark-bg p-4 text-center">
      <div className="max-w-md w-full">
        <h1 className="text-5xl font-bold text-brand-primary mb-2">TournaMint</h1>
        <p className="text-lg text-dark-text-secondary mb-8">Your next tournament awaits.</p>
        
        <div className="bg-dark-card rounded-lg p-8 space-y-4">
            <h2 className="text-xl font-semibold text-dark-text">Login Simulation</h2>
            <p className="text-dark-text-secondary">Select a role to enter the app.</p>
            <button
                onClick={() => onLogin(false)}
                className="w-full bg-brand-primary text-dark-text font-bold py-3 px-4 rounded-full hover:bg-brand-primary/90 transition-transform transform hover:scale-105"
            >
                Login as ProGamerX
            </button>
            <button
                onClick={() => onLogin(true)}
                className="w-full bg-dark-border text-dark-text font-bold py-3 px-4 rounded-full hover:bg-dark-border/80 transition-transform transform hover:scale-105"
            >
                Switch to Admin View
            </button>
        </div>

         <footer className="text-center p-4 mt-8 text-dark-text-secondary text-xs">
            <p>This is a demo application. No real authentication is performed.</p>
        </footer>
      </div>
    </div>
  );
};

export default LoginView;