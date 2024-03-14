import React, { useRef, useEffect } from 'react';

const Modal = ({ onClose, children }) => {
  const modalContentRef = useRef(null);

  // Event listener to close the modal if clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalContentRef.current && !modalContentRef.current.contains(event.target)) {
        onClose(); // Close modal
      }
    };

    // Add when the component mounts
    document.addEventListener('mousedown', handleClickOutside);

    // Return function to be called when unmounted
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [onClose]);

  return (
    <div className="modal-backdrop show">
      <div className="modal-content" ref={modalContentRef}>
        {children}
      </div>
    </div>
  );
};

export default Modal;
