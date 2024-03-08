import React from 'react';

const Modal = ({ onClose, children }) => {
  return (
    <div className="modal-backdrop show">
      <div className="modal-content">
        {children}
      </div>
    </div>
  );
  }
  
export default Modal;
