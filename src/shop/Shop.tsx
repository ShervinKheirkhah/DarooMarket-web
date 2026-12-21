import { useEffect, useMemo, useRef, useState, type ReactNode, type ReactElement } from 'react';
import {
  Search, ShoppingCart, Phone, MapPin, Clock, Menu, ChevronLeft, ChevronRight, ChevronDown,
  LayoutGrid, Plus, Minus, ShieldCheck, Headset, Store, Moon, X,
} from 'lucide-react';
import { fa, toman, toEnDigits } from '../lib';
import { discountPct, finalPrice, useStore, type Product } from '../store';
import { Drawer, Modal, ProductImage } from '../ui';
import { ProductCard } from './ProductCard';
import { CartDrawer, type Line } from './CartDrawer';

type Sort = 'popular' | 'new' | 'cheap' | 'expensive' | 'discount';
type View = { page: 'home' } | { page: 'list'; cat?: string; sub?: string; q?: string; offers?: boolean };

const SORTS: [Sort, string][] = [
  ['popular', 'پرفروش‌ترین'], ['new', 'جدیدترین'], ['cheap', 'ارزان‌ترین'], ['expensive', 'گران‌ترین'], ['discount', 'بیشترین تخفیف'],
];

function loadCart(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem('daroomarket_cart') || '{}'); } catch { return {}; }
}

