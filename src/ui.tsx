import { useEffect, type ReactNode } from 'react';
import { X, Image as ImageIcon } from 'lucide-react';
import type { Product } from './store';

export function ProductImage({ product, className = '' }: { product: Pick<Product, 'name' | 'image'>; className?: string; iconSize?: string }) {
  if (product.image) {
    return <img src={product.image} alt={product.name} loading="lazy" className={`object-cover bg-stone-100 ${className}`} />;
  }
  return (
    <div className={`bg-stone-100 flex items-center justify-center text-stone-300 ${className}`} aria-hidden="true">
      <ImageIcon className="w-1/4 h-1/4" strokeWidth={1.25} />
    </div>
  );
}

export function useLockScroll(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', h);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', h);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);
}

/** پنجره مرکزی (مودال) */
export function Modal({
  open, onClose, title, children, wide = false,
}: { open: boolean; onClose: () => void; title?: string; children: ReactNode; wide?: boolean }) {
  useLockScroll(open, onClose);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className={`relative bg-white w-full ${wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'} rounded-t-2xl sm:rounded-2xl max-h-[92dvh] overflow-y-auto shadow-2xl animate-pop`}
      >
        {!title && (
          <button type="button" onClick={onClose} aria-label="بستن"
            className="absolute top-4 left-4 z-10 w-9 h-9 rounded-full bg-white/90 shadow flex items-center justify-center hover:bg-white">
            <X className="w-5 h-5" />
          </button>
        )}
        {title && (
          <div className="sticky top-0 z-10 bg-white/95 backdrop-blur flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h2 className="font-extrabold text-ink-900">{title}</h2>
            <button type="button" onClick={onClose} aria-label="بستن" className="p-2 -m-2 rounded-xl hover:bg-slate-100 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

/** پنل کشویی کنار صفحه */
export function Drawer({ open, onClose, children, side = 'left' }: { open: boolean; onClose: () => void; children: ReactNode; side?: 'left' | 'right' }) {
  useLockScroll(open, onClose);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/50" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className={`absolute inset-y-0 ${side === 'left' ? 'left-0 animate-slide' : 'right-0 animate-slide-r'} w-full max-w-md bg-white flex flex-col shadow-2xl`}
      >
        {children}
      </div>
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-bold text-ink-800">{label}</span>
      {children}
      {hint && <span className="block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export const inputCls =
  'w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 transition';
