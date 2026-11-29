/**
 * طبقة توافق Excel مبنية على مكتبة exceljs — بديل آمن لمكتبة xlsx 0.18.5 المصابة
 * بثغرات (CVE-2023-30533 وCVE-2024-22363 المصنّفتين High/Critical).
 *
 * توفر نفس الواجهة البرمجية التي كان يستخدمها التطبيق من SheetJS:
 *   - utils.book_new()
 *   - utils.aoa_to_sheet(rows)
 *   - utils.book_append_sheet(wb, ws, name)
 *   - خصائص الأعمدة ws['!cols'] واتجاه الورقة ws['!views'] = [{ RTL: true }]
 *   - write(wb, { bookType: 'xlsx', type: 'base64' | 'array' })
 *
 * الفرق الوحيد: write() أصبحت غير متزامنة (async) لأن exceljs تكتب الملف بشكل تدفقي.
 */
import ExcelJS from 'exceljs';

export type CompatCell = string | number | boolean | null | undefined;
export interface CompatCol { wch?: number }
export interface CompatView { RTL?: boolean }

export interface CompatSheet {
  /** مصفوفة الصفوف (Array of Arrays) */
  __aoa: CompatCell[][];
  /** عرض الأعمدة — يُحدَّد بعد الإنشاء تماماً كواجهة SheetJS */
  '!cols'?: CompatCol[];
  /** اتجاه الأوراق — يُحدَّد بعد الإنشاء تماماً كواجهة SheetJS */
  '!views'?: CompatView[];
}

interface CompatSheetEntry {
  name: string;
  sheet: CompatSheet;
}

export interface CompatWorkbook {
  __workbook: ExcelJS.Workbook;
  __sheets: CompatSheetEntry[];
}

/** تطهير اسم الورقة: الحد الأقصى 31 حرفاً وبدون الرموز الممنوعة في Excel */
function sanitizeSheetName(name: string, usedNames: Set<string>): string {
  let clean = String(name)
    .replace(/[\\/*?:[\]]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 31);
  if (!clean) clean = 'Sheet';
  // ضمان تفرّد الأسماء (exceljs يرفض التكرار)
  let candidate = clean;
  let suffix = 2;
  while (usedNames.has(candidate)) {
    const tail = ` (${suffix})`;
    candidate = clean.slice(0, 31 - tail.length) + tail;
    suffix++;
  }
  usedNames.add(candidate);
  return candidate;
}

export const utils = {
  /** إنشاء مصنف جديد */
  book_new(): CompatWorkbook {
    return { __workbook: new ExcelJS.Workbook(), __sheets: [] };
  },

  /** تحويل مصفوفة الصفوف إلى ورقة عمل */
  aoa_to_sheet(aoa: CompatCell[][]): CompatSheet {
    return { __aoa: Array.isArray(aoa) ? aoa : [] };
  },

  /** إضافة ورقة إلى المصنف */
  book_append_sheet(wb: CompatWorkbook, ws: CompatSheet, name: string): void {
    const used = new Set(wb.__sheets.map((entry) => entry.name));
    wb.__sheets.push({ name: sanitizeSheetName(name, used), sheet: ws });
  },
};

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  if (typeof Buffer !== 'undefined' && Buffer.from) {
    return Buffer.from(bytes).toString('base64');
  }
  // متصفح: تحويل على دفعات لتجنب تجاوز حد المكدس
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return window.btoa(binary);
}

/**
 * كتابة المصنف بصيغة xlsx حديثة (Office Open XML).
 * ملاحظة: غير متزامنة خلافاً لـ SheetJS.
 */
export async function write(
  wb: CompatWorkbook,
  opts: { bookType?: string; type: 'base64' | 'array' }
): Promise<string | ArrayBuffer> {
  // إعادة بناء المصنف الداخلي من الصفر عند كل كتابة: يجعل write() نقية
  // وقابلة للتكرار (بعض مسارات التصدير تستدعيها مرتين بعد فشل المشاركة الأصلية)
  wb.__workbook = new ExcelJS.Workbook();
  const sheetNames = new Set<string>();
  for (const entry of wb.__sheets) {
    const ws = entry.sheet;
    const isRtl = Array.isArray(ws['!views']) && ws['!views'].some((v) => v && v.RTL === true);
    const uniqueName = sanitizeSheetName(entry.name, sheetNames);
    const worksheet = wb.__workbook.addWorksheet(uniqueName, {
      views: isRtl ? [{ rightToLeft: true }] : undefined,
    });
    if (Array.isArray(ws['!cols']) && ws['!cols'].length > 0) {
      worksheet.columns = ws['!cols'].map((col) => ({
        width: Math.min(90, Math.max(3, Math.round(col?.wch ?? 10))),
      }));
    }
    for (const row of ws.__aoa) {
      worksheet.addRow((row ?? []).map((cell) => (cell === undefined ? null : cell)) as CompatCell[]);
    }
  }

  const buffer = await wb.__workbook.xlsx.writeBuffer();
  if (opts.type === 'base64') {
    return arrayBufferToBase64(buffer as ArrayBuffer);
  }
  return buffer as ArrayBuffer;
}

/** محلل جداول احتياطي بدون DOMParser (يعمل في Node وسطح الاختبار أيضاً) */
function regexTableToAoa(html: string): CompatCell[][] {
  const rows: CompatCell[][] = [];
  const trRe = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  let trMatch: RegExpExecArray | null;
  while ((trMatch = trRe.exec(html)) !== null) {
    const cells: CompatCell[] = [];
    const cellRe = /<(?:td|th)[^>]*>([\s\S]*?)<\/(?:td|th)>/gi;
    let cellMatch: RegExpExecArray | null;
    while ((cellMatch = cellRe.exec(trMatch[1])) !== null) {
      const text = cellMatch[1]
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&quot;/gi, '"')
        .trim();
      const numeric = text === '' ? null : Number(text.replace(/[,\s]/g, ''));
      cells.push(text !== '' && !Number.isNaN(numeric) ? numeric : text);
    }
    if (cells.length > 0) rows.push(cells);
  }
  return rows;
}

/** تحويل جدول HTML إلى مصفوفة صفوف (بديل XLSX.read للنصوص المتضمنة جداول) */
export function parseHtmlTableToAoa(html: string): CompatCell[][] {
  if (!html) return [];
  // 1) المسار الأساسي: DOMParser (المتصفح)
  if (typeof DOMParser !== 'undefined') {
    try {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const rows: CompatCell[][] = [];
      doc.querySelectorAll('table tr').forEach((tr) => {
        const cells: CompatCell[] = [];
        tr.querySelectorAll('th,td').forEach((cell) => {
          const text = (cell.textContent ?? '').trim();
          const numeric = text === '' ? null : Number(text.replace(/[,\s]/g, ''));
          cells.push(text !== '' && !Number.isNaN(numeric) ? numeric : text);
        });
        if (cells.length > 0) rows.push(cells);
      });
      if (rows.length > 0) return rows;
    } catch (err) {
      console.warn('HTML table DOM parse failed:', err);
    }
  }
  // 2) المسار الاحتياطي: تحليل نصي (Node / بيئات بدون DOMParser)
  return regexTableToAoa(html);
}
