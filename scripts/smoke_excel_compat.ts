/**
 * اختبار دخاني: بناء مصنف Excel عبر طبقة التوافق الجديدة (exceljs)
 * والتحقق من صحة الملف الناتج بفك تشفيره وقراءة محتواه.
 */
import { utils as XLSXUtils, write, parseHtmlTableToAoa } from '../utils/excelCompat';

async function main() {
  // 1) بناء مصنف بنفس نمط التطبيق (aoa + !cols + !views RTL)
  const wb = XLSXUtils.book_new();
  const summaryAoa: any[][] = [
    ['تطبيق ثـري — الملخص التنفيذي'],
    [],
    ['الرصيد الافتتاحي', 1000, 'ر.س'],
    ['إجمالي الواردات', 2500, 'ر.س'],
    ['صافي الفائض', 700, 'ر.س'],
  ];
  const ws = XLSXUtils.aoa_to_sheet(summaryAoa);
  ws['!cols'] = [{ wch: 32 }, { wch: 18 }, { wch: 10 }];
  ws['!views'] = [{ RTL: true }];
  XLSXUtils.book_append_sheet(wb, ws, 'الملخص التنفيذي');

  // ورقة باسم طويل جداً للتأكد من التطهير (>31 حرفاً)
  const ws2 = XLSXUtils.aoa_to_sheet([['أ', 1], ['ب', 2]]);
  XLSXUtils.book_append_sheet(wb, ws2, 'هذا اسم ورقة طويل جداً يجب أن يُقص إلى واحد وثلاثين حرفاً كحد أقصى حسب مواصفة Excel');

  // 2) كتابة base64 و array
  const base64 = (await write(wb, { bookType: 'xlsx', type: 'base64' })) as string;
  const arr = (await write(wb, { bookType: 'xlsx', type: 'array' })) as ArrayBuffer | Uint8Array;

  if (typeof base64 !== 'string' || base64.length < 100) throw new Error('base64 output invalid');
  // في المتصفح تعيد exceljs ArrayBuffer، وفي Node تعيد Buffer (Uint8Array) — كلاهما صالح لـ Blob
  if (!(arr instanceof ArrayBuffer) && !(arr instanceof Uint8Array)) throw new Error('array output is neither ArrayBuffer nor Uint8Array');
  if (arr.byteLength < 200) throw new Error('array output too small: ' + arr.byteLength);

  // 3) قراءة الملف مرة أخرى والتحقق من المحتوى
  const ExcelJS = (await import('exceljs')).default;
  const checkWb = new ExcelJS.Workbook();
  await checkWb.xlsx.load(arr as any);
  const sheet1 = checkWb.getWorksheet('الملخص التنفيذي');
  if (!sheet1) throw new Error('sheet "الملخص التنفيذي" not found');
  if (sheet1.getCell('A1').value !== 'تطبيق ثـري — الملخص التنفيذي') throw new Error('A1 mismatch: ' + sheet1.getCell('A1').value);
  if (sheet1.getCell('B3').value !== 1000) throw new Error('numeric cell mismatch: ' + sheet1.getCell('B3').value);
  if (sheet1.getColumn(1).width !== 32) throw new Error('column width mismatch: ' + sheet1.getColumn(1).width);
  if (sheet1.views?.[0]?.rightToLeft !== true) throw new Error('RTL view not applied');

  // 4) HTML table parsing
  const aoa = parseHtmlTableToAoa('<table><tr><td>البيان</td><td>500</td></tr><tr><td>الإجمالي</td><td>1,250</td></tr></table>');
  if (aoa.length !== 2 || aoa[0][1] !== 500 || aoa[1][1] !== 1250) throw new Error('HTML parse mismatch: ' + JSON.stringify(aoa));

  console.log('✅ SMOKE TEST PASSED: xlsx-compat workbook valid, RTL + widths + numbers + base64/array + HTML parse all OK');
}

main().catch((e) => {
  console.error('❌ SMOKE TEST FAILED:', e.message);
  process.exit(1);
});
