import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input: React.FC<InputProps> = ({ label, error, className = '', ...props }) => {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="text-[11px] font-semibold text-[#222222] tracking-wide uppercase">
          {label}
        </label>
      )}
      <input
        className={`border border-[#E8E8E8] rounded-lg px-3 py-2.5 text-sm font-sans text-[#222222] outline-none focus:border-[#E8472A] transition-colors ${error ? 'border-red-500' : ''} ${className}`}
        {...props}
      />
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
};

export default Input;
