import React from 'react';

const Modal = ({ onClose, children }) => {
  return (
    <div className="modal-backdrop show">
      <div className="modal-content">
        {children}
        <button onClick={onClose} className="modal-close-button">Close</button>
      </div>
    </div>
  );
};

export default Modal;
