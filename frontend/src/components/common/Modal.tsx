import type { ReactNode } from "react";
import { X } from "lucide-react";
import Button from "./Button";

type ModalProps = {
  children: ReactNode;
  isOpen: boolean;
  title: string;
  onClose: () => void;
};

const Modal = ({ children, isOpen, onClose, title }: ModalProps) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4">
      <section className="w-full max-w-lg rounded-xl bg-white p-6 shadow-2xl shadow-slate-950/20">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
          <Button aria-label="Close modal" className="size-11 px-0" onClick={onClose} variant="ghost">
            <X aria-hidden className="size-5" />
          </Button>
        </div>
        {children}
      </section>
    </div>
  );
};

export default Modal;
