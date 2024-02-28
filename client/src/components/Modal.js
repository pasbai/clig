const Modal = ({ onClose, children }) => {
  // The modal should be controlled by whether it is 'open' or 'closed'
  return (
    <div className="modal-backdrop">
      <div className="modal-content">
        {children}
        <button onClick={onClose}>Close</button> {/* This button should call the onClose function to close the modal */}
      </div>
    </div>
  );
};

export default Modal;