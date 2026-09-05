import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface LightboxModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  caption?: string;
  category?: string;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  isOpen,
  onClose,
  imageUrl,
  caption,
  category,
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div
        className="modal show d-block"
        tabIndex={-1}
        style={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', zIndex: 1060 }}
        onClick={onClose}
      >
        <div
          className="modal-dialog modal-dialog-centered modal-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="modal-content bg-transparent border-0 text-white"
          >
            <div className="position-relative text-center">
              <button
                type="button"
                className="btn btn-dark rounded-circle position-absolute top-0 end-0 m-3 d-flex align-items-center justify-content-center"
                style={{ width: 44, height: 44, zIndex: 10, background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.2)' }}
                onClick={onClose}
              >
                <i className="bi bi-x-lg fs-5"></i>
              </button>
              <img
                src={imageUrl}
                alt={caption || 'Portfolio Image'}
                className="img-fluid rounded-4 shadow-2xl"
                style={{ maxHeight: '80vh', objectFit: 'contain' }}
              />
              {(caption || category) && (
                <div className="mt-3 text-center">
                  {category && <span className="badge bg-primary me-2 px-3 py-1.5 rounded-pill">{category}</span>}
                  {caption && <span className="fw-medium fs-6 text-white-90">{caption}</span>}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
};
