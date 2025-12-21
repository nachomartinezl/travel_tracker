import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'delete';
}

const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  children,
  ...props
}) => {
  const getButtonClassName = () => {
    switch (variant) {
      case 'secondary':
        return 'secondaryButton';
      case 'delete':
        return 'deleteButton';
      default:
        return 'primaryButton';
    }
  };

  return (
    <button className={getButtonClassName()} {...props}>
      {children}
    </button>
  );
};

export default Button;
