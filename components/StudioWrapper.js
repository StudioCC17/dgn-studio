import React from 'react';
import StudioPage from './StudioPage';

const StudioWrapper = ({ isOpen, onClose }) => {
  return (
    <div className={`studio-overlay ${isOpen ? 'open' : ''}`}>
      <StudioPage onClose={onClose} />
    </div>
  );
};

export default StudioWrapper;