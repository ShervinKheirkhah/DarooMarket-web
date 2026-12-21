export const fa = (n: number | string) =>
  String(n).replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d]);

export const toman = (n: number) => `${Math.round(n).toLocaleString('fa-IR')} تومان`;

export const faDate = (iso: string, withTime = false) => {
  const d = new Date(iso);
  const date = d.toLocaleDateString('fa-IR', { month: 'long', day: 'numeric' });
  return withTime ? `${date}، ${d.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}` : date;
};

export const toEnDigits = (s: string) =>
  s.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

export const uid = () => Math.random().toString(36).slice(2, 9);

/** عکس انتخاب‌شده را کوچک و فشرده می‌کند تا در مرورگر ذخیره شود. */
export function fileToDataUrl(file: File, max = 800): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL('image/webp', 0.82));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}
