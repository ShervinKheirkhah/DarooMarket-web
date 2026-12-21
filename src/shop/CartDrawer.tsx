import { useState } from 'react';
import { X, Plus, Minus, ShoppingBag, ArrowRight, CheckCircle2, Phone } from 'lucide-react';
import { fa, toman, toEnDigits, uid } from '../lib';
import { finalPrice, useStore, type Order, type Product } from '../store';
import { Drawer, Field, ProductImage, inputCls } from '../ui';

export interface Line { product: Product; qty: number }

export function CartDrawer({
  open, onClose, lines, onChangeQty, onClear,
}: {
  open: boolean;
  onClose: () => void;
  lines: Line[];
  onChangeQty: (id: string, d: number) => void;
  onClear: () => void;
}) {
  const { settings, orders, set } = useStore();
  const [step, setStep] = useState<'cart' | 'form' | 'done'>('cart');
  const [form, setForm] = useState({ name: '', phone: '', address: '', note: '' });
  const [error, setError] = useState('');
  const [doneNumber, setDoneNumber] = useState(0);

  const total = lines.reduce((s, l) => s + finalPrice(l.product) * l.qty, 0);
  const count = lines.reduce((s, l) => s + l.qty, 0);

  const close = () => {
    onClose();
    if (step === 'done') setStep('cart');
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const phone = toEnDigits(form.phone).replace(/\D/g, '');
    if (form.name.trim().length < 3) return setError('نام و نام خانوادگی را کامل وارد کنید.');
    if (!/^09\d{9}$/.test(phone)) return setError('شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.');
    if (form.address.trim().length < 8) return setError('آدرس را کامل‌تر وارد کنید.');

    const number = Math.max(1000, ...orders.map((o) => o.number)) + 1;
    const order: Order = {
      id: uid(),
      number,
      createdAt: new Date().toISOString(),
      status: 'new',
      customer: { name: form.name.trim(), phone, address: form.address.trim() },
      items: lines.map((l) => ({ productId: l.product.id, name: l.product.name, price: finalPrice(l.product), qty: l.qty })),
      total,
      note: form.note.trim() || undefined,
    };
    set((s) => ({
      ...s,
      orders: [order, ...s.orders],
      products: s.products.map((p) => {
        const l = lines.find((x) => x.product.id === p.id);
        return l ? { ...p, stock: Math.max(0, p.stock - l.qty) } : p;
      }),
    }));
    setDoneNumber(number);
    setError('');
    setForm({ name: '', phone: '', address: '', note: '' });
    onClear();
    setStep('done');
  };

  return (
    <Drawer open={open} onClose={close}>
      <div className="flex items-center justify-between px-5 h-16 border-b border-stone-100 shrink-0">
        <div className="flex items-center gap-2">
          {step === 'form' && (
            <button type="button" onClick={() => setStep('cart')} aria-label="بازگشت" className="p-1.5 rounded-lg hover:bg-stone-100">
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
          <h2 className="font-extrabold text-ink-900">
            {step === 'form' ? 'اطلاعات ارسال' : step === 'done' ? 'ثبت سفارش' : 'سبد خرید'}
          </h2>
          {step === 'cart' && count > 0 && (
            <span className="text-xs font-bold bg-brand-50 text-brand-700 px-2 py-0.5 rounded">{fa(count)} کالا</span>
          )}
        </div>
        <button type="button" onClick={close} aria-label="بستن" className="p-2 rounded-xl hover:bg-stone-100">
          <X className="w-5 h-5" />
        </button>
      </div>

      {step === 'done' ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 px-8">
          <span className="w-16 h-16 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center">
            <CheckCircle2 className="w-9 h-9" />
          </span>
          <h3 className="text-lg font-extrabold text-ink-900">سفارش شما ثبت شد</h3>
          <p className="text-sm text-stone-600 leading-7">
            شماره سفارش: <b className="text-ink-900">{fa(doneNumber)}</b>
            <br />
            {settings.shippingNote}
          </p>
          <button type="button" onClick={close} className="mt-2 px-6 py-3 rounded-lg bg-brand-600 text-white text-sm font-bold">
            ادامه خرید
          </button>
        </div>
      ) : lines.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 text-stone-400">
          <span className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center">
            <ShoppingBag className="w-7 h-7" />
          </span>
          <span className="text-sm">سبد خرید شما خالی است.</span>
        </div>
      ) : step === 'cart' ? (
        <>
          <ul className="flex-1 overflow-y-auto px-5 divide-y divide-stone-100">
            {lines.map(({ product, qty }) => (
              <li key={product.id} className="py-4 flex gap-3.5">
                <ProductImage product={product} className="w-20 h-20 rounded-lg shrink-0" />
                <div className="flex-1 min-w-0 flex flex-col">
                  <span className="text-[11px] text-stone-400 font-bold">{product.brand}</span>
                  <span className="text-sm font-bold text-ink-900 line-clamp-2 leading-6">{product.name}</span>
                  <div className="flex items-center justify-between mt-auto pt-1">
                    <span className="text-sm font-extrabold">{toman(finalPrice(product) * qty)}</span>
                    <div className="flex items-center border border-stone-200 rounded-lg p-0.5">
                      <button type="button" aria-label="افزایش" disabled={qty >= product.stock} onClick={() => onChangeQty(product.id, 1)}
                        className="w-7 h-7 rounded-md bg-white flex items-center justify-center disabled:opacity-40">
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-bold">{fa(qty)}</span>
                      <button type="button" aria-label="کاهش" onClick={() => onChangeQty(product.id, -1)}
                        className="w-7 h-7 rounded-md bg-white flex items-center justify-center">
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="p-5 border-t border-stone-100 space-y-4 shrink-0">
            <div className="flex justify-between items-center">
              <span className="text-sm text-stone-500">جمع کل</span>
              <span className="text-lg font-extrabold text-ink-900">{toman(total)}</span>
            </div>
            <button type="button" onClick={() => setStep('form')}
              className="w-full py-3.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm transition-colors">
              ادامه و ثبت سفارش
            </button>
          </div>
        </>
      ) : (
        <form onSubmit={submit} className="flex-1 flex flex-col min-h-0">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            <Field label="نام و نام خانوادگی">
              <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" />
            </Field>
            <Field label="شماره موبایل">
              <input className={inputCls} dir="ltr" inputMode="numeric" placeholder="09xxxxxxxxx" value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })} autoComplete="tel" />
            </Field>
            <Field label="آدرس">
              <textarea className={`${inputCls} min-h-24 resize-none`} value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })} autoComplete="street-address" />
            </Field>
            <Field label="توضیحات (اختیاری)">
              <input className={inputCls} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
            </Field>
            <p className="text-xs text-stone-500 leading-6 bg-cream rounded-lg p-3.5">{settings.shippingNote}</p>
            {error && <p className="text-sm text-rose-600 font-bold">{error}</p>}
          </div>
          <div className="p-5 border-t border-stone-100 space-y-3 shrink-0">
            <div className="flex justify-between items-center">
              <span className="text-sm text-stone-500">مبلغ سفارش</span>
              <span className="text-lg font-extrabold">{toman(total)}</span>
            </div>
            <button type="submit" className="w-full py-3.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm">
              ثبت سفارش
            </button>
            <a href={`tel:${toEnDigits(settings.phone)}`} className="flex items-center justify-center gap-1.5 text-xs text-stone-500 hover:text-brand-700">
              <Phone className="w-3.5 h-3.5" /> یا سفارش تلفنی: <span dir="ltr">{settings.phone}</span>
            </a>
          </div>
        </form>
      )}
    </Drawer>
  );
}
