import React from 'react';

const Boton = ({
  children,
  onClick,
  type = 'button',
  className = 'btn-primary',
  style,
  disabled = false,
  ...rest
}) => {
  return (
    <button
      type={type}
      className={className}
      onClick={onClick}
      style={style}
      disabled={disabled}
      {...rest}
    >
      {children}
    </button>
  );
};

export default Boton;
