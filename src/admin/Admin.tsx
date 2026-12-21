import { useMemo, useState, type ReactNode } from 'react';
import {
  LayoutDashboard, Package, Tags, ShoppingCart, Users, Settings as Cog, LogOut, Store, Plus,
  TrendingUp, Clock3, AlertTriangle, Boxes, ArrowLeft, LockKeyhole,
} from 'lucide-react';
import { fa, faDate, toman } from '../lib';
import { STATUS, useStore, type Order } from '../store';
import { ProductImage } from '../ui';
import { ProductsPage, CategoriesPage } from './Catalog';
import { OrdersPage, OrderModal } from './Orders';
import { SettingsPage } from './SettingsPage';

export type Section = 'dashboard' | 'orders' | 'products' | 'categories' | 'customers' | 'settings';

const NAV: { id: Section; label: string; icon: typeof Package }[] = [
  { id: 'dashboard', label: 'داشبورد', icon: LayoutDashboard },
  { id: 'orders', label: 'سفارش‌ها', icon: ShoppingCart },
  { id: 'products', label: 'محصولات', icon: Package },
  { id: 'categories', label: 'دسته‌بندی‌ها', icon: Tags },
  { id: 'customers', label: 'مشتریان', icon: Users },
  { id: 'settings', label: 'تنظیمات', icon: Cog },
];

