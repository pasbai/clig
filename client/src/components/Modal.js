const Modal = ({ onClose, children, show }) => {
  return (
    <div className={show ? "modal-backdrop show" : "modal-backdrop"} onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        {children}
        <button onClick={onClose}>Close</button>
      </div>
    </div>
  );
};

  export default Modal;
  