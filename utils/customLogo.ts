import { CustomLogoConfig } from '../types';

export const CUSTOM_LOGO_STORAGE_KEY = 'thari_custom_logo_v1';
export const CUSTOM_LOGO_EVENT = 'thari:custom-logo-changed';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/svg+xml',
]);

const MAX_SOURCE_BYTES = 5 * 1024 * 1024; // 5 MB raw upload limit
const TARGET_DIMENSION = 256; // crisp at retina 2x-4x sizes while keeping local storage tiny

const DEFAULT_FAVICONS: Array<{ selector: string; href: string; type?: string }> = [
  { selector: 'link[rel="icon"][sizes="32x32"]', href: '/favicon-32x32.png', type: 'image/png' },
  { selector: 'link[rel="icon"][sizes="16x16"]', href: '/favicon-16x16.png', type: 'image/png' },
  { selector: 'link[rel="icon"][type="image/svg+xml"]', href: '/logo.svg', type: 'image/svg+xml' },
  { selector: 'link[rel="apple-touch-icon"]:not([sizes])', href: '/apple-touch-icon.png' },
  { selector: 'link[rel="apple-touch-icon"][sizes="180x180"]', href: '/apple-touch-icon-180x180.png' },
  { selector: 'link[rel="apple-touch-icon"][sizes="167x167"]', href: '/apple-touch-icon-167x167.png' },
  { selector: 'link[rel="apple-touch-icon"][sizes="152x152"]', href: '/apple-touch-icon-152x152.png' },
  { selector: 'link[rel="apple-touch-icon"][sizes="120x120"]', href: '/apple-touch-icon-120x120.png' },
];

export function isValidLogoDataUrl(url: unknown): url is string {
  if (typeof url !== 'string') return false;
  return (
    url.startsWith('data:image/png;base64,') ||
    url.startsWith('data:image/webp;base64,') ||
    url.startsWith('data:image/jpeg;base64,')
  );
}

/**
 * Checks SVG markup to reject executable content before rasterizing to PNG.
 */
function isSafeSvgMarkup(svgText: string): boolean {
  const lower = svgText.toLowerCase();
  if (!lower.includes('<svg')) return false;
  const dangerousPatterns = [
    '<script',
    '<foreignobject',
    '<iframe',
    '<object',
    '<embed',
    'javascript:',
    'vbscript:',
    'data:text/html',
  ];
  if (dangerousPatterns.some(p => lower.includes(p))) return false;
  if (/\son[a-z]+\s*=/.test(lower)) return false;
  if (/(href|xlink:href)\s*=\s*['"]?\s*https?:/i.test(svgText)) return false;
  return true;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('INVALID_IMAGE'));
    img.src = src;
  });
}

/**
 * Validates, sanitizes, and compresses a user-selected image file into a crisp local PNG/WebP data URL.
 */
