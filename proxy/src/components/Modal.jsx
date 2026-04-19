import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

const Modal = ({ isOpen, onClose, title, children, maxWidth = "max-w-md" }) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-[#0A0C10]/95 backdrop-blur-md"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className={`relative w-full ${maxWidth} bg-[#111318] border border-[#2A2D35] flex flex-col shadow-2xl overflow-hidden`}
        >
          <div className="flex items-center justify-between p-4 bg-[#0A0C10] border-b border-[#2A2D35]">
            <div className="flex items-center gap-2">
              <div className="w-1 h-3 bg-[#00D4FF]" />
              <h3 className="font-mono text-[10px] font-black text-[#F1F5F9] tracking-[0.2em] uppercase">
                {title}
              </h3>
            </div>
            <button onClick={onClose} className="text-[#334155] hover:text-[#00D4FF] transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-8 bg-[#111318] max-h-[80vh] overflow-y-auto custom-scrollbar">
            {children}
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

export default Modal;