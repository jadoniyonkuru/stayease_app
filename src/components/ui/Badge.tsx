import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'red' | 'green' | 'amber' | 'gray' | 'navy' | 'dark';
  className?: string;
}

const Badge: React.FC<BadgeProps> = ({ children, variant = 'gray', className = '' }) => {
  const variants = {
    red: 'bg-[#FEF0EE] text-[#E8472A]',
    green: 'bg-[#E1F5EE] text-[#085041]',
    amber: 'bg-[#FAEEDA] text-[#633806]',
    gray: 'bg-[#F5F5F5] text-[#888888]',
    navy: 'bg-[#1A1A2E] text-white',
    dark: 'bg-[#111111] text-white',
  };

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};

export default Badge;