export async function processCustomLogoFile(
  file: File,
  language: 'ar' | 'en' = 'ar'
): Promise<string> {
  const isEn = language === 'en';
  if (!file) {
    throw new Error(isEn ? 'No file selected.' : 'لم يتم اختيار أي ملف.');
  }
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error(
      isEn
        ? 'Unsupported format. Please upload PNG, JPG, WebP, or SVG.'
        : 'صيغة غير مدعومة. يرجى رفع صورة PNG أو JPG أو WebP أو SVG.'
    );
  }
  if (file.size > MAX_SOURCE_BYTES) {
    throw new Error(
      isEn
        ? 'Image size exceeds 5 MB limit.'
        : 'حجم الصورة يتجاوز الحد المسموح (5 ميجابايت).'
    );
  }

  let objectUrl: string | null = null;
  try {
    let sourceUrl: string;
    if (file.type === 'image/svg+xml') {
      const svgText = await file.text();
      if (!isSafeSvgMarkup(svgText)) {
        throw new Error(
          isEn
            ? 'SVG file contains unsupported or unsafe elements.'
            : 'ملف SVG يحتوي على عناصر غير مسموح بها لأسباب أمنية.'
        );
      }
      const cleanBlob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
      objectUrl = URL.createObjectURL(cleanBlob);
      sourceUrl = objectUrl;
    } else {
      objectUrl = URL.createObjectURL(file);
      sourceUrl = objectUrl;
    }

    const img = await loadImage(sourceUrl);
    const natW = img.naturalWidth || img.width || TARGET_DIMENSION;
    const natH = img.naturalHeight || img.height || TARGET_DIMENSION;

    const scale = Math.min(TARGET_DIMENSION / Math.max(natW, 1), TARGET_DIMENSION / Math.max(natH, 1));
    const drawW = Math.max(1, Math.round(natW * scale));
    const drawH = Math.max(1, Math.round(natH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = TARGET_DIMENSION;
    canvas.height = TARGET_DIMENSION;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error(isEn ? 'Unable to process image in this browser.' : 'تعذر معالجة الصورة في هذا المتصفح.');
    }
    ctx.clearRect(0, 0, TARGET_DIMENSION, TARGET_DIMENSION);
    const offsetX = Math.round((TARGET_DIMENSION - drawW) / 2);
    const offsetY = Math.round((TARGET_DIMENSION - drawH) / 2);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

    // Prefer PNG to preserve crisp logos & transparent backgrounds cleanly across favicons and PDF export
    const pngDataUrl = canvas.toDataURL('image/png');
    if (pngDataUrl.length <= 180000) {
      return pngDataUrl;
    }
    const webpDataUrl = canvas.toDataURL('image/webp', 0.88);
    return isValidLogoDataUrl(webpDataUrl) ? webpDataUrl : pngDataUrl;
  } catch (err: any) {
    if (err?.message && err.message !== 'INVALID_IMAGE') {
      throw err;
    }
    throw new Error(
      isEn
        ? 'Could not read image file. Please try another file.'
        : 'تعذر قراءة ملف الصورة. يرجى تجربة صورة أخرى.'
    );
  } finally {
    if (objectUrl) {
      try {
        URL.revokeObjectURL(objectUrl);
      } catch {}
    }
  }
}

export function loadCustomLogoFromCache(): CustomLogoConfig | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(CUSTOM_LOGO_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CustomLogoConfig>;
    if (!parsed || !isValidLogoDataUrl(parsed.dataUrl)) return null;
    return {
      dataUrl: parsed.dataUrl,
      fit: parsed.fit === 'cover' ? 'cover' : 'contain',
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveCustomLogoToCache(config: CustomLogoConfig | null): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    if (config && isValidLogoDataUrl(config.dataUrl)) {
      window.localStorage.setItem(CUSTOM_LOGO_STORAGE_KEY, JSON.stringify(config));
    } else {
      window.localStorage.removeItem(CUSTOM_LOGO_STORAGE_KEY);
    }
  } catch {}
  applyFavicon(config);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CUSTOM_LOGO_EVENT, { detail: config }));
  }
}

export function subscribeCustomLogo(listener: (config: CustomLogoConfig | null) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (event: Event) => {
    const customEvent = event as CustomEvent<CustomLogoConfig | null>;
    listener(customEvent.detail ?? loadCustomLogoFromCache());
  };
  const storageHandler = (event: StorageEvent) => {
    if (event.key === CUSTOM_LOGO_STORAGE_KEY) {
      listener(loadCustomLogoFromCache());
    }
  };
  window.addEventListener(CUSTOM_LOGO_EVENT, handler);
  window.addEventListener('storage', storageHandler);
  return () => {
    window.removeEventListener(CUSTOM_LOGO_EVENT, handler);
    window.removeEventListener('storage', storageHandler);
  };
}

/**
 * Dynamically updates browser tab favicons and Apple touch icons to match the custom web logo,
 * or restores the default Thari icons when reset.
 */
export function applyFavicon(config: CustomLogoConfig | null): void {
  if (typeof document === 'undefined') return;
  const hasCustom = Boolean(config && isValidLogoDataUrl(config.dataUrl));

  DEFAULT_FAVICONS.forEach(entry => {
    const el = document.querySelector<HTMLLinkElement>(entry.selector);
    if (!el) return;
    if (hasCustom && config) {
      el.href = config.dataUrl;
      if (el.rel === 'icon') {
        el.type = config.dataUrl.startsWith('data:image/webp') ? 'image/webp' : 'image/png';
      }
    } else {
      el.href = entry.href;
      if (entry.type) {
        el.type = entry.type;
      }
    }
  });
}
