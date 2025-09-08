
import React from 'react';

interface HeaderProps {
    title: string;
    children?: React.ReactNode;
}

const Header: React.FC<HeaderProps> = ({ title, children }) => {
    return (
        <header className="sticky top-0 z-10 bg-dark-bg/80 backdrop-blur-sm border-b border-dark-border p-4 flex items-center justify-between">
            <h1 className="text-xl font-bold text-dark-text">{title}</h1>
            <div className="flex items-center space-x-4">
                {children}
            </div>
        </header>
    );
};

export default Header;