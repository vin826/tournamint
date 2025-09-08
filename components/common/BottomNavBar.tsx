'use client';

import React from 'react';
import { HOME_SVG, SEARCH_SVG, BELL_SVG, ENVELOPE_SVG, USERS_GROUP_SVG } from '../icons/Icons';

interface NavItem {
  id: string;
  label: string;
  icon: (isFilled?: boolean) => JSX.Element;
}

const navItems: NavItem[] = [
  { id: 'home', label: 'Home', icon: HOME_SVG },
  { id: 'search', label: 'Search', icon: SEARCH_SVG },
  { id: 'notifications', label: 'Notifications', icon: BELL_SVG },
  { id: 'messages', label: 'Messages', icon: ENVELOPE_SVG },
  { id: 'following', label: 'Following', icon: USERS_GROUP_SVG },
];

interface BottomNavBarProps {
  activeTab: string;
  onTabClick: (tabId: string) => void;
}

const BottomNavBar: React.FC<BottomNavBarProps> = ({ activeTab, onTabClick }) => {
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg bg-dark-bg/80 backdrop-blur-sm border-t border-dark-border">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabClick(item.id)}
              className={`flex flex-col items-center justify-center w-full h-full transition-colors duration-200 
                ${isActive ? 'text-brand-primary' : 'text-dark-text-secondary hover:text-dark-text'}`}
              aria-label={item.label}
            >
              {item.icon(isActive)}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNavBar;