import React from 'react';

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement>;

const Select: React.FC<SelectProps> = ({ children, ...props }) => {
  return (
    <select className="select" {...props}>
      {children}
    </select>
  );
};

export default Select;
