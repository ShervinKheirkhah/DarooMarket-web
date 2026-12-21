import { Plus, Minus, ShoppingCart } from 'lucide-react';
import { fa } from '../lib';
import { discountPct, finalPrice, type Product } from '../store';
import { ProductImage } from '../ui';

interface Props {
  product: Product;
  qty: number;
  onOpen: () => void;
  onChangeQty: (delta: number) => void;
  className?: string;
}

export function ProductCard({ product, qty, onOpen, onChangeQty, className = '' }: Props) {
  const off = discountPct(product);
  const out = product.stock <= 0;

  return (
    <article className={`group bg-white flex flex-col p-3 sm:p-4 ${className}`}>
      <button type="button" onClick={onOpen} aria-label={product.name} className="relative block aspect-square rounded-lg overflow-hidden">
        <ProductImage product={product} className={`absolute inset-0 w-full h-full ${out ? 'opacity-50 grayscale' : ''}`} />
        {product.badge === 'new' && !out && (
          <span className="absolute top-2 right-2 bg-white text-brand-700 text-[11px] font-bold px-2 py-0.5 rounded">جدید</span>
        )}
      </button>

      <button
        type="button"
        onClick={onOpen}
        className="mt-3 text-right text-[13.5px] leading-6 text-ink-800 line-clamp-2 min-h-12 group-hover:text-brand-700"
      >
        {product.name}
      </button>

      <div className="mt-auto pt-2 min-h-[3.25rem] flex flex-col justify-end">
        {out ? (
          <span className="text-sm text-stone-400 font-bold py-2">ناموجود</span>
        ) : (
          <>
            {off > 0 && (
              <div className="flex items-center justify-between gap-2">
                <span className="bg-rose-600 text-white text-[11px] font-bold px-1.5 rounded-full leading-5">{fa(off)}٪</span>
                <span className="text-xs text-stone-400 line-through">{product.price.toLocaleString('fa-IR')}</span>
              </div>
            )}
            <div className="flex items-center justify-between gap-2 mt-1">
              {qty > 0 ? (
                <div className="flex items-center border border-brand-500 rounded-lg h-8">
                  <button type="button" aria-label="افزایش" disabled={qty >= product.stock} onClick={() => onChangeQty(1)}
                    className="w-7 h-full flex items-center justify-center text-brand-700 disabled:opacity-30"><Plus className="w-3.5 h-3.5" /></button>
                  <span className="w-5 text-center text-sm font-bold text-brand-700">{fa(qty)}</span>
                  <button type="button" aria-label="کاهش" onClick={() => onChangeQty(-1)}
                    className="w-7 h-full flex items-center justify-center text-brand-700"><Minus className="w-3.5 h-3.5" /></button>
                </div>
              ) : (
                <button type="button" aria-label="افزودن به سبد" onClick={() => onChangeQty(1)}
                  className="w-8 h-8 rounded-lg border border-stone-200 text-stone-500 hover:border-brand-500 hover:text-brand-600 hover:bg-brand-50 flex items-center justify-center transition-colors">
                  <ShoppingCart className="w-4 h-4" />
                </button>
              )}
              <span className="text-[15px] font-bold text-ink-900 whitespace-nowrap">
                {finalPrice(product).toLocaleString('fa-IR')} <span className="text-[11px] font-normal text-stone-500">تومان</span>
              </span>
            </div>
            {product.stock <= 5 && <span className="text-[11px] text-rose-600 mt-1.5">تنها {fa(product.stock)} عدد در انبار</span>}
          </>
        )}
      </div>
    </article>
  );
}
