import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { uid } from './lib';

/* ================= انواع داده ================= */

export interface Settings {
  brand: string;
  pharmacyName: string;
  tagline: string;
  technicalManager: string;
  medicalCouncilNo: string;
  address: string;
  phone: string;
  hours: string;
  mapUrl: string;
  announcement: string;
  shippingNote: string;
}

export interface Category {
  id: string;
  title: string;
  image?: string; // مسیر عکس یا عکس آپلودشده
  subs: string[]; // زیردسته‌ها
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  categoryId: string;
  sub?: string;
  price: number; // تومان
  discountPrice?: number;
  stock: number;
  image?: string;
  description: string;
  badge?: 'bestseller' | 'new';
  active: boolean;
  createdAt: string;
}

export type OrderStatus = 'new' | 'confirmed' | 'shipped' | 'delivered' | 'canceled';

export interface Order {
  id: string;
  number: number;
  createdAt: string;
  status: OrderStatus;
  customer: { name: string; phone: string; address: string };
  items: { productId: string; name: string; price: number; qty: number }[];
  total: number;
  note?: string;
  adminNote?: string;
}

export const STATUS: Record<OrderStatus, { label: string; cls: string }> = {
  new: { label: 'جدید', cls: 'bg-sky-50 text-sky-700 ring-sky-200' },
  confirmed: { label: 'تأیید و آماده‌سازی', cls: 'bg-amber-50 text-amber-700 ring-amber-200' },
  shipped: { label: 'ارسال شد', cls: 'bg-violet-50 text-violet-700 ring-violet-200' },
  delivered: { label: 'تحویل شد', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  canceled: { label: 'لغو شد', cls: 'bg-slate-100 text-slate-500 ring-slate-200' },
};

/* ================= داده‌های اولیه ================= */

export const DEFAULT_SETTINGS: Settings = {
  brand: 'دارومارکت',
  pharmacyName: 'داروخانه شبانه‌روزی دکتر خیرخواه',
  tagline: 'مکمل، ویتامین و محصولات بهداشتی و آرایشی اصل',
  technicalManager: 'دکتر کورس خیرخواه',
  medicalCouncilNo: '۶۰۳۲-د',
  address: 'شهریار، خیابان ولیعصر، خیابان مخابرات غربی، مجتمع گلستان',
  phone: '۰۲۶۲۳۲۲۲۲۰۵',
  hours: 'شبانه‌روزی، همه روزه',
  mapUrl:
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent('داروخانه دکتر خیرخواه شهریار مجتمع گلستان'),
  announcement: 'داروخانه شبانه‌روزی است؛ برای مشاوره رایگان با داروساز تماس بگیرید.',
  shippingNote: 'پس از ثبت سفارش، داروخانه برای هماهنگی ارسال و پرداخت با شما تماس می‌گیرد.',
};

const SEED_CATEGORIES: Category[] = [
  { id: 'supplements', title: 'مکمل و ویتامین', image: 'img/amber-jars.webp',
    subs: ['مولتی‌ویتامین', 'ویتامین و مواد معدنی', 'امگا ۳', 'پوست، مو و ناخن', 'تقویت ایمنی', 'مکمل گیاهی'] },
  { id: 'sports', title: 'مکمل ورزشی', image: 'img/powder-scoop.webp',
    subs: ['پروتئین وی', 'کراتین', 'آمینو و BCAA', 'گینر', 'پروتئین بار و اسنک'] },
  { id: 'skin', title: 'مراقبت پوست', image: 'img/skincare-set.webp',
    subs: ['ضدآفتاب', 'سرم و ضدلک', 'مرطوب‌کننده', 'شوینده صورت', 'کرم دست و بدن'] },
  { id: 'hair', title: 'مراقبت مو', image: 'img/hair.webp',
    subs: ['شامپو', 'ضدریزش', 'روغن و سرم مو', 'ماسک و نرم‌کننده'] },
  { id: 'makeup', title: 'آرایشی', image: 'img/brushes.webp',
    subs: ['چشم', 'صورت', 'لب', 'براش و لوازم'] },
  { id: 'oral', title: 'بهداشت دهان و دندان', image: 'img/toothbrushes.webp',
    subs: ['خمیردندان', 'مسواک', 'دهانشویه', 'نخ دندان'] },
  { id: 'hygiene', title: 'بهداشت فردی', image: 'img/towel-soap.webp',
    subs: ['صابون و شوینده بدن', 'بهداشت بانوان', 'ضدتعریق و دئودورانت', 'اصلاح آقایان'] },
  { id: 'baby', title: 'مادر و کودک', image: 'img/baby-smile.webp',
    subs: ['شیر خشک و غذای کودک', 'بهداشت و حمام کودک', 'مراقبت پوست کودک', 'مکمل کودک'] },
  { id: 'devices', title: 'لوازم و تجهیزات پزشکی', image: 'img/bp-monitor.webp',
    subs: ['فشارسنج و قندسنج', 'تب‌سنج', 'ماسک و دستکش', 'پانسمان و چسب زخم'] },
];

const daysAgo = (d: number, h = 10) => {
  const t = new Date();
  t.setDate(t.getDate() - d);
  t.setHours(h, 15, 0, 0);
  return t.toISOString();
};

type Seed = [id: string, name: string, brand: string, cat: string, sub: string, price: number, stock: number, image: string, desc: string, extra?: Partial<Product>];

// داده‌های نمونه؛ عکس‌ها تصویری‌اند و باید با عکس واقعی محصول جایگزین شوند.
const SEED: Seed[] = [
  ['p1', 'مولتی‌ویتامین روزانه بزرگسالان ۶۰ عددی', 'زیست‌تخمیر', 'supplements', 'مولتی‌ویتامین', 640000, 24, 'amber-jars', 'ترکیب ویتامین‌ها و مواد معدنی ضروری برای مصرف روزانه.', { discountPrice: 576000, badge: 'bestseller' }],
  ['p2', 'قطره ویتامین D3 ۱۰۰۰ واحد ۳۰ میلی‌لیتر', 'دانا', 'supplements', 'ویتامین و مواد معدنی', 285000, 40, 'dropper-amber', 'قطره خوراکی ویتامین D3 برای سلامت استخوان و سیستم ایمنی.'],
  ['p3', 'امگا ۳ روغن ماهی ۱۰۰۰ میلی‌گرم ۶۰ عددی', 'زهراوی', 'supplements', 'امگا ۳', 420000, 30, 'dropper-leaf', 'اسیدهای چرب EPA و DHA برای سلامت قلب و عملکرد ذهن.', { discountPrice: 378000 }],
  ['p4', 'پودر کلاژن هیدرولیز ۳۰۰ گرمی', 'آدریان', 'supplements', 'پوست، مو و ناخن', 890000, 18, 'powder-bag', 'کلاژن نوع ۱ و ۳ با ویتامین C برای شادابی پوست.', { badge: 'new', createdAt: daysAgo(3) }],
  ['p5', 'قرص منیزیم و ویتامین B6 ۶۰ عددی', 'ویتابیوتیکس', 'supplements', 'ویتامین و مواد معدنی', 365000, 12, 'amber-jars', 'کمک به عملکرد عضلات و کاهش خستگی.'],
  ['p6', 'پروتئین وی ۲۲۷۰ گرمی طعم شکلات', 'کاله پرو', 'sports', 'پروتئین وی', 2450000, 15, 'powder-scoop', 'پروتئین وی برای رشد عضلات و ریکاوری پس از تمرین.', { discountPrice: 2280000, badge: 'bestseller' }],
  ['p7', 'کراتین مونوهیدرات ۳۰۰ گرمی', 'پگاه', 'sports', 'کراتین', 720000, 20, 'powder-bag', 'افزایش قدرت و عملکرد در تمرین‌های کوتاه و پرشدت.'],
  ['p8', 'پروتئین بار شکلاتی (بسته ۱۲ عددی)', 'فیت‌بار', 'sports', 'پروتئین بار و اسنک', 960000, 8, 'protein-bars', 'هر بار ۲۰ گرم پروتئین، مناسب میان‌وعده.', { discountPrice: 860000, badge: 'new', createdAt: daysAgo(1) }],
  ['p9', 'گینر ۳ کیلویی طعم وانیل', 'کاله پرو', 'sports', 'گینر', 1850000, 0, 'shake', 'ترکیب کربوهیدرات و پروتئین برای افزایش وزن.'],
  ['p10', 'ضدآفتاب بی‌رنگ پوست چرب SPF50', 'لافارر', 'skin', 'ضدآفتاب', 498000, 40, 'sunscreen', 'محافظت در برابر UVA و UVB، فاقد چربی و مات‌کننده.', { discountPrice: 435000, badge: 'bestseller' }],
  ['p11', 'سرم ویتامین C ۱۵٪ حجم ۳۰ میلی‌لیتر', 'پریم', 'skin', 'سرم و ضدلک', 580000, 22, 'serum-white', 'سرم روشن‌کننده برای یکدست شدن رنگ پوست و کاهش لک.'],
  ['p12', 'کرم مرطوب‌کننده آبرسان پوست خشک', 'سینره', 'skin', 'مرطوب‌کننده', 395000, 35, 'cream-jar', 'آبرسانی ۲۴ ساعته با هیالورونیک اسید.', { discountPrice: 355000 }],
  ['p13', 'ژل شستشوی صورت پوست چرب ۲۰۰ میلی‌لیتر', 'سی‌گل', 'skin', 'شوینده صورت', 245000, 50, 'cleanser-tube', 'پاک‌کننده ملایم بدون صابون، مناسب استفاده روزانه.'],
  ['p14', 'کرم دست و بدن اوره ۱۰٪', 'اکتیو', 'skin', 'کرم دست و بدن', 168000, 60, 'hands-jar', 'نرم‌کننده پوست‌های خشک و ترک‌خورده.'],
  ['p15', 'شامپو ضدریزش کافئین ۲۵۰ میلی‌لیتر', 'آلپسین', 'hair', 'ضدریزش', 640000, 4, 'white-bottles', 'شامپوی حاوی کافئین برای تقویت ریشه و کاهش ریزش مو.', { discountPrice: 580000 }],
  ['p16', 'روغن آرگان مو ۵۰ میلی‌لیتر', 'لدورا', 'hair', 'روغن و سرم مو', 290000, 25, 'dropper-amber', 'نرم و براق‌کننده، مناسب موهای خشک و آسیب‌دیده.'],
  ['p17', 'سرم تقویت‌کننده رشد مو', 'درمالیفت', 'hair', 'روغن و سرم مو', 510000, 14, 'hand-dropper', 'سرم بدون آبکشی برای تقویت فولیکول مو.', { badge: 'new', createdAt: daysAgo(4) }],
  ['p18', 'شامپو ملایم روزانه موهای معمولی', 'سریتا', 'hair', 'شامپو', 135000, 70, 'white-bottles', 'فرمول ملایم و بدون سولفات برای شستشوی روزانه.'],
  ['p19', 'ریمل حجم‌دهنده ضدآب', 'مای', 'makeup', 'چشم', 330000, 30, 'mascara', 'حجم و بلندی مژه‌ها بدون ریزش.', { discountPrice: 297000 }],
  ['p20', 'پودر فشرده مات‌کننده', 'این‌لی', 'makeup', 'صورت', 410000, 16, 'powder-compact', 'پوشش سبک و مات با ماندگاری بالا.'],
  ['p21', 'ست براش آرایشی ۸ عددی', 'پرو', 'makeup', 'براش و لوازم', 560000, 9, 'brushes', 'براش‌های نرم برای پودر، رژگونه و سایه.'],
  ['p22', 'خمیردندان ضدحساسیت ۷۵ میلی‌لیتر', 'سنسوداین', 'oral', 'خمیردندان', 265000, 3, 'toothbrushes', 'محافظت روزانه برای دندان‌های حساس.'],
  ['p23', 'مسواک بامبو نرم (بسته ۲ عددی)', 'اورال‌کر', 'oral', 'مسواک', 95000, 80, 'toothbrushes', 'دسته بامبو و برس نرم، مناسب لثه‌های حساس.'],
  ['p24', 'صابون گیاهی دست‌ساز (بسته ۳ عددی)', 'گیاه‌سا', 'hygiene', 'صابون و شوینده بدن', 180000, 45, 'soap-bars', 'صابون‌های طبیعی با روغن زیتون و عصاره گیاهی.', { discountPrice: 155000 }],
  ['p25', 'ژل بهداشتی بانوان ۱۵۰ میلی‌لیتر', 'هیدرودرم', 'hygiene', 'بهداشت بانوان', 175000, 45, 'towel-soap', 'شوینده ملایم با pH متعادل، حاوی عصاره بابونه.'],
  ['p26', 'شیر خشک مرحله ۳ برای کودکان بالای یک سال', 'نستله', 'baby', 'شیر خشک و غذای کودک', 215000, 50, 'baby-feet', 'مناسب کودکان بالای یک سال.', { badge: 'bestseller' }],
  ['p27', 'شامپو سر و بدن کودک بدون اشک', 'فیروز', 'baby', 'بهداشت و حمام کودک', 98000, 60, 'baby-sleep', 'فرمول ملایم بدون سوزش چشم.'],
  ['p28', 'کرم سوختگی پای کودک', 'بابی‌کر', 'baby', 'مراقبت پوست کودک', 145000, 28, 'baby-smile', 'محافظ پوست حساس کودک در برابر سوختگی پوشک.'],
  ['p29', 'فشارسنج دیجیتال بازویی', 'بیورر', 'devices', 'فشارسنج و قندسنج', 3600000, 6, 'bp-monitor', 'اندازه‌گیری دقیق فشار خون و ضربان با حافظه ۶۰ نوبت.', { discountPrice: 3250000 }],
  ['p30', 'ماسک سه‌لایه پزشکی (بسته ۵۰ عددی)', 'هیرسا', 'devices', 'ماسک و دستکش', 120000, 100, 'mask-sanitizer', 'ماسک سه‌لایه با فیلتر میانی، کش گوشی.'],
  ['p31', 'دستکش نیتریل یکبار مصرف (۱۰۰ عددی)', 'سپید', 'devices', 'ماسک و دستکش', 260000, 40, 'gloves', 'بدون پودر، مقاوم و مناسب استفاده روزانه.'],
];

const SEED_PRODUCTS: Product[] = SEED.map(([id, name, brand, categoryId, sub, price, stock, image, description, extra]) => ({
  id, name, brand, categoryId, sub, price, stock, image: `img/${image}.webp`, description, active: true, createdAt: daysAgo(30), ...extra,
}));

const NAMES = ['مریم احمدی', 'علی رضایی', 'سارا محمدی', 'رضا کریمی', 'نگار حسینی', 'محمد موسوی', 'زهرا جعفری', 'امیر نوری'];

function seedOrders(products: Product[]): Order[] {
  const pick = (i: number) => products[i % products.length];
  const statuses: OrderStatus[] = ['new', 'new', 'confirmed', 'shipped', 'delivered', 'delivered', 'delivered', 'canceled', 'delivered', 'confirmed'];
  return statuses.map((status, i) => {
    const lines = [pick(i * 3), pick(i * 3 + 5)].map((p, k) => ({
      productId: p.id, name: p.name, price: p.discountPrice ?? p.price, qty: 1 + ((i + k) % 2),
    }));
    return {
      id: uid(),
      number: 1050 - i,
      createdAt: daysAgo(Math.floor(i * 0.7), 9 + (i % 10)),
      status,
      customer: {
        name: NAMES[i % NAMES.length],
        phone: `0912${String(3456780 + i * 7919).slice(0, 7)}`,
        address: 'شهریار، خیابان ولیعصر',
      },
      items: lines,
      total: lines.reduce((s, l) => s + l.price * l.qty, 0),
    };
  });
}

export interface State {
  settings: Settings;
  categories: Category[];
  products: Product[];
  orders: Order[];
}

const KEY = 'daroomarket_v3';

export function seedState(): State {
  return { settings: DEFAULT_SETTINGS, categories: SEED_CATEGORIES, products: SEED_PRODUCTS, orders: seedOrders(SEED_PRODUCTS) };
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as State;
      return { ...s, settings: { ...DEFAULT_SETTINGS, ...s.settings } };
    }
  } catch { /* ignore */ }
  return seedState();
}

/* ================= Context ================= */

type Ctx = State & {
  set: (fn: (s: State) => State) => void;
  saveError: boolean;
};

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load);
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      setSaveError(false);
    } catch {
      setSaveError(true);
    }
  }, [state]);

  return <StoreCtx.Provider value={{ ...state, set: setState, saveError }}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('StoreProvider missing');
  return c;
}

export const finalPrice = (p: Product) => p.discountPrice ?? p.price;
export const discountPct = (p: Product) =>
  p.discountPrice && p.discountPrice < p.price ? Math.round(((p.price - p.discountPrice) / p.price) * 100) : 0;
