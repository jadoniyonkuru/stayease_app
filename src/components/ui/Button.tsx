import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'navy';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  fullWidth?: boolean;
}

const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  fullWidth = false,
  className = '',
  ...props
}) => {
  const base = 'inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed font-sans';

  const variants = {
    primary: 'bg-[#E8472A] text-white hover:bg-[#C93D22]',
    secondary: 'bg-[#111111] text-white hover:bg-[#333333]',
    outline: 'bg-transparent text-[#111111] border border-[#E8E8E8] hover:border-[#E8472A] hover:text-[#E8472A]',
    ghost: 'bg-transparent text-white border border-white/30 hover:bg-white/10',
    navy: 'bg-[#1A1A2E] text-white hover:bg-[#16213E]',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-6 py-3 text-sm',
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
