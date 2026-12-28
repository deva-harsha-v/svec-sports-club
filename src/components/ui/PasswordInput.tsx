import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export interface PasswordInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  leftIcon?: React.ReactNode;
  toggleClassName?: string;
}

export const PasswordInput: React.FC<PasswordInputProps> = ({
  leftIcon,
  className = '',
  toggleClassName = 'text-[#8B95A7] hover:text-[#F5F7FA]',
  ...props
}) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      {leftIcon}
      <input
        {...props}
        type={visible ? 'text' : 'password'}
        className={`${className} pr-9`}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md transition-colors cursor-pointer focus:outline-none ${toggleClassName}`}
      >
        {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
};
