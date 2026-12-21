import { useRef, useState } from 'react';
import { Plus, Pencil, Trash2, Copy, Search, ImagePlus, X } from 'lucide-react';
import { fa, fileToDataUrl, toEnDigits, toman, uid } from '../lib';
import { finalPrice, useStore, type Category, type Product } from '../store';
import { Field, Modal, ProductImage, inputCls } from '../ui';
import { Card } from './Admin';

/* ================= محصولات ================= */

export function ProductsPage() {
  const { products, categories, set } = useStore();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [stock, setStock] = useState<'all' | 'low' | 'out' | 'hidden'>('all');
  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);
  const [confirmDel, setConfirmDel] = useState<Product | null>(null);

  const list = products.filter((p) =>
    (cat === 'all' || p.categoryId === cat) &&
    (!q || p.name.includes(q) || p.brand.includes(q)) &&
    (stock === 'all' || (stock === 'low' && p.stock > 0 && p.stock <= 5) || (stock === 'out' && p.stock === 0) || (stock === 'hidden' && !p.active))
  );

  const update = (id: string, patch: Partial<Product>) =>
    set((s) => ({ ...s, products: s.products.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));

  const save = (p: Product) =>
    set((s) => ({
      ...s,
      products: s.products.some((x) => x.id === p.id) ? s.products.map((x) => (x.id === p.id ? p : x)) : [p, ...s.products],
    }));

  const catName = (id: string) => categories.find((c) => c.id === id)?.title ?? '—';

  return (
    <div className="space-y-4">
      <Card className="p-4 flex flex-wrap items-center gap-3">
        <label className="relative flex-1 min-w-56">
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجوی نام یا برند..."
            className="w-full rounded-full bg-slate-100 pr-10 pl-4 py-2.5 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-brand-300" />
        </label>
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="rounded-full bg-slate-100 px-4 py-2.5 text-sm outline-none">
          <option value="all">همه دسته‌ها</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
        <select value={stock} onChange={(e) => setStock(e.target.value as typeof stock)} className="rounded-full bg-slate-100 px-4 py-2.5 text-sm outline-none">
          <option value="all">همه وضعیت‌ها</option>
          <option value="low">کم‌موجود</option>
          <option value="out">ناموجود</option>
          <option value="hidden">مخفی</option>
        </select>
        <button type="button" onClick={() => setCreating(true)}
          className="mr-auto inline-flex items-center gap-2 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold px-5 py-2.5">
          <Plus className="w-4 h-4" /> افزودن محصول
        </button>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs text-slate-500 bg-slate-50">
              <tr>
                <th className="text-right font-medium px-5 py-3">محصول</th>
                <th className="text-right font-medium px-3 py-3">دسته</th>
                <th className="text-right font-medium px-3 py-3">قیمت</th>
                <th className="text-right font-medium px-3 py-3">موجودی</th>
                <th className="text-right font-medium px-3 py-3">نمایش</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id} className={`border-t border-slate-100 ${p.active ? '' : 'opacity-55'}`}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3 min-w-64">
                      <ProductImage product={p} className="w-12 h-12 rounded-xl shrink-0" iconSize="w-5 h-5" />
                      <div className="min-w-0">
                        <div className="font-bold text-ink-900 truncate max-w-72">{p.name}</div>
                        <div className="text-xs text-slate-500">{p.brand}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-slate-600">{catName(p.categoryId)}{p.sub && <div className="text-xs text-slate-400">{p.sub}</div>}</td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <div className="font-bold">{toman(finalPrice(p))}</div>
                    {p.discountPrice && <div className="text-xs text-slate-400 line-through">{p.price.toLocaleString('fa-IR')}</div>}
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-1">
                      <button type="button" aria-label="کم کردن موجودی" onClick={() => update(p.id, { stock: Math.max(0, p.stock - 1) })}
                        className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 text-xs">−</button>
                      <span className={`w-10 text-center font-bold ${p.stock === 0 ? 'text-rose-600' : p.stock <= 5 ? 'text-amber-600' : ''}`}>{fa(p.stock)}</span>
                      <button type="button" aria-label="افزایش موجودی" onClick={() => update(p.id, { stock: p.stock + 1 })}
                        className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 text-xs">+</button>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <button type="button" onClick={() => update(p.id, { active: !p.active })}
                      className={`relative w-11 h-6 rounded-full transition-colors ${p.active ? 'bg-brand-500' : 'bg-slate-300'}`}
                      aria-label={p.active ? 'مخفی کردن' : 'نمایش'}>
                      <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${p.active ? 'right-1' : 'right-6'}`} />
                    </button>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-1 justify-end text-slate-500">
                      <button type="button" title="ویرایش" onClick={() => setEditing(p)} className="p-2 rounded-lg hover:bg-slate-100 hover:text-ink-900"><Pencil className="w-4 h-4" /></button>
                      <button type="button" title="کپی" onClick={() => save({ ...p, id: uid(), name: `${p.name} (کپی)`, active: false, createdAt: new Date().toISOString() })}
                        className="p-2 rounded-lg hover:bg-slate-100 hover:text-ink-900"><Copy className="w-4 h-4" /></button>
                      <button type="button" title="حذف" onClick={() => setConfirmDel(p)} className="p-2 rounded-lg hover:bg-rose-50 hover:text-rose-600"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && <p className="text-center text-sm text-slate-500 py-12">محصولی پیدا نشد.</p>}
        </div>
      </Card>

      <ProductForm
        key={editing?.id ?? (creating ? 'new' : 'none')}
        open={creating || !!editing}
        initial={editing}
        onClose={() => { setEditing(null); setCreating(false); }}
        onSave={(p) => { save(p); setEditing(null); setCreating(false); }}
      />

      <Modal open={!!confirmDel} onClose={() => setConfirmDel(null)} title="حذف محصول">
        <div className="p-6 space-y-5">
          <p className="text-sm text-slate-600 leading-7">«{confirmDel?.name}» برای همیشه حذف شود؟ اگر فقط می‌خواهید در فروشگاه دیده نشود، آن را مخفی کنید.</p>
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setConfirmDel(null)} className="px-5 py-2.5 rounded-full bg-slate-100 text-sm font-bold">انصراف</button>
            <button type="button" onClick={() => { set((s) => ({ ...s, products: s.products.filter((p) => p.id !== confirmDel!.id) })); setConfirmDel(null); }}
              className="px-5 py-2.5 rounded-full bg-rose-600 text-white text-sm font-bold">حذف</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function ProductForm({
  open, initial, onClose, onSave,
}: { open: boolean; initial: Product | null; onClose: () => void; onSave: (p: Product) => void }) {
  const { categories } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [f, setF] = useState(() => ({
    name: initial?.name ?? '',
    brand: initial?.brand ?? '',
    categoryId: initial?.categoryId ?? categories[0]?.id ?? '',
    sub: initial?.sub ?? '',
    price: initial ? String(initial.price) : '',
    discountPrice: initial?.discountPrice ? String(initial.discountPrice) : '',
    stock: initial ? String(initial.stock) : '10',
    description: initial?.description ?? '',
    image: initial?.image ?? '',
    badge: initial?.badge ?? '',
    active: initial?.active ?? true,
  }));
  const [err, setErr] = useState('');
  const num = (s: string) => Number(toEnDigits(s).replace(/[^\d]/g, '')) || 0;

  const pickImage = async (file?: File) => {
    if (!file) return;
    try { const url = await fileToDataUrl(file); setF((x) => ({ ...x, image: url })); }
    catch { setErr('این فایل تصویر قابل خواندن نیست.'); }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const price = num(f.price);
    const discount = num(f.discountPrice);
    if (f.name.trim().length < 3) return setErr('نام محصول را وارد کنید.');
    if (!f.categoryId) return setErr('یک دسته‌بندی انتخاب کنید.');
    if (!price) return setErr('قیمت را وارد کنید.');
    if (discount && discount >= price) return setErr('قیمت با تخفیف باید از قیمت اصلی کمتر باشد.');
    onSave({
      id: initial?.id ?? uid(),
      createdAt: initial?.createdAt ?? new Date().toISOString(),
      name: f.name.trim(),
      brand: f.brand.trim(),
      categoryId: f.categoryId,
      sub: f.sub || undefined,
      price,
      discountPrice: discount || undefined,
      stock: num(f.stock),
      description: f.description.trim(),
      image: f.image || undefined,
      badge: (f.badge || undefined) as Product['badge'],
      active: f.active,
    });
  };

  const preview = { name: f.name, image: f.image || undefined };

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'ویرایش محصول' : 'افزودن محصول'} wide>
      <form onSubmit={submit} className="p-6 grid sm:grid-cols-3 gap-6">
        <div className="space-y-3">
          <div className="relative">
            <ProductImage product={preview} className="w-full aspect-square rounded-2xl" />
            {f.image && (
              <button type="button" onClick={() => setF({ ...f, image: '' })} aria-label="حذف عکس"
                className="absolute top-2 left-2 w-8 h-8 rounded-full bg-white/90 shadow flex items-center justify-center"><X className="w-4 h-4" /></button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => pickImage(e.target.files?.[0])} />
          <button type="button" onClick={() => fileRef.current?.click()}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 hover:border-brand-400 py-3 text-sm text-slate-600">
            <ImagePlus className="w-4 h-4" /> {f.image ? 'تغییر عکس' : 'آپلود عکس'}
          </button>
          <p className="text-xs text-slate-500 leading-5">عکس خودکار کوچک و فشرده می‌شود. بدون عکس، آیکون دسته نمایش داده می‌شود.</p>
        </div>

        <div className="sm:col-span-2 grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2"><Field label="نام محصول"><input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field></div>
          <div className="sm:col-span-2"><Field label="برند"><input className={inputCls} value={f.brand} onChange={(e) => setF({ ...f, brand: e.target.value })} /></Field></div>
          <Field label="دسته‌بندی">
            <select className={inputCls} value={f.categoryId} onChange={(e) => setF({ ...f, categoryId: e.target.value, sub: '' })}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </Field>
          <Field label="زیردسته">
            <select className={inputCls} value={f.sub} onChange={(e) => setF({ ...f, sub: e.target.value })}>
              <option value="">بدون زیردسته</option>
              {categories.find((c) => c.id === f.categoryId)?.subs.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="قیمت (تومان)"><input className={inputCls} inputMode="numeric" dir="ltr" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} /></Field>
          <Field label="قیمت با تخفیف" hint="خالی یعنی بدون تخفیف"><input className={inputCls} inputMode="numeric" dir="ltr" value={f.discountPrice} onChange={(e) => setF({ ...f, discountPrice: e.target.value })} /></Field>
          <Field label="موجودی"><input className={inputCls} inputMode="numeric" dir="ltr" value={f.stock} onChange={(e) => setF({ ...f, stock: e.target.value })} /></Field>
          <Field label="برچسب">
            <select className={inputCls} value={f.badge} onChange={(e) => setF({ ...f, badge: e.target.value as typeof f.badge })}>
              <option value="">بدون برچسب</option>
              <option value="bestseller">پرفروش</option>
              <option value="new">جدید</option>
            </select>
          </Field>
          <div className="sm:col-span-2">
            <Field label="توضیحات"><textarea className={`${inputCls} min-h-24`} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
          </div>
          <label className="sm:col-span-2 flex items-center gap-2.5 text-sm">
            <input type="checkbox" className="w-4 h-4 accent-brand-600" checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} />
            در فروشگاه نمایش داده شود
          </label>
          {err && <p className="sm:col-span-2 text-sm font-bold text-rose-600">{err}</p>}
          <div className="sm:col-span-2 flex gap-2 justify-end pt-2">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-full bg-slate-100 text-sm font-bold">انصراف</button>
            <button type="submit" className="px-6 py-2.5 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold">ذخیره</button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

/* ================= دسته‌بندی‌ها ================= */

export function CategoriesPage() {
  const { categories, products, set } = useStore();
  const [editing, setEditing] = useState<Category | null>(null);
  const [msg, setMsg] = useState('');

  const save = (c: Category) =>
    set((s) => ({
      ...s,
      categories: s.categories.some((x) => x.id === c.id) ? s.categories.map((x) => (x.id === c.id ? c : x)) : [...s.categories, c],
    }));

  const remove = (c: Category) => {
    const n = products.filter((p) => p.categoryId === c.id).length;
    if (n) return setMsg(`«${c.title}» ${fa(n)} محصول دارد. اول محصولاتش را به دسته دیگری منتقل کنید.`);
    set((s) => ({ ...s, categories: s.categories.filter((x) => x.id !== c.id) }));
    setMsg('');
  };

  const move = (i: number, d: number) =>
    set((s) => {
      const arr = [...s.categories];
      const j = i + d;
      if (j < 0 || j >= arr.length) return s;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      return { ...s, categories: arr };
    });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-500">ترتیب دسته‌ها همان ترتیب نمایش در منو و صفحه اصلی است.</p>
        <button type="button" onClick={() => setEditing({ id: '', title: '', subs: [] })}
          className="inline-flex items-center gap-2 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold px-5 py-2.5 shrink-0">
          <Plus className="w-4 h-4" /> دسته جدید
        </button>
      </div>
      {msg && <div className="rounded-2xl bg-amber-50 text-amber-800 text-sm p-4">{msg}</div>}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {categories.map((c, i) => {
          const n = products.filter((p) => p.categoryId === c.id).length;
          return (
            <Card key={c.id} className="p-4 flex gap-4">
              <ProductImage product={{ name: c.title, image: c.image }} className="w-16 h-16 rounded-2xl shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-start gap-1">
                  <div className="flex-1 min-w-0">
                    <div className="font-extrabold text-ink-900">{c.title}</div>
                    <div className="text-xs text-slate-500">{fa(n)} محصول · {fa(c.subs.length)} زیردسته</div>
                  </div>
                  <div className="flex text-slate-400">
                    <button type="button" aria-label="جابه‌جایی به بالا" onClick={() => move(i, -1)} className="p-1.5 hover:text-ink-900 text-xs">▲</button>
                    <button type="button" aria-label="جابه‌جایی به پایین" onClick={() => move(i, 1)} className="p-1.5 hover:text-ink-900 text-xs">▼</button>
                    <button type="button" title="ویرایش" onClick={() => setEditing(c)} className="p-1.5 rounded-lg hover:bg-slate-100 hover:text-ink-900"><Pencil className="w-4 h-4" /></button>
                    <button type="button" title="حذف" onClick={() => remove(c)} className="p-1.5 rounded-lg hover:bg-rose-50 hover:text-rose-600"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {c.subs.map((s) => <span key={s} className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">{s}</span>)}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
      <CategoryForm key={editing?.id ?? 'none'} cat={editing} onClose={() => setEditing(null)} onSave={(c) => {
        // اگر زیردسته‌ای حذف یا تغییر نام داده شد، محصولات آن بدون زیردسته می‌مانند
        set((s) => ({ ...s, products: s.products.map((p) => (p.categoryId === c.id && p.sub && !c.subs.includes(p.sub) ? { ...p, sub: undefined } : p)) }));
        save(c); setEditing(null);
      }} />
    </div>
  );
}

function CategoryForm({ cat, onClose, onSave }: { cat: Category | null; onClose: () => void; onSave: (c: Category) => void }) {
  const [c, setC] = useState<Category>(cat ?? { id: '', title: '', subs: [] });
  const [newSub, setNewSub] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const addSub = () => {
    const v = newSub.trim();
    if (v && !c.subs.includes(v)) setC({ ...c, subs: [...c.subs, v] });
    setNewSub('');
  };
  return (
    <Modal open={!!cat} onClose={onClose} title={cat?.id ? 'ویرایش دسته' : 'دسته جدید'}>
      <form className="p-6 space-y-5" onSubmit={(e) => { e.preventDefault(); if (c.title.trim()) onSave({ ...c, id: c.id || uid(), title: c.title.trim() }); }}>
        <div className="flex items-center gap-4">
          <ProductImage product={{ name: c.title, image: c.image }} className="w-20 h-20 rounded-full shrink-0" />
          <div className="space-y-2">
            <input ref={fileRef} type="file" accept="image/*" className="hidden"
              onChange={async (e) => { const f = e.target.files?.[0]; if (f) setC({ ...c, image: await fileToDataUrl(f, 400) }); }} />
            <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3.5 py-2 text-sm">
              <ImagePlus className="w-4 h-4" /> {c.image ? 'تغییر عکس' : 'آپلود عکس'}
            </button>
            <p className="text-xs text-slate-500">در صفحه اصلی به شکل دایره نمایش داده می‌شود.</p>
          </div>
        </div>
        <Field label="عنوان"><input className={inputCls} value={c.title} onChange={(e) => setC({ ...c, title: e.target.value })} /></Field>
        <Field label="زیردسته‌ها" hint="برای افزودن، نام را بنویسید و Enter بزنید.">
          <div className="flex flex-wrap gap-1.5 mb-2">
            {c.subs.map((s) => (
              <span key={s} className="inline-flex items-center gap-1 text-sm bg-slate-100 rounded-lg pr-2.5 pl-1 py-1">
                {s}
                <button type="button" aria-label={`حذف ${s}`} onClick={() => setC({ ...c, subs: c.subs.filter((x) => x !== s) })} className="p-0.5 text-slate-400 hover:text-rose-600"><X className="w-3.5 h-3.5" /></button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input className={inputCls} value={newSub} onChange={(e) => setNewSub(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSub(); } }} placeholder="مثلاً: ضدآفتاب" />
            <button type="button" onClick={addSub} className="px-4 rounded-lg bg-slate-100 text-sm font-bold shrink-0">افزودن</button>
          </div>
        </Field>
        <div className="flex gap-2 justify-end pt-2">
          <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-full bg-slate-100 text-sm font-bold">انصراف</button>
          <button type="submit" className="px-6 py-2.5 rounded-full bg-brand-600 text-white text-sm font-bold">ذخیره</button>
        </div>
      </form>
    </Modal>
  );
}
