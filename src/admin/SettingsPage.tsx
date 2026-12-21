import { useRef, useState } from 'react';
import { Download, Upload, RotateCcw, Check } from 'lucide-react';
import { DEFAULT_SETTINGS, seedState, useStore, type Settings, type State } from '../store';
import { Field, Modal, inputCls } from '../ui';
import { Card } from './Admin';

const FIELDS: { key: keyof Settings; label: string; wide?: boolean; area?: boolean; ltr?: boolean; hint?: string }[] = [
  { key: 'brand', label: 'نام فروشگاه' },
  { key: 'pharmacyName', label: 'نام داروخانه' },
  { key: 'tagline', label: 'شعار', wide: true },
  { key: 'technicalManager', label: 'مسئول فنی' },
  { key: 'medicalCouncilNo', label: 'شماره نظام پزشکی' },
  { key: 'phone', label: 'تلفن' },
  { key: 'hours', label: 'ساعات کاری' },
  { key: 'address', label: 'آدرس', wide: true },
  { key: 'mapUrl', label: 'لینک نقشه', wide: true, ltr: true, hint: 'لینک پین داروخانه در گوگل‌مپ یا نشان' },
  { key: 'announcement', label: 'متن نوار اعلان بالای سایت', wide: true, hint: 'خالی بگذارید تا نوار نمایش داده نشود' },
  { key: 'shippingNote', label: 'پیام بعد از ثبت سفارش', wide: true, area: true },
];

export function SettingsPage() {
  const store = useStore();
  const [f, setF] = useState<Settings>(store.settings);
  const [saved, setSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [msg, setMsg] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    store.set((s) => ({ ...s, settings: f }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const exportBackup = () => {
    const { settings, categories, products, orders } = store;
    const blob = new Blob([JSON.stringify({ settings, categories, products, orders }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `daroomarket-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importBackup = async (file?: File) => {
    if (!file) return;
    try {
      const data = JSON.parse(await file.text()) as Partial<State>;
      if (!Array.isArray(data.products) || !Array.isArray(data.categories)) throw new Error();
      const next: State = {
        settings: { ...DEFAULT_SETTINGS, ...data.settings },
        categories: data.categories,
        products: data.products,
        orders: Array.isArray(data.orders) ? data.orders : [],
      };
      store.set(() => next);
      setF(next.settings);
      setMsg('اطلاعات از فایل پشتیبان بازیابی شد.');
    } catch {
      setMsg('این فایل پشتیبان معتبر نیست.');
    }
  };

  return (
    <div className="grid xl:grid-cols-3 gap-6 items-start">
      <Card className="xl:col-span-2 p-6">
        <h2 className="font-extrabold text-ink-900 mb-5">اطلاعات داروخانه</h2>
        <form onSubmit={save} className="grid sm:grid-cols-2 gap-4">
          {FIELDS.map(({ key, label, wide, area, ltr, hint }) => (
            <div key={key} className={wide ? 'sm:col-span-2' : ''}>
              <Field label={label} hint={hint}>
                {area ? (
                  <textarea className={`${inputCls} min-h-20`} value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })} />
                ) : (
                  <input className={inputCls} dir={ltr ? 'ltr' : undefined} value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })} />
                )}
              </Field>
            </div>
          ))}
          <div className="sm:col-span-2 flex justify-end">
            <button type="submit" className="px-6 py-2.5 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold inline-flex items-center gap-2">
              {saved && <Check className="w-4 h-4" />} {saved ? 'ذخیره شد' : 'ذخیره تغییرات'}
            </button>
          </div>
        </form>
      </Card>

      <div className="space-y-6">
        <Card className="p-6 space-y-4">
          <h2 className="font-extrabold text-ink-900">پشتیبان‌گیری</h2>
          <p className="text-sm text-slate-500 leading-7">
            تا وقتی دیتابیس وصل نشده، اطلاعات فقط در همین مرورگر ذخیره می‌شود. از آن فایل پشتیبان بگیرید.
          </p>
          <button type="button" onClick={exportBackup} className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-slate-100 hover:bg-slate-200 py-2.5 text-sm font-bold">
            <Download className="w-4 h-4" /> دانلود فایل پشتیبان
          </button>
          <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={(e) => importBackup(e.target.files?.[0])} />
          <button type="button" onClick={() => fileRef.current?.click()} className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-slate-100 hover:bg-slate-200 py-2.5 text-sm font-bold">
            <Upload className="w-4 h-4" /> بازیابی از فایل
          </button>
          {msg && <p className="text-sm text-brand-700 font-bold">{msg}</p>}
        </Card>

        <Card className="p-6 space-y-3">
          <h2 className="font-extrabold text-ink-900">داده‌های نمونه</h2>
          <p className="text-sm text-slate-500 leading-7">همه محصولات، سفارش‌ها و تنظیمات به حالت اولیه برمی‌گردد.</p>
          <button type="button" onClick={() => setConfirmReset(true)} className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-rose-50 text-rose-700 hover:bg-rose-100 py-2.5 text-sm font-bold">
            <RotateCcw className="w-4 h-4" /> بازنشانی
          </button>
        </Card>
      </div>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="بازنشانی اطلاعات">
        <div className="p-6 space-y-5">
          <p className="text-sm text-slate-600 leading-7">همه تغییرات شما پاک می‌شود و داده‌های نمونه برمی‌گردد. این کار قابل برگشت نیست.</p>
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setConfirmReset(false)} className="px-5 py-2.5 rounded-full bg-slate-100 text-sm font-bold">انصراف</button>
            <button type="button" onClick={() => { const s = seedState(); store.set(() => s); setF(s.settings); setConfirmReset(false); }}
              className="px-5 py-2.5 rounded-full bg-rose-600 text-white text-sm font-bold">بازنشانی</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