export function Shop() {
  const { settings: S, categories, products } = useStore();
  const [cart, setCart] = useState<Record<string, number>>(loadCart);
  const [view, setView] = useState<View>({ page: 'home' });
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const tel = `tel:${toEnDigits(S.phone)}`;

  useEffect(() => {
    try { localStorage.setItem('daroomarket_cart', JSON.stringify(cart)); } catch { /* ignore */ }
  }, [cart]);

  const visible = useMemo(() => products.filter((p) => p.active), [products]);

  const changeQty = (id: string, d: number) =>
    setCart((c) => {
      const p = products.find((x) => x.id === id);
      const n = Math.min((c[id] || 0) + d, p?.stock ?? 0);
      const next = { ...c };
      if (n <= 0) delete next[id]; else next[id] = n;
      return next;
    });

  const lines: Line[] = visible.filter((p) => cart[p.id] && p.stock > 0).map((p) => ({ product: p, qty: Math.min(cart[p.id], p.stock) }));
  const cartCount = lines.reduce((s, l) => s + l.qty, 0);

  const go = (v: View) => {
    setView(v);
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  };
  const search = () => go({ page: 'list', q: q.trim() || undefined });

  const card = (p: Product, cls = '') => (
    <ProductCard key={p.id} product={p} qty={cart[p.id] || 0} onOpen={() => setSelected(p)} onChangeQty={(d) => changeQty(p.id, d)} className={cls} />
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* نوار بالا */}
      <div className="hidden sm:block bg-cream text-xs text-stone-600 border-b border-stone-200">
        <div className="max-w-[1240px] mx-auto px-4 h-9 flex items-center justify-between gap-4">
          <span className="truncate">{S.announcement}</span>
          <span className="flex items-center gap-5 shrink-0">
            <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />{S.hours}</span>
            <a href={tel} className="flex items-center gap-1.5 hover:text-brand-700"><Phone className="w-3.5 h-3.5" /><span dir="ltr">{S.phone}</span></a>
          </span>
        </div>
      </div>

      {/* هدر */}
      <header className="sticky top-0 z-40 bg-white border-b border-stone-200">
        <div className="max-w-[1240px] mx-auto px-4">
          <div className="h-16 sm:h-[72px] flex items-center gap-3 sm:gap-6">
            <button type="button" onClick={() => setMenuOpen(true)} aria-label="منو" className="lg:hidden p-2 -mr-2 text-ink-800">
              <Menu className="w-6 h-6" />
            </button>
            <button type="button" onClick={() => go({ page: 'home' })} className="flex items-center gap-2 shrink-0">
              <Logo />
              <span className="text-right leading-tight">
                <span className="block text-xl font-black text-brand-700">{S.brand}</span>
                <span className="hidden sm:block text-[11px] text-stone-500">{S.pharmacyName}</span>
              </span>
            </button>

            <form onSubmit={(e) => { e.preventDefault(); search(); }} className="hidden md:block flex-1 max-w-xl">
              <SearchInput value={q} onChange={setQ} />
            </form>

            <button type="button" onClick={() => setCartOpen(true)} aria-label="سبد خرید"
              className="relative mr-auto md:mr-0 p-2.5 rounded-lg hover:bg-cream text-ink-800">
              <ShoppingCart className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute top-0.5 left-0.5 min-w-5 h-5 px-1 rounded-md bg-rose-600 text-white text-[11px] font-bold flex items-center justify-center ring-2 ring-white">
                  {fa(cartCount)}
                </span>
              )}
            </button>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); search(); }} className="md:hidden pb-3">
            <SearchInput value={q} onChange={setQ} />
          </form>

          {/* منوی دسته‌بندی دسکتاپ */}
          <nav className="hidden lg:flex items-center gap-1 h-11 text-sm text-ink-700 -mx-2">
            <MegaMenu onPick={(cat, sub) => go({ page: 'list', cat, sub })} />
            <span className="w-px h-5 bg-stone-200 mx-2" />
            {categories.slice(0, 6).map((c) => (
              <button key={c.id} type="button" onClick={() => go({ page: 'list', cat: c.id })}
                className={`px-2.5 h-full border-b-2 transition-colors ${view.page === 'list' && view.cat === c.id ? 'border-brand-600 text-brand-700' : 'border-transparent hover:text-brand-700'}`}>
                {c.title}
              </button>
            ))}
            <button type="button" onClick={() => go({ page: 'list', offers: true })} className="mr-auto px-2.5 h-full text-rose-600 font-bold">
              تخفیف‌دارها
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {view.page === 'home' ? (
          <Home go={go} card={card} visible={visible} />
        ) : (
          <Listing view={view} go={go} card={card} visible={visible} />
        )}

        {/* ویژگی‌ها */}
        <section className="border-t border-stone-200 mt-14">
          <div className="max-w-[1240px] mx-auto px-4 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
            {[
              [ShieldCheck, 'ضمانت اصالت کالا', 'تهیه مستقیم از شرکت‌های پخش معتبر'],
              [Headset, 'مشاوره رایگان', 'پاسخ داروساز به سؤال‌های مصرف'],
              [Moon, 'شبانه‌روزی', 'پاسخگویی در تمام ساعات'],
              [Store, 'تحویل حضوری', 'دریافت سفارش از داروخانه'],
            ].map(([Icon, t, d]) => {
              const I = Icon as typeof Moon;
              return (
                <div key={t as string} className="flex items-start gap-3">
                  <I className="w-7 h-7 text-brand-600 shrink-0" strokeWidth={1.5} />
                  <div>
                    <div className="font-bold text-ink-900">{t as string}</div>
                    <div className="text-xs text-stone-500 mt-1 leading-5">{d as string}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* فوتر */}
      <footer className="bg-cream border-t border-stone-200 text-sm text-stone-600">
        <div className="max-w-[1240px] mx-auto px-4 py-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-2">
              <Logo />
              <span className="text-lg font-black text-brand-700">{S.brand}</span>
            </div>
            <p className="leading-7 max-w-sm">
              فروشگاه اینترنتی {S.pharmacyName}. در این فروشگاه فقط مکمل، محصولات آرایشی و بهداشتی و لوازم پزشکی عرضه می‌شود و دارو به‌صورت آنلاین فروخته نمی‌شود.
            </p>
            <a href={S.mapUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-brand-700 font-bold hover:underline">
              <MapPin className="w-4 h-4" /> مشاهده موقعیت روی نقشه
            </a>
          </div>
          <div className="lg:col-span-3">
            <h3 className="font-bold text-ink-900 mb-4">دسته‌بندی‌ها</h3>
            <ul className="grid grid-cols-2 lg:grid-cols-1 gap-y-2.5 gap-x-4">
              {categories.map((c) => (
                <li key={c.id}><button type="button" onClick={() => go({ page: 'list', cat: c.id })} className="hover:text-brand-700">{c.title}</button></li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-4">
            <h3 className="font-bold text-ink-900 mb-4">تماس با داروخانه</h3>
            <ul className="space-y-3 leading-7">
              <li className="flex gap-2"><MapPin className="w-4 h-4 mt-1.5 shrink-0 text-stone-400" />{S.address}</li>
              <li className="flex gap-2 items-center"><Phone className="w-4 h-4 shrink-0 text-stone-400" /><a href={tel} dir="ltr" className="hover:text-brand-700 font-bold">{S.phone}</a></li>
              <li className="flex gap-2 items-center"><Clock className="w-4 h-4 shrink-0 text-stone-400" />{S.hours}</li>
            </ul>
            <div className="mt-5 pt-5 border-t border-stone-200 text-xs leading-6">
              مسئول فنی: {S.technicalManager}
              <br />
              شماره نظام پزشکی: {S.medicalCouncilNo}
            </div>
          </div>
        </div>
        <div className="border-t border-stone-200">
          <div className="max-w-[1240px] mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
            <span>© {new Date().toLocaleDateString('fa-IR', { year: 'numeric' })} {S.pharmacyName}</span>
            <a href="#admin" className="hover:text-ink-900">ورود مدیر</a>
          </div>
        </div>
      </footer>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} onPick={(cat, sub) => go({ page: 'list', cat, sub })} onOffers={() => go({ page: 'list', offers: true })} />
      <ProductModal product={selected} qty={selected ? cart[selected.id] || 0 : 0} onClose={() => setSelected(null)} onChangeQty={changeQty}
        onPickCat={(cat, sub) => { setSelected(null); go({ page: 'list', cat, sub }); }} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} lines={lines} onChangeQty={changeQty} onClear={() => setCart({})} />
    </div>
  );
}

/* ================= صفحه اصلی ================= */

function Home({ go, card, visible }: { go: (v: View) => void; card: (p: Product, cls?: string) => ReactElement; visible: Product[] }) {
  const { settings: S, categories } = useStore();
  const offers = visible.filter((p) => discountPct(p) > 0 && p.stock > 0);
  const best = visible.filter((p) => p.badge === 'bestseller' && p.stock > 0);
  const newest = [...visible].filter((p) => p.stock > 0).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10);
  const byCat = (id: string) => visible.filter((p) => p.categoryId === id);
  const brands = [...new Set(visible.map((p) => p.brand))].slice(0, 12);

  return (
    <>
      {/* بنرها */}
      <section className="max-w-[1240px] mx-auto px-4 pt-4 sm:pt-6 grid lg:grid-cols-3 gap-3 sm:gap-4">
        <button type="button" onClick={() => go({ page: 'list' })}
          className="lg:col-span-2 relative rounded-xl overflow-hidden aspect-[16/10] sm:aspect-[16/8] lg:aspect-auto lg:min-h-[400px] text-right">
          <img src="img/banner-pharmacy.webp" alt="" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-l from-black/70 via-black/35 to-transparent" />
          <div className="relative w-full h-full flex flex-col justify-end sm:justify-center p-6 sm:p-10 sm:max-w-md text-white">
            <span className="text-sm text-white/80">{S.pharmacyName}</span>
            <span className="block text-2xl sm:text-4xl font-black leading-snug mt-2">مکمل، آرایشی و بهداشتی اصل</span>
            <span className="block text-sm sm:text-base text-white/85 mt-3 leading-7">با مشاوره رایگان داروساز، در تمام ساعات شبانه‌روز</span>
            <span className="inline-flex items-center gap-1 self-start mt-5 bg-white text-ink-900 text-sm font-bold px-5 py-2.5 rounded-lg">
              مشاهده محصولات <ChevronLeft className="w-4 h-4" />
            </span>
          </div>
        </button>
        <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 sm:gap-4">
          {[
            { img: 'img/banner-skin.webp', title: 'ضدآفتاب و مراقبت پوست', v: { page: 'list', cat: 'skin' } as View },
            { img: 'img/banner-sport.webp', title: 'مکمل‌های ورزشی', v: { page: 'list', cat: 'sports' } as View },
          ].map((b) => (
            <button key={b.title} type="button" onClick={() => go(b.v)} className="relative rounded-xl overflow-hidden aspect-[4/3] lg:aspect-auto text-right group">
              <img src={b.img} alt="" className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
              <span className="absolute bottom-0 inset-x-0 p-4 sm:p-5 text-white font-bold text-sm sm:text-lg">{b.title}</span>
            </button>
          ))}
        </div>
      </section>

      {/* دسته‌بندی‌ها */}
      <section className="max-w-[1240px] mx-auto px-4 mt-10">
        <h2 className="text-lg font-bold text-ink-900 text-center mb-6">خرید بر اساس دسته‌بندی</h2>
        <div className="flex sm:grid sm:grid-cols-5 lg:grid-cols-9 gap-4 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
          {categories.map((c) => (
            <button key={c.id} type="button" onClick={() => go({ page: 'list', cat: c.id })} className="group shrink-0 w-24 sm:w-auto flex flex-col items-center gap-3 text-center">
              <span className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden ring-1 ring-stone-200 group-hover:ring-2 group-hover:ring-brand-500 transition">
                <ProductImage product={{ name: c.title, image: c.image }} className="w-full h-full group-hover:scale-105 transition-transform duration-300" />
              </span>
              <span className="text-[13px] leading-5 text-ink-800 group-hover:text-brand-700">{c.title}</span>
            </button>
          ))}
        </div>
      </section>

      {/* پیشنهاد ویژه */}
      {offers.length > 0 && (
        <section className="max-w-[1240px] mx-auto px-4 mt-12">
          <div className="bg-rose-700 rounded-xl p-3 sm:p-4 flex gap-3 sm:gap-4">
            <div className="hidden sm:flex w-40 shrink-0 flex-col items-center justify-center text-center text-white gap-3">
              <span className="text-2xl font-black leading-snug">پیشنهاد<br />ویژه</span>
              <span className="text-xs text-white/75">{fa(offers.length)} محصول تخفیف‌دار</span>
              <button type="button" onClick={() => go({ page: 'list', offers: true })} className="text-sm font-bold inline-flex items-center gap-1 hover:underline">
                مشاهده همه <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-w-0">
              <div className="sm:hidden flex items-center justify-between text-white px-1 pb-3">
                <span className="font-black">پیشنهاد ویژه</span>
                <button type="button" onClick={() => go({ page: 'list', offers: true })} className="text-xs font-bold">مشاهده همه</button>
              </div>
              <Row>{offers.map((p) => card(p, 'w-44 sm:w-52 shrink-0 snap-start rounded-lg'))}</Row>
            </div>
          </div>
        </section>
      )}

      {best.length > 0 && <Shelf title="پرفروش‌ترین‌ها" onMore={() => go({ page: 'list' })}>{best.map((p) => card(p, 'w-44 sm:w-52 shrink-0 snap-start'))}</Shelf>}

      {/* دو بنر */}
      <section className="max-w-[1240px] mx-auto px-4 mt-12 grid sm:grid-cols-2 gap-3 sm:gap-4">
        {[
          { img: 'img/banner-care.webp', t: 'مراقبت روزانه پوست', d: 'سرم، مرطوب‌کننده و ضدآفتاب', v: { page: 'list', cat: 'skin' } as View },
          { img: 'img/banner-gym.webp', t: 'قوی‌تر تمرین کنید', d: 'پروتئین، کراتین و پروتئین بار', v: { page: 'list', cat: 'sports' } as View },
        ].map((b) => (
          <button key={b.t} type="button" onClick={() => go(b.v)} className="relative rounded-xl overflow-hidden aspect-[2/1] text-right group">
            <img src={b.img} alt="" className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500" />
            <div className="absolute inset-0 bg-gradient-to-l from-black/60 to-transparent" />
            <span className="absolute inset-y-0 right-0 p-5 sm:p-8 flex flex-col justify-center text-white">
              <span className="text-lg sm:text-2xl font-black">{b.t}</span>
              <span className="text-xs sm:text-sm text-white/85 mt-2">{b.d}</span>
            </span>
          </button>
        ))}
      </section>

      <Shelf title="مکمل و ویتامین" onMore={() => go({ page: 'list', cat: 'supplements' })}>{byCat('supplements').map((p) => card(p, 'w-44 sm:w-52 shrink-0 snap-start'))}</Shelf>
      <Shelf title="جدیدترین محصولات" onMore={() => go({ page: 'list' })}>{newest.map((p) => card(p, 'w-44 sm:w-52 shrink-0 snap-start'))}</Shelf>

      {/* برندها */}
      <section className="max-w-[1240px] mx-auto px-4 mt-12">
        <h2 className="text-lg font-bold text-ink-900 mb-4">برندهای موجود</h2>
        <div className="flex flex-wrap gap-2">
          {brands.map((b) => (
            <button key={b} type="button" onClick={() => go({ page: 'list', q: b })}
              className="px-4 py-2 rounded-lg border border-stone-200 text-sm text-ink-700 hover:border-brand-500 hover:text-brand-700">
              {b}
            </button>
          ))}
        </div>
      </section>

      {/* درباره داروخانه */}
      <section className="max-w-[1240px] mx-auto px-4 mt-14">
        <div className="grid md:grid-cols-2 rounded-xl overflow-hidden border border-stone-200">
          <img src="img/banner-pharmacy.webp" alt="" className="w-full h-64 md:h-full object-cover" />
          <div className="p-6 sm:p-10 space-y-4 bg-white">
            <h2 className="text-xl sm:text-2xl font-black text-ink-900">{S.pharmacyName}</h2>
            <p className="text-sm leading-8 text-stone-600">
              داروخانه در {S.address} قرار دارد و به‌صورت شبانه‌روزی پاسخگوی شماست. پیش از خرید یا مصرف هر مکمل می‌توانید سؤال‌هایتان را تلفنی از داروساز بپرسید.
            </p>
            <dl className="grid grid-cols-2 gap-4 text-sm pt-2">
              <div><dt className="text-stone-500 text-xs">مسئول فنی</dt><dd className="font-bold text-ink-900 mt-1">{S.technicalManager}</dd></div>
              <div><dt className="text-stone-500 text-xs">شماره نظام پزشکی</dt><dd className="font-bold text-ink-900 mt-1">{S.medicalCouncilNo}</dd></div>
            </dl>
            <div className="flex flex-wrap gap-2 pt-2">
              <a href={`tel:${toEnDigits(S.phone)}`} className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold px-5 py-2.5 rounded-lg">
                <Phone className="w-4 h-4" /> <span dir="ltr">{S.phone}</span>
              </a>
              <a href={S.mapUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border border-stone-300 hover:border-brand-500 text-sm font-bold px-5 py-2.5 rounded-lg">
                <MapPin className="w-4 h-4" /> مسیریابی
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/* ================= صفحه فهرست محصولات ================= */

function Listing({ view, go, card, visible }: { view: Extract<View, { page: 'list' }>; go: (v: View) => void; card: (p: Product, cls?: string) => ReactElement; visible: Product[] }) {
  const { categories } = useStore();
  const [sort, setSort] = useState<Sort>('popular');
  const [onlyStock, setOnlyStock] = useState(false);
  const cat = categories.find((c) => c.id === view.cat);
  const offersOnly = !!view.offers;

  const list = useMemo(() => {
    const term = view.q?.trim();
    const l = visible.filter((p) =>
      (!view.cat || p.categoryId === view.cat) &&
      (!view.sub || p.sub === view.sub) &&
      (!term || p.name.includes(term) || p.brand.includes(term)) &&
      (!offersOnly || discountPct(p) > 0) &&
      (!onlyStock || p.stock > 0)
    );
    return l.sort((a, b) => {
      const s = Number(b.stock > 0) - Number(a.stock > 0);
      if (s) return s;
      switch (sort) {
        case 'cheap': return finalPrice(a) - finalPrice(b);
        case 'expensive': return finalPrice(b) - finalPrice(a);
        case 'new': return b.createdAt.localeCompare(a.createdAt);
        case 'discount': return discountPct(b) - discountPct(a);
        default: return Number(b.badge === 'bestseller') - Number(a.badge === 'bestseller');
      }
    });
  }, [visible, view, sort, onlyStock, offersOnly]);

  const title = view.q ? `جستجو: «${view.q}»` : offersOnly ? 'محصولات تخفیف‌دار' : view.sub ?? cat?.title ?? 'همه محصولات';

  return (
    <section className="max-w-[1240px] mx-auto px-4 pt-5">
      <nav className="text-xs text-stone-500 flex items-center gap-1.5 flex-wrap">
        <button type="button" onClick={() => go({ page: 'home' })} className="hover:text-brand-700">خانه</button>
        <ChevronLeft className="w-3 h-3" />
        <button type="button" onClick={() => go({ page: 'list' })} className="hover:text-brand-700">محصولات</button>
        {cat && (<><ChevronLeft className="w-3 h-3" /><button type="button" onClick={() => go({ page: 'list', cat: cat.id })} className="hover:text-brand-700">{cat.title}</button></>)}
        {view.sub && (<><ChevronLeft className="w-3 h-3" /><span className="text-ink-800">{view.sub}</span></>)}
      </nav>

      <div className="mt-4 grid lg:grid-cols-[250px_1fr] gap-6 items-start">
        {/* فیلترها */}
        <aside className="hidden lg:block border border-stone-200 rounded-xl p-5 sticky top-36 space-y-5">
          <div>
            <h3 className="font-bold text-ink-900 mb-3 text-sm">دسته‌بندی</h3>
            <ul className="space-y-1 text-sm">
              <li><button type="button" onClick={() => go({ page: 'list', q: view.q })} className={`py-1 ${!view.cat ? 'text-brand-700 font-bold' : 'text-stone-600 hover:text-ink-900'}`}>همه دسته‌ها</button></li>
              {categories.map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => go({ page: 'list', cat: c.id })} className={`py-1 ${view.cat === c.id && !view.sub ? 'text-brand-700 font-bold' : 'text-stone-600 hover:text-ink-900'}`}>{c.title}</button>
                  {view.cat === c.id && (
                    <ul className="mr-3 mt-1 mb-2 border-r border-stone-200 pr-3 space-y-1">
                      {c.subs.map((s) => (
                        <li key={s}>
                          <button type="button" onClick={() => go({ page: 'list', cat: c.id, sub: s })} className={`py-0.5 text-[13px] ${view.sub === s ? 'text-brand-700 font-bold' : 'text-stone-500 hover:text-ink-900'}`}>{s}</button>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </div>
          <div className="border-t border-stone-200 pt-4 space-y-3 text-sm">
            <Toggle label="فقط کالاهای موجود" on={onlyStock} set={setOnlyStock} />
            <Toggle label="فقط تخفیف‌دار" on={offersOnly} set={(v) => go({ ...view, offers: v || undefined })} />
          </div>
        </aside>

        <div className="min-w-0">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h1 className="text-lg font-black text-ink-900">{title}</h1>
            <span className="text-xs text-stone-500">{fa(list.length)} کالا</span>
          </div>

          {/* زیردسته‌ها (موبایل و تبلت) */}
          {cat && (
            <div className="lg:hidden flex gap-2 overflow-x-auto no-scrollbar mt-3 -mx-4 px-4">
              {[undefined, ...cat.subs].map((s) => (
                <button key={s ?? 'all'} type="button" onClick={() => go({ page: 'list', cat: cat.id, sub: s })}
                  className={`px-3.5 py-1.5 rounded-lg text-[13px] whitespace-nowrap border ${view.sub === s ? 'border-brand-600 text-brand-700 bg-brand-50' : 'border-stone-200 text-stone-600'}`}>
                  {s ?? 'همه'}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-1 mt-3 border-b border-stone-200 overflow-x-auto no-scrollbar text-[13px]">
            <span className="text-stone-500 ml-2 shrink-0">مرتب‌سازی:</span>
            {SORTS.map(([k, l]) => (
              <button key={k} type="button" onClick={() => setSort(k)}
                className={`px-2.5 py-3 whitespace-nowrap border-b-2 -mb-px ${sort === k ? 'border-brand-600 text-brand-700 font-bold' : 'border-transparent text-stone-500 hover:text-ink-900'}`}>
                {l}
              </button>
            ))}
          </div>

          {list.length === 0 ? (
            <div className="text-center py-20 text-stone-500 text-sm">
              <Search className="w-10 h-10 mx-auto mb-3 text-stone-300" />
              کالایی با این مشخصات پیدا نشد.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 border-r border-stone-200">
              {list.map((p) => card(p, 'border-l border-b border-stone-200'))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ================= اجزای کمکی ================= */

function Logo() {
  return (
    <svg viewBox="0 0 40 40" className="w-9 h-9 sm:w-10 sm:h-10 shrink-0" aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#137551" />
      <path d="M16.5 9h7v7.5H31v7h-7.5V31h-7v-7.5H9v-7h7.5z" fill="#fff" />
    </svg>
  );
}

function SearchInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <label className="relative block">
      <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder="جستجو در محصولات داروخانه"
        className="w-full bg-cream rounded-lg py-2.5 pr-11 pl-4 text-sm outline-none border border-transparent focus:bg-white focus:border-stone-300 transition" />
    </label>
  );
}

function Toggle({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-3 cursor-pointer">
      <span className="text-ink-700">{label}</span>
      <button type="button" role="switch" aria-checked={on} onClick={() => set(!on)}
        className={`relative w-10 h-6 rounded-full transition-colors ${on ? 'bg-brand-600' : 'bg-stone-300'}`}>
        <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${on ? 'right-1' : 'right-5'}`} />
      </button>
    </label>
  );
}

function Row({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: 'smooth' });
  return (
    <div className="relative group/row">
      <div ref={ref} className="flex gap-2 sm:gap-3 overflow-x-auto no-scrollbar snap-x">{children}</div>
      <button type="button" aria-label="قبلی" onClick={() => scroll(1)}
        className="hidden sm:flex absolute top-1/2 -translate-y-1/2 -right-3 w-10 h-10 rounded-full bg-white shadow-md border border-stone-200 items-center justify-center opacity-0 group-hover/row:opacity-100 transition">
        <ChevronRight className="w-5 h-5" />
      </button>
      <button type="button" aria-label="بعدی" onClick={() => scroll(-1)}
        className="hidden sm:flex absolute top-1/2 -translate-y-1/2 -left-3 w-10 h-10 rounded-full bg-white shadow-md border border-stone-200 items-center justify-center opacity-0 group-hover/row:opacity-100 transition">
        <ChevronLeft className="w-5 h-5" />
      </button>
    </div>
  );
}

function Shelf({ title, onMore, children }: { title: string; onMore: () => void; children: ReactNode }) {
  return (
    <section className="max-w-[1240px] mx-auto px-4 mt-12">
      <div className="border border-stone-200 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-4 sm:px-5 h-14 border-b border-stone-200">
          <h2 className="font-bold text-ink-900">{title}</h2>
          <button type="button" onClick={onMore} className="text-sm text-brand-700 inline-flex items-center gap-0.5 hover:underline">
            مشاهده همه <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
        <Row>{children}</Row>
      </div>
    </section>
  );
}

function MegaMenu({ onPick }: { onPick: (cat?: string, sub?: string) => void }) {
  const { categories } = useStore();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(categories[0]?.id);
  const cat = categories.find((c) => c.id === active) ?? categories[0];

  return (
    <div className="relative h-full" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
        className="h-full px-2 flex items-center gap-2 font-bold text-ink-900">
        <LayoutGrid className="w-4.5 h-4.5" /> دسته‌بندی کالاها <ChevronDown className="w-4 h-4 text-stone-400" />
      </button>
      {open && cat && (
        <div className="absolute top-full right-0 w-[760px] bg-white border border-stone-200 rounded-b-xl shadow-xl flex overflow-hidden animate-pop">
          <ul className="w-56 bg-cream py-2 shrink-0">
            {categories.map((c) => (
              <li key={c.id}>
                <button type="button" onMouseEnter={() => setActive(c.id)} onClick={() => { onPick(c.id); setOpen(false); }}
                  className={`w-full text-right px-5 py-2.5 text-sm flex items-center justify-between ${c.id === cat.id ? 'bg-white text-brand-700 font-bold' : 'text-ink-700'}`}>
                  {c.title}
                  <ChevronLeft className="w-4 h-4 opacity-40" />
                </button>
              </li>
            ))}
          </ul>
          <div className="flex-1 p-6 flex gap-6">
            <div className="flex-1">
              <button type="button" onClick={() => { onPick(cat.id); setOpen(false); }} className="text-sm font-bold text-brand-700 inline-flex items-center gap-1 mb-4 hover:underline">
                همه محصولات {cat.title} <ChevronLeft className="w-4 h-4" />
              </button>
              <ul className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                {cat.subs.map((s) => (
                  <li key={s}>
                    <button type="button" onClick={() => { onPick(cat.id, s); setOpen(false); }} className="text-stone-600 hover:text-brand-700 text-right">
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <ProductImage product={{ name: cat.title, image: cat.image }} className="w-44 h-44 rounded-lg shrink-0" />
          </div>
        </div>
      )}
    </div>
  );
}

function MobileMenu({ open, onClose, onPick, onOffers }: { open: boolean; onClose: () => void; onPick: (cat?: string, sub?: string) => void; onOffers: () => void }) {
  const { categories } = useStore();
  const [expanded, setExpanded] = useState<string | null>(null);
  return (
    <Drawer open={open} onClose={onClose} side="right">
      <div className="flex items-center justify-between px-4 h-14 border-b border-stone-200 shrink-0">
        <span className="font-bold">دسته‌بندی کالاها</span>
        <button type="button" onClick={onClose} aria-label="بستن" className="p-2"><X className="w-5 h-5" /></button>
      </div>
      <ul className="flex-1 overflow-y-auto text-sm">
        <li><button type="button" onClick={onOffers} className="w-full text-right px-4 py-3.5 text-rose-600 font-bold border-b border-stone-100">تخفیف‌دارها</button></li>
        {categories.map((c) => (
          <li key={c.id} className="border-b border-stone-100">
            <button type="button" onClick={() => setExpanded(expanded === c.id ? null : c.id)} className="w-full flex items-center gap-3 px-4 py-3">
              <ProductImage product={{ name: c.title, image: c.image }} className="w-10 h-10 rounded-full" />
              <span className="flex-1 text-right text-ink-800">{c.title}</span>
              <ChevronDown className={`w-4 h-4 text-stone-400 transition-transform ${expanded === c.id ? 'rotate-180' : ''}`} />
            </button>
            {expanded === c.id && (
              <ul className="bg-cream py-2">
                <li><button type="button" onClick={() => onPick(c.id)} className="w-full text-right px-6 py-2 font-bold text-brand-700">همه {c.title}</button></li>
                {c.subs.map((s) => (
                  <li key={s}><button type="button" onClick={() => onPick(c.id, s)} className="w-full text-right px-6 py-2 text-stone-600">{s}</button></li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </Drawer>
  );
}

function ProductModal({
  product, qty, onClose, onChangeQty, onPickCat,
}: { product: Product | null; qty: number; onClose: () => void; onChangeQty: (id: string, d: number) => void; onPickCat: (cat: string, sub?: string) => void }) {
  const { categories, settings } = useStore();
  if (!product) return <Modal open={false} onClose={onClose}>{null}</Modal>;
  const off = discountPct(product);
  const cat = categories.find((c) => c.id === product.categoryId);
  const out = product.stock <= 0;

  return (
    <Modal open onClose={onClose} wide>
      <div className="grid sm:grid-cols-2">
        <ProductImage product={product} className="w-full aspect-square" />
        <div className="p-6 flex flex-col gap-4">
          <nav className="text-xs text-stone-500 flex items-center gap-1.5 flex-wrap pl-10">
            {cat && <button type="button" onClick={() => onPickCat(cat.id)} className="hover:text-brand-700">{cat.title}</button>}
            {product.sub && cat && (<><ChevronLeft className="w-3 h-3" /><button type="button" onClick={() => onPickCat(cat.id, product.sub)} className="hover:text-brand-700">{product.sub}</button></>)}
          </nav>
          <div>
            <h2 className="text-lg font-black text-ink-900 leading-8">{product.name}</h2>
            <div className="text-sm text-stone-500 mt-1">برند: <span className="text-brand-700">{product.brand}</span></div>
          </div>
          <p className="text-sm text-stone-600 leading-7 border-t border-stone-100 pt-4">{product.description}</p>
          <p className="text-xs text-stone-500 leading-6 bg-cream rounded-lg p-3">
            برای مشاوره درباره نحوه مصرف با داروخانه تماس بگیرید: <span dir="ltr" className="font-bold">{settings.phone}</span>
          </p>
          <div className="mt-auto pt-4 border-t border-stone-100">
            {out ? (
              <div className="text-center py-3 rounded-lg bg-cream text-stone-500 font-bold text-sm">ناموجود</div>
            ) : (
              <>
                {off > 0 && (
                  <div className="flex items-center gap-2 justify-end">
                    <span className="text-sm text-stone-400 line-through">{product.price.toLocaleString('fa-IR')}</span>
                    <span className="bg-rose-600 text-white text-xs font-bold px-1.5 rounded-full leading-5">{fa(off)}٪</span>
                  </div>
                )}
                <div className="text-left text-xl font-black text-ink-900 mt-1">{toman(finalPrice(product))}</div>
                {qty > 0 ? (
                  <div className="mt-4 flex items-center justify-between border border-brand-500 rounded-lg h-12 px-2">
                    <button type="button" aria-label="افزایش" disabled={qty >= product.stock} onClick={() => onChangeQty(product.id, 1)} className="w-10 h-10 flex items-center justify-center text-brand-700 disabled:opacity-30"><Plus className="w-5 h-5" /></button>
                    <span className="text-sm text-brand-700"><b className="text-base">{fa(qty)}</b> عدد در سبد خرید</span>
                    <button type="button" aria-label="کاهش" onClick={() => onChangeQty(product.id, -1)} className="w-10 h-10 flex items-center justify-center text-brand-700"><Minus className="w-5 h-5" /></button>
                  </div>
                ) : (
                  <button type="button" onClick={() => onChangeQty(product.id, 1)} className="mt-4 w-full h-12 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm">
                    افزودن به سبد خرید
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
