import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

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
        className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 bg-slate-950/90 backdrop-blur-md overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="relative max-w-5xl w-full flex flex-col items-center justify-center"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="absolute top-3 right-3 z-10 w-11 h-11 rounded-full bg-slate-900/80 hover:bg-slate-800 text-white border border-white/20 flex items-center justify-center transition-all hover:scale-105 shadow-xl cursor-pointer"
            onClick={onClose}
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <img
            src={imageUrl}
            alt={caption || 'Portfolio Image'}
            className="w-auto max-h-[82vh] rounded-3xl shadow-2xl object-contain border border-white/10"
          />

          {(caption || category) && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-center">
              {category && (
                <span className="badge-modern badge-primary-soft bg-cyan-500/20 text-cyan-300 border-cyan-400/40">
                  {category}
                </span>
              )}
              {caption && <span className="text-sm font-medium text-slate-200">{caption}</span>}
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