export function Admin() {
  const { settings, orders, saveError } = useStore();
  const [authed, setAuthed] = useState(() => sessionStorage.getItem('dm_admin') === '1');
  const [section, setSection] = useState<Section>('dashboard');
  const newCount = orders.filter((o) => o.status === 'new').length;

  if (!authed) {
    return (
      <div className="min-h-screen grid place-items-center bg-ink-950 p-4">
        <div className="w-full max-w-sm bg-white rounded-[2rem] p-8 space-y-6 text-center">
          <span className="mx-auto w-14 h-14 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center">
            <LockKeyhole className="w-7 h-7" />
          </span>
          <div>
            <h1 className="text-xl font-black text-ink-900">پنل مدیریت {settings.brand}</h1>
            <p className="text-sm text-slate-500 mt-2 leading-7">
              نسخه نمایشی است. ورود با نام کاربری و رمز عبور بعد از اتصال به دیتابیس فعال می‌شود.
            </p>
          </div>
          <button
            type="button"
            onClick={() => { sessionStorage.setItem('dm_admin', '1'); setAuthed(true); }}
            className="w-full py-3.5 rounded-full bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm"
          >
            ورود به پنل
          </button>
          <a href="#" className="block text-sm text-slate-500 hover:text-brand-700">بازگشت به فروشگاه</a>
        </div>
      </div>
    );
  }

  const current = NAV.find((n) => n.id === section)!;

  return (
    <div className="min-h-screen bg-[#f3f4f1] lg:flex">
      {/* سایدبار */}
      <aside className="lg:w-64 lg:shrink-0 bg-ink-950 text-white/70 lg:min-h-screen lg:sticky lg:top-0 lg:h-screen flex lg:flex-col">
        <div className="hidden lg:flex items-center gap-3 px-6 h-20 border-b border-white/10">
          <span className="w-10 h-10 rounded-2xl bg-brand-500 text-white flex items-center justify-center">
            <Plus className="w-5 h-5" strokeWidth={3} />
          </span>
          <span className="leading-tight">
            <span className="block font-black text-white">{settings.brand}</span>
            <span className="block text-[11px] text-white/50">پنل مدیریت</span>
          </span>
        </div>
        <nav className="flex lg:flex-col gap-1 p-2 lg:p-4 overflow-x-auto no-scrollbar flex-1">
          {NAV.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" onClick={() => setSection(id)}
              className={`flex items-center gap-3 px-4 py-2.5 lg:py-3 rounded-xl text-sm whitespace-nowrap transition-colors ${
                section === id ? 'bg-white/10 text-white font-bold' : 'hover:bg-white/5 hover:text-white'
              }`}>
              <Icon className={`w-5 h-5 ${section === id ? 'text-brand-300' : ''}`} />
              {label}
              {id === 'orders' && newCount > 0 && (
                <span className="mr-auto min-w-5 h-5 px-1.5 rounded-full bg-brand-400 text-ink-950 text-[11px] font-black flex items-center justify-center">
                  {fa(newCount)}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="hidden lg:block p-4 border-t border-white/10 space-y-1">
          <a href="#" className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm hover:bg-white/5 hover:text-white">
            <Store className="w-5 h-5" /> مشاهده فروشگاه
          </a>
          <button type="button" onClick={() => { sessionStorage.removeItem('dm_admin'); setAuthed(false); }}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm hover:bg-white/5 hover:text-white">
            <LogOut className="w-5 h-5" /> خروج
          </button>
        </div>
      </aside>

      {/* محتوا */}
      <div className="flex-1 min-w-0">
        <header className="h-16 lg:h-20 px-4 lg:px-8 flex items-center justify-between gap-4 bg-white/70 backdrop-blur border-b border-slate-200/70 sticky top-0 z-30">
          <h1 className="text-lg lg:text-xl font-black text-ink-900">{current.label}</h1>
          <div className="flex items-center gap-2">
            <a href="#" className="lg:hidden p-2.5 rounded-xl bg-white ring-1 ring-slate-200" aria-label="مشاهده فروشگاه"><Store className="w-5 h-5" /></a>
            <span className="hidden sm:flex items-center gap-2 text-sm text-slate-600">
              <span className="w-9 h-9 rounded-full bg-brand-100 text-brand-800 font-black flex items-center justify-center">د</span>
              {settings.technicalManager}
            </span>
          </div>
        </header>
        {saveError && (
          <div className="mx-4 lg:mx-8 mt-4 rounded-2xl bg-rose-50 text-rose-700 text-sm p-4">
            حافظه مرورگر پر شده و آخرین تغییرات ذخیره نشد. عکس‌های کم‌حجم‌تری انتخاب کنید.
          </div>
        )}
        <main className="p-4 lg:p-8">
          {section === 'dashboard' && <Dashboard go={setSection} />}
          {section === 'orders' && <OrdersPage />}
          {section === 'products' && <ProductsPage />}
          {section === 'categories' && <CategoriesPage />}
          {section === 'customers' && <CustomersPage />}
          {section === 'settings' && <SettingsPage />}
        </main>
      </div>
    </div>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`bg-white rounded-3xl ring-1 ring-slate-200/70 ${className}`}>{children}</div>;
}

export function StatusBadge({ status }: { status: Order['status'] }) {
  const s = STATUS[status];
  return <span className={`inline-block text-xs font-bold px-2.5 py-1 rounded-full ring-1 ${s.cls}`}>{s.label}</span>;
}

/* ================= داشبورد ================= */

function Dashboard({ go }: { go: (s: Section) => void }) {
  const { orders, products, set } = useStore();
  const [open, setOpen] = useState<Order | null>(null);
  const valid = orders.filter((o) => o.status !== 'canceled');

  const days = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const key = d.toDateString();
      const total = valid.filter((o) => new Date(o.createdAt).toDateString() === key).reduce((s, o) => s + o.total, 0);
      return { label: d.toLocaleDateString('fa-IR', { weekday: 'short' }), total, today: i === 6 };
    });
  }, [valid]);
  const max = Math.max(1, ...days.map((d) => d.total));
  const weekTotal = days.reduce((s, d) => s + d.total, 0);

  const lowStock = products.filter((p) => p.stock <= 5).sort((a, b) => a.stock - b.stock);
  const sold = new Map<string, number>();
  valid.forEach((o) => o.items.forEach((i) => sold.set(i.productId, (sold.get(i.productId) || 0) + i.qty)));
  const top = [...sold.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4)
    .map(([id, n]) => ({ p: products.find((x) => x.id === id), n })).filter((x) => x.p);

  const kpis = [
    { label: 'فروش ۷ روز اخیر', value: toman(weekTotal), icon: TrendingUp, tone: 'bg-brand-50 text-brand-700' },
    { label: 'سفارش‌های جدید', value: fa(orders.filter((o) => o.status === 'new').length), icon: Clock3, tone: 'bg-sky-50 text-sky-700', go: 'orders' as Section },
    { label: 'محصولات فعال', value: fa(products.filter((p) => p.active).length), icon: Boxes, tone: 'bg-violet-50 text-violet-700', go: 'products' as Section },
    { label: 'کم‌موجود یا ناموجود', value: fa(lowStock.length), icon: AlertTriangle, tone: 'bg-amber-50 text-amber-700', go: 'products' as Section },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <button key={k.label} type="button" onClick={() => k.go && go(k.go)} disabled={!k.go}
            className="text-right bg-white rounded-3xl ring-1 ring-slate-200/70 p-5 enabled:hover:ring-brand-300 transition">
            <span className={`w-11 h-11 rounded-2xl ${k.tone} flex items-center justify-center`}><k.icon className="w-5 h-5" /></span>
            <span className="block text-xs text-slate-500 mt-4">{k.label}</span>
            <span className="block text-lg sm:text-xl font-black text-ink-900 mt-1">{k.value}</span>
          </button>
        ))}
      </div>

      <div className="grid xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2 p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-ink-900">فروش هفته</h2>
            <span className="text-xs text-slate-500">بدون سفارش‌های لغوشده</span>
          </div>
          <div className="mt-6 h-56 flex items-end gap-3 sm:gap-5">
            {days.map((d, i) => (
              <div key={i} className="flex-1 h-full flex flex-col justify-end items-center gap-2 group">
                <span className="text-[10px] text-slate-500 opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                  {d.total ? `${(d.total / 1_000_000).toLocaleString('fa-IR', { maximumFractionDigits: 1 })}م` : ''}
                </span>
                <div className={`w-full max-w-12 rounded-xl transition-all ${d.today ? 'bg-brand-500' : 'bg-brand-100 group-hover:bg-brand-200'}`}
                  style={{ height: `${Math.max(4, (d.total / max) * 100)}%` }} />
                <span className={`text-xs ${d.today ? 'font-bold text-ink-900' : 'text-slate-500'}`}>{d.label}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="font-extrabold text-ink-900">پرفروش‌ترین‌ها</h2>
          <ul className="mt-4 space-y-3">
            {top.map(({ p, n }) => (
              <li key={p!.id} className="flex items-center gap-3">
                <ProductImage product={p!} className="w-12 h-12 rounded-xl shrink-0" iconSize="w-5 h-5" />
                <span className="flex-1 min-w-0 text-sm font-bold text-ink-900 truncate">{p!.name}</span>
                <span className="text-xs text-slate-500 whitespace-nowrap">{fa(n)} فروش</span>
              </li>
            ))}
            {top.length === 0 && <li className="text-sm text-slate-500">هنوز فروشی ثبت نشده.</li>}
          </ul>
        </Card>
      </div>

      <div className="grid xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2 overflow-hidden">
          <div className="flex items-center justify-between p-6 pb-3">
            <h2 className="font-extrabold text-ink-900">آخرین سفارش‌ها</h2>
            <button type="button" onClick={() => go('orders')} className="text-sm text-brand-700 font-bold inline-flex items-center gap-1">
              همه <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <tbody>
                {orders.slice(0, 6).map((o) => (
                  <tr key={o.id} onClick={() => setOpen(o)} className="border-t border-slate-100 hover:bg-slate-50 cursor-pointer">
                    <td className="px-6 py-3.5 font-bold text-ink-900">#{fa(o.number)}</td>
                    <td className="px-3 py-3.5 whitespace-nowrap">{o.customer.name}</td>
                    <td className="px-3 py-3.5 text-slate-500 whitespace-nowrap">{faDate(o.createdAt)}</td>
                    <td className="px-3 py-3.5 font-bold whitespace-nowrap">{toman(o.total)}</td>
                    <td className="px-6 py-3.5"><StatusBadge status={o.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="font-extrabold text-ink-900">هشدار موجودی</h2>
          <ul className="mt-4 space-y-3">
            {lowStock.map((p) => (
              <li key={p.id} className="flex items-center gap-3">
                <span className={`w-2 h-2 rounded-full shrink-0 ${p.stock === 0 ? 'bg-rose-500' : 'bg-amber-400'}`} />
                <span className="flex-1 min-w-0 text-sm text-ink-900 truncate">{p.name}</span>
                <span className={`text-xs font-bold ${p.stock === 0 ? 'text-rose-600' : 'text-amber-700'}`}>
                  {p.stock === 0 ? 'ناموجود' : `${fa(p.stock)} عدد`}
                </span>
                <button type="button" title="افزودن ۱۰ عدد به موجودی"
                  onClick={() => set((s) => ({ ...s, products: s.products.map((x) => (x.id === p.id ? { ...x, stock: x.stock + 10 } : x)) }))}
                  className="text-xs font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 px-2.5 py-1 rounded-full">
                  +۱۰
                </button>
              </li>
            ))}
            {lowStock.length === 0 && <li className="text-sm text-slate-500">موجودی همه محصولات کافی است.</li>}
          </ul>
        </Card>
      </div>

      <OrderModal order={open} onClose={() => setOpen(null)} />
    </div>
  );
}

/* ================= مشتریان ================= */

function CustomersPage() {
  const { orders } = useStore();
  const [q, setQ] = useState('');
  const customers = useMemo(() => {
    const map = new Map<string, { name: string; phone: string; address: string; count: number; total: number; last: string }>();
    orders.forEach((o) => {
      const c = map.get(o.customer.phone) ?? { ...o.customer, count: 0, total: 0, last: o.createdAt };
      c.count += 1;
      if (o.status !== 'canceled') c.total += o.total;
      if (o.createdAt > c.last) c.last = o.createdAt;
      map.set(o.customer.phone, c);
    });
    return [...map.values()].sort((a, b) => b.total - a.total);
  }, [orders]);
  const list = customers.filter((c) => !q || c.name.includes(q) || c.phone.includes(q));

  return (
    <Card className="overflow-hidden">
      <div className="p-5 flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-slate-500">{fa(customers.length)} مشتری</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجوی نام یا موبایل..."
          className="w-full sm:w-72 rounded-full bg-slate-100 px-4 py-2.5 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-brand-300" />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-xs text-slate-500 bg-slate-50">
            <tr>
              <th className="text-right font-medium px-5 py-3">مشتری</th>
              <th className="text-right font-medium px-3 py-3">موبایل</th>
              <th className="text-right font-medium px-3 py-3">تعداد سفارش</th>
              <th className="text-right font-medium px-3 py-3">مجموع خرید</th>
              <th className="text-right font-medium px-5 py-3">آخرین سفارش</th>
            </tr>
          </thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.phone} className="border-t border-slate-100">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-full bg-brand-50 text-brand-700 font-black flex items-center justify-center shrink-0">{c.name[0]}</span>
                    <span className="font-bold text-ink-900 whitespace-nowrap">{c.name}</span>
                  </div>
                </td>
                <td className="px-3 py-3.5" dir="ltr"><span className="block text-right">{fa(c.phone)}</span></td>
                <td className="px-3 py-3.5">{fa(c.count)}</td>
                <td className="px-3 py-3.5 font-bold whitespace-nowrap">{toman(c.total)}</td>
                <td className="px-5 py-3.5 text-slate-500 whitespace-nowrap">{faDate(c.last)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <p className="text-center text-sm text-slate-500 py-12">مشتری‌ای پیدا نشد.</p>}
      </div>
    </Card>
  );
}
