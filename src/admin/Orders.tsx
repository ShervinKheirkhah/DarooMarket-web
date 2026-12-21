import { useEffect, useMemo, useState } from 'react';
import { Search, Phone, MapPin, Printer, StickyNote } from 'lucide-react';
import { fa, faDate, toEnDigits, toman } from '../lib';
import { STATUS, useStore, type Order, type OrderStatus } from '../store';
import { Modal, inputCls } from '../ui';
import { Card, StatusBadge } from './Admin';

const FLOW: OrderStatus[] = ['new', 'confirmed', 'shipped', 'delivered'];

export function OrdersPage() {
  const { orders } = useStore();
  const [tab, setTab] = useState<OrderStatus | 'all'>('all');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<Order | null>(null);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: orders.length };
    orders.forEach((o) => (c[o.status] = (c[o.status] || 0) + 1));
    return c;
  }, [orders]);

  const term = toEnDigits(q.trim());
  const list = orders.filter(
    (o) =>
      (tab === 'all' || o.status === tab) &&
      (!term || o.customer.name.includes(q.trim()) || o.customer.phone.includes(term) || String(o.number).includes(term))
  );

  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {(['all', ...FLOW, 'canceled'] as const).map((s) => (
          <button key={s} type="button" onClick={() => setTab(s)}
            className={`px-4 py-2 rounded-full text-sm whitespace-nowrap inline-flex items-center gap-2 transition-colors ${
              tab === s ? 'bg-ink-900 text-white font-bold' : 'bg-white ring-1 ring-slate-200 text-ink-700 hover:ring-brand-300'
            }`}>
            {s === 'all' ? 'همه' : STATUS[s].label}
            <span className={`text-[11px] px-1.5 rounded-full ${tab === s ? 'bg-white/20' : 'bg-slate-100'}`}>{fa(counts[s] || 0)}</span>
          </button>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="p-4 border-b border-slate-100">
          <label className="relative block sm:w-80">
            <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="شماره سفارش، نام یا موبایل..."
              className="w-full rounded-full bg-slate-100 pr-10 pl-4 py-2.5 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-brand-300" />
          </label>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs text-slate-500 bg-slate-50">
              <tr>
                <th className="text-right font-medium px-5 py-3">سفارش</th>
                <th className="text-right font-medium px-3 py-3">مشتری</th>
                <th className="text-right font-medium px-3 py-3">تاریخ</th>
                <th className="text-right font-medium px-3 py-3">اقلام</th>
                <th className="text-right font-medium px-3 py-3">مبلغ</th>
                <th className="text-right font-medium px-5 py-3">وضعیت</th>
              </tr>
            </thead>
            <tbody>
              {list.map((o) => (
                <tr key={o.id} onClick={() => setOpen(o)} className="border-t border-slate-100 hover:bg-slate-50 cursor-pointer">
                  <td className="px-5 py-3.5 font-black text-ink-900">#{fa(o.number)}</td>
                  <td className="px-3 py-3.5 whitespace-nowrap">
                    <div className="font-bold text-ink-900">{o.customer.name}</div>
                    <div className="text-xs text-slate-500" dir="ltr"><span className="block text-right">{fa(o.customer.phone)}</span></div>
                  </td>
                  <td className="px-3 py-3.5 text-slate-500 whitespace-nowrap">{faDate(o.createdAt, true)}</td>
                  <td className="px-3 py-3.5">{fa(o.items.reduce((s, i) => s + i.qty, 0))} کالا</td>
                  <td className="px-3 py-3.5 font-bold whitespace-nowrap">{toman(o.total)}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && <p className="text-center text-sm text-slate-500 py-12">سفارشی پیدا نشد.</p>}
        </div>
      </Card>

      <OrderModal order={open} onClose={() => setOpen(null)} />
    </div>
  );
}

export function OrderModal({ order, onClose }: { order: Order | null; onClose: () => void }) {
  const { orders, set } = useStore();
  const o = order ? orders.find((x) => x.id === order.id) ?? null : null;
  const [note, setNote] = useState('');
  useEffect(() => setNote(o?.adminNote ?? ''), [o?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!o) return <Modal open={false} onClose={onClose}>{null}</Modal>;

  const setStatus = (status: OrderStatus) =>
    set((s) => {
      const prev = s.orders.find((x) => x.id === o.id)!;
      let products = s.products;
      const delta = (sign: number) =>
        s.products.map((p) => {
          const it = prev.items.find((i) => i.productId === p.id);
          return it ? { ...p, stock: Math.max(0, p.stock + sign * it.qty) } : p;
        });
      // لغو سفارش موجودی را برمی‌گرداند؛ بازگرداندن از لغو دوباره کم می‌کند
      if (status === 'canceled' && prev.status !== 'canceled') products = delta(1);
      if (status !== 'canceled' && prev.status === 'canceled') products = delta(-1);
      return { ...s, products, orders: s.orders.map((x) => (x.id === o.id ? { ...x, status } : x)) };
    });

  const saveNote = () => set((s) => ({ ...s, orders: s.orders.map((x) => (x.id === o.id ? { ...x, adminNote: note.trim() || undefined } : x)) }));
  const step = FLOW.indexOf(o.status);

  return (
    <Modal open onClose={onClose} title={`سفارش #${fa(o.number)}`} wide>
      <div className="p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm text-slate-500">{faDate(o.createdAt, true)}</span>
          <StatusBadge status={o.status} />
        </div>

        {/* مراحل */}
        <div className="grid grid-cols-4 gap-2">
          {FLOW.map((s, i) => (
            <button key={s} type="button" onClick={() => setStatus(s)} disabled={o.status === s}
              className={`rounded-2xl p-3 text-xs font-bold text-center transition ring-1 ${
                o.status !== 'canceled' && i <= step ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white text-slate-500 ring-slate-200 hover:ring-brand-300'
              }`}>
              <span className="block text-[10px] opacity-70 mb-0.5">مرحله {fa(i + 1)}</span>
              {STATUS[s].label}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-cream p-4 space-y-2.5 text-sm">
            <div className="font-extrabold text-ink-900">{o.customer.name}</div>
            <a href={`tel:${o.customer.phone}`} className="flex items-center gap-2 text-ink-700 hover:text-brand-700">
              <Phone className="w-4 h-4 text-brand-600" /><span dir="ltr">{fa(o.customer.phone)}</span>
            </a>
            <div className="flex gap-2 text-ink-700 leading-6"><MapPin className="w-4 h-4 text-brand-600 shrink-0 mt-1" />{o.customer.address}</div>
            {o.note && <div className="flex gap-2 text-ink-700 leading-6"><StickyNote className="w-4 h-4 text-brand-600 shrink-0 mt-1" />{o.note}</div>}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-ink-800">یادداشت داخلی</label>
            <textarea className={`${inputCls} min-h-24`} value={note} onChange={(e) => setNote(e.target.value)} onBlur={saveNote}
              placeholder="فقط برای مدیر دیده می‌شود" />
          </div>
        </div>

        <ul className="divide-y divide-slate-100 rounded-2xl ring-1 ring-slate-200 overflow-hidden">
          {o.items.map((it) => (
            <li key={it.productId} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
              <span className="text-ink-900">{it.name}</span>
              <span className="text-slate-500 whitespace-nowrap">{fa(it.qty)} × {it.price.toLocaleString('fa-IR')}</span>
            </li>
          ))}
          <li className="flex items-center justify-between px-4 py-3 bg-slate-50 font-extrabold">
            <span>جمع کل</span><span>{toman(o.total)}</span>
          </li>
        </ul>

        <div className="flex flex-wrap gap-2 justify-between">
          {o.status === 'canceled' ? (
            <button type="button" onClick={() => setStatus('new')} className="px-5 py-2.5 rounded-full bg-slate-100 text-sm font-bold">بازگرداندن سفارش</button>
          ) : (
            <button type="button" onClick={() => setStatus('canceled')} className="px-5 py-2.5 rounded-full bg-rose-50 text-rose-700 text-sm font-bold">لغو سفارش</button>
          )}
          <button type="button" onClick={() => window.print()} className="no-print px-5 py-2.5 rounded-full bg-ink-900 text-white text-sm font-bold inline-flex items-center gap-2">
            <Printer className="w-4 h-4" /> چاپ
          </button>
        </div>
      </div>
    </Modal>
  );
}
