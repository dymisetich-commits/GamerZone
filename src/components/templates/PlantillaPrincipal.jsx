import React from 'react';

const PlantillaPrincipal = ({ children }) => {
  return (
    <div className="plantilla-principal" style={{ width: '100%', minHeight: '80vh' }}>
      {children}
    </div>
  );
};

export default PlantillaPrincipal;
