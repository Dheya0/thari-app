import {
  ReportBudgetSummary,
  ReportDebtItem,
  ReportGoalItem,
  ReportLedgerEntry,
  ReportModel,
  ReportType,
  ReportWalletLedgerGroup,
} from './reportTypes';

const PAGE_W = 794;
const PAGE_H = 1122;
const SCALE = 2.0; // 1588 x 2244 physical px (192 DPI crisp A4 output)

const MARGIN_X = 34;
const CONTENT_W = PAGE_W - MARGIN_X * 2; // 726px
const LEFT_X = MARGIN_X; // 34
const RIGHT_X = PAGE_W - MARGIN_X; // 760
const FOOTER_RULE_Y = 1074;
const CONTENT_BOTTOM = 1062;

const FONT_FAMILY =
  "'Tajawal', 'Readex Pro', -apple-system, 'Geeza Pro', 'SF Arabic', 'Segoe UI', Tahoma, Arial, sans-serif";

const COLORS = {
  bg: '#ffffff',
  navy: '#0f172a',
  navySoft: '#1e293b',
  slate700: '#334155',
  slate600: '#475569',
  slate500: '#64748b',
  slate300: '#cbd5e1',
  slate200: '#e2e8f0',
  slate100: '#f1f5f9',
  slate50: '#f8fafc',
  goldDark: '#92400e',
  gold: '#b45309',
  goldBright: '#d97706',
  goldLight: '#fbbf24',
  goldHeader: '#fde68a',
  amberBg: '#fffbeb',
  greenDark: '#166534',
  green: '#15803d',
  greenAccent: '#16a34a',
  greenBg: '#f0fdf4',
  greenBorder: '#bbf7d0',
  greenHeader: '#86efac',
  roseDark: '#9f1239',
  rose: '#be123c',
  roseAccent: '#e11d48',
  roseBg: '#fff1f2',
  roseBorder: '#fecdd3',
  roseHeader: '#fca5a5',
};

type DrawCmd = (ctx: CanvasRenderingContext2D) => void;

function setFont(
  ctx: CanvasRenderingContext2D,
  size: number,
  weight: 400 | 600 | 700 = 400
): void {
  ctx.font = `${weight} ${size}px ${FONT_FAMILY}`;
}

function formatNum(val?: number | null): string {
  if (val === null || val === undefined || isNaN(val)) return '0';
  return Math.round(val).toLocaleString('en-US');
}

function formatSignedNum(val?: number | null, mode: 'none' | 'plus' | 'minus' | 'auto' = 'none'): string {
  const n = val === null || val === undefined || isNaN(val) ? 0 : Math.round(val);
  const absStr = Math.abs(n).toLocaleString('en-US');
  if (mode === 'plus') return `+${absStr}`;
  if (mode === 'minus') return `-${absStr}`;
  if (mode === 'auto') {
    if (n > 0) return `+${absStr}`;
    if (n < 0) return `-${absStr}`;
    return '0';
  }
  return n < 0 ? `-${absStr}` : absStr;
}

export function normalizeReportDate(raw?: string | null): string {
  if (!raw) return '-';
  const str = String(raw).trim();
  if (!str) return '-';
  const iso = str.match(/^(\d{4}-\d{2}-\d{2})/);
  if (iso) return iso[1];
  const parsed = new Date(str);
  if (!isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, '0');
    const d = String(parsed.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  return str.slice(0, 10);
}

function isLatinToken(text: string): boolean {
  return /^[A-Za-z0-9_.,+\-%$€£¥/:() ]+$/.test(text);
}

/**
 * Wraps a symbol or Latin code in Unicode Left-to-Right Isolate (LRI/PDI)
 * so parentheses like (YER_ADEN), (USD), (+), (-), (=) never flip at the end of an RTL string.
 */
function isoParen(token: string): string {
  return `\u2066(${token})\u2069`;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function fillStrokeRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill?: string,
  stroke?: string,
  lineWidth = 1
): void {
  roundRectPath(ctx, x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

/**
 * Word-wraps Arabic or mixed text cleanly to fit maxWidth without ever overflowing.
 */
function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  rawText: string,
  maxWidth: number,
  size: number,
  weight: 400 | 600 | 700 = 400
): string[] {
  const clean = String(rawText ?? '').replace(/\s+/g, ' ').trim();
  if (!clean) return [''];

  setFont(ctx, size, weight);
  if (ctx.measureText(clean).width <= maxWidth) {
    return [clean];
  }

  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';

  const pushLongWord = (word: string) => {
    let chunk = '';
    for (const ch of word) {
      const candidate = chunk + ch;
      if (chunk && ctx.measureText(candidate).width > maxWidth) {
        lines.push(chunk);
        chunk = ch;
      } else {
        chunk = candidate;
      }
    }
    if (chunk) current = chunk;
  };

  for (const word of words) {
    if (!current) {
      if (ctx.measureText(word).width <= maxWidth) {
        current = word;
      } else {
        pushLongWord(word);
      }
    } else {
      const candidate = `${current} ${word}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = '';
        if (ctx.measureText(word).width <= maxWidth) {
          current = word;
        } else {
          pushLongWord(word);
        }
      }
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

/**
 * Draws single-line LTR text (numbers, signs, dates, codes) scaled to fit maxWidth.
 */
function drawLtrFit(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  baseSize: number,
  weight: 400 | 600 | 700,
  color: string,
  align: 'left' | 'center' | 'right' = 'right'
): void {
  let size = baseSize;
  setFont(ctx, size, weight);
  let w = ctx.measureText(text).width;
  while (w > maxWidth && size > 7.5) {
    size -= 0.5;
    setFont(ctx, size, weight);
    w = ctx.measureText(text).width;
  }

  ctx.save();
  ctx.direction = 'ltr';
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

/**
 * Draws single-line RTL text scaled to fit maxWidth.
 */
function drawRtlFit(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  baseSize: number,
  weight: 400 | 600 | 700,
  color: string,
  align: 'right' | 'center' | 'left' = 'right'
): void {
  let size = baseSize;
  setFont(ctx, size, weight);
  let w = ctx.measureText(text).width;
  while (w > maxWidth && size > 7.5) {
    size -= 0.5;
    setFont(ctx, size, weight);
    w = ctx.measureText(text).width;
  }

  ctx.save();
  ctx.direction = 'rtl';
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

/**
 * Draws multi-line RTL text vertically centered around centerY or top-aligned from topY.
 */
function drawRtlLines(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  x: number,
  startY: number,
  lineHeight: number,
  size: number,
  weight: 400 | 600 | 700,
  color: string,
  align: 'right' | 'center' | 'left' = 'right'
): void {
  ctx.save();
  setFont(ctx, size, weight);
  ctx.direction = 'rtl';
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], x, startY + i * lineHeight + lineHeight / 2);
  }
  ctx.restore();
}

/**
 * Draws a signed LTR number followed cleanly (to its left in RTL reading order)
 * by a currency label with explicit pixel spacing so signs and currency NEVER overlap.
 */
function drawAmountWithCurrency(
  ctx: CanvasRenderingContext2D,
  val: number | null | undefined,
  signMode: 'none' | 'plus' | 'minus' | 'auto',
  currencyLabel: string,
  rightEdgeX: number,
  maxWidth: number,
  centerY: number,
  baseSize: number,
  weight: 400 | 600 | 700,
  numColor: string,
  currColor?: string
): void {
  const numStr = formatSignedNum(val, signMode);
  const currStr = (currencyLabel || '').trim();
  const gap = 4.5;

  let size = baseSize;
  let currSize = Math.max(7.5, size - 1.5);
  let numW = 0;
  let currW = 0;

  const measurePair = () => {
    setFont(ctx, size, weight);
    numW = ctx.measureText(numStr).width;
    if (currStr) {
      setFont(ctx, currSize, 600);
      currW = ctx.measureText(currStr).width;
    } else {
      currW = 0;
    }
  };

  measurePair();
  while (currStr ? numW + gap + currW > maxWidth : numW > maxWidth) {
    if (size <= 7.5) break;
    size -= 0.5;
    currSize = Math.max(7.0, size - 1.5);
    measurePair();
  }

  // Draw LTR number anchored to rightEdgeX
  ctx.save();
  setFont(ctx, size, weight);
  ctx.direction = 'ltr';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = numColor;
  ctx.fillText(numStr, rightEdgeX, centerY);
  ctx.restore();

  // Draw currency symbol cleanly to the left of the number (RTL reading order: "4,801,746 ر.س")
  if (currStr) {
    ctx.save();
    setFont(ctx, currSize, 600);
    ctx.direction = isLatinToken(currStr) ? 'ltr' : 'rtl';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = currColor || numColor;
    ctx.fillText(currStr, rightEdgeX - numW - gap, centerY + 0.5);
    ctx.restore();
  }
}

/**
 * Draws a crisp LTR currency badge pill (e.g., YER_ADEN, USD, SAR) that never wraps.
 */
function drawCurrencyBadge(
  ctx: CanvasRenderingContext2D,
  code: string,
  cx: number,
  cy: number,
  maxWidth: number,
  bg = COLORS.slate100,
  border = COLORS.slate300,
  textColor = COLORS.navySoft
): void {
  const cleanCode = (code || '').trim();
  if (!cleanCode) return;

  let fontSize = 9.0;
  setFont(ctx, fontSize, 700);
  let textW = ctx.measureText(cleanCode).width;
  while (textW + 12 > maxWidth && fontSize > 7.0) {
    fontSize -= 0.5;
    setFont(ctx, fontSize, 700);
    textW = ctx.measureText(cleanCode).width;
  }

  const pillW = Math.min(maxWidth, textW + 12);
  const pillH = 18;
  fillStrokeRoundRect(ctx, cx - pillW / 2, cy - pillH / 2, pillW, pillH, 4, bg, border, 0.8);

  ctx.save();
  setFont(ctx, fontSize, 700);
  ctx.direction = 'ltr';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = textColor;
  ctx.fillText(cleanCode, cx, cy + 0.5);
  ctx.restore();
}

/**
 * Manages virtual page commands and exact Y-cursor pagination.
 */
class VirtualReportBuilder {
  pages: DrawCmd[][] = [[]];
  y = 0;
  measureCtx: CanvasRenderingContext2D;

  constructor(measureCtx: CanvasRenderingContext2D) {
    this.measureCtx = measureCtx;
    this.y = 104; // Below Page 1 Main Header
  }

  get pageIndex(): number {
    return this.pages.length - 1;
  }

  get currentPage(): DrawCmd[] {
    return this.pages[this.pages.length - 1];
  }

  add(cmd: DrawCmd): void {
    this.currentPage.push(cmd);
  }

  remainingHeight(): number {
    return CONTENT_BOTTOM - this.y;
  }

  newPage(): void {
    this.pages.push([]);
    this.y = 70; // Below Page 2+ Running Header
  }

  ensureSpace(neededHeight: number): boolean {
    if (this.y + neededHeight > CONTENT_BOTTOM) {
      this.newPage();
      return true;
    }
    return false;
  }
}

interface TableColSpec {
  width: number;
  header: string;
  headerColor?: string;
  headerAlign?: 'right' | 'center' | 'left';
}

/**
 * Draws Page 1 executive header (stamped in pass 2 once totalPages is known).
 */
function drawPage1Header(
  ctx: CanvasRenderingContext2D,
  reportTitleAr: string,
  subtitleAr: string | null,
  accountName: string,
  generatedAtAr: string,
  pageNum: number,
  totalPages: number
): void {
  // Top accent bar (navy + gold right highlight)
  ctx.fillStyle = COLORS.navy;
  ctx.fillRect(0, 0, PAGE_W, 5);
  ctx.fillStyle = COLORS.goldBright;
  ctx.fillRect(PAGE_W - 220, 0, 220, 5);

  const topY = 22;

  // Right side: Brand eyebrow + Report Title + optional subtitle
  drawRtlFit(
    ctx,
    'تطبيق ثري للإدارة المالية الذكية',
    RIGHT_X,
    topY + 10,
    470,
    11,
    700,
    COLORS.gold,
    'right'
  );
  drawRtlFit(
    ctx,
    reportTitleAr,
    RIGHT_X,
    topY + 32,
    475,
    17,
    700,
    COLORS.navy,
    'right'
  );
  if (subtitleAr) {
    drawRtlFit(
      ctx,
      subtitleAr,
      RIGHT_X,
      topY + 52,
      475,
      10,
      600,
      COLORS.slate600,
      'right'
    );
  }

  // Left side: Account & Issue Metadata Card
  const cardW = 228;
  const cardH = 60;
  fillStrokeRoundRect(ctx, LEFT_X, topY + 2, cardW, cardH, 7, COLORS.slate50, COLORS.slate300, 1);

  const cardRight = LEFT_X + cardW - 11;
  const cardInnerW = cardW - 22;
  drawRtlFit(ctx, `الحساب: ${accountName}`, cardRight, topY + 16, cardInnerW, 10.5, 700, COLORS.navy, 'right');
  drawRtlFit(ctx, `تاريخ الإصدار: ${generatedAtAr}`, cardRight, topY + 34, cardInnerW, 9.5, 400, COLORS.slate600, 'right');
  drawRtlFit(ctx, `صفحة ${pageNum} من ${totalPages}`, cardRight, topY + 50, cardInnerW, 9.5, 700, COLORS.gold, 'right');

  // Bottom solid divider
  ctx.fillStyle = COLORS.navy;
  ctx.fillRect(LEFT_X, 92, CONTENT_W, 1.8);
}

/**
 * Draws Pages 2+ clean running header (zero bullet overlap).
 */
function drawRunningHeader(
  ctx: CanvasRenderingContext2D,
  reportTitleAr: string,
  accountName: string,
  pageNum: number,
  totalPages: number
): void {
  // Subtle top bar
  ctx.fillStyle = COLORS.navy;
  ctx.fillRect(0, 0, PAGE_W, 4);
  ctx.fillStyle = COLORS.goldBright;
  ctx.fillRect(PAGE_W - 160, 0, 160, 4);

  const cy = 36;

  // Brand badge on far right
  const badgeW = 36;
  const badgeH = 20;
  fillStrokeRoundRect(ctx, RIGHT_X - badgeW, cy - badgeH / 2, badgeW, badgeH, 4, COLORS.navy);
  drawRtlFit(ctx, 'ثري', RIGHT_X - badgeW / 2, cy + 0.5, badgeW - 4, 10, 700, COLORS.goldLight, 'center');

  // Title cleanly to the left of badge with generous 10px gap
  drawRtlFit(
    ctx,
    `${reportTitleAr} (تابع)`,
    RIGHT_X - badgeW - 10,
    cy + 0.5,
    430,
    12,
    700,
    COLORS.navy,
    'right'
  );

  // Page badge on far left + Account name next to it
  const pageText = `صفحة ${pageNum} من ${totalPages}`;
  setFont(ctx, 9.5, 700);
  const pageBadgeW = Math.max(72, ctx.measureText(pageText).width + 16);
  fillStrokeRoundRect(ctx, LEFT_X, cy - 10, pageBadgeW, 20, 4, COLORS.amberBg, '#fcd34d', 0.8);
  drawRtlFit(ctx, pageText, LEFT_X + pageBadgeW / 2, cy + 0.5, pageBadgeW - 6, 9.5, 700, COLORS.goldDark, 'center');

  drawRtlFit(
    ctx,
    `الحساب: ${accountName}`,
    LEFT_X + pageBadgeW + 10,
    cy + 0.5,
    165,
    10,
    600,
    COLORS.slate600,
    'left'
  );

  // Bottom hairline
  ctx.fillStyle = COLORS.slate300;
  ctx.fillRect(LEFT_X, 55, CONTENT_W, 1.2);
}

/**
 * Draws clean page footer on every page.
 */
function drawPageFooter(
  ctx: CanvasRenderingContext2D,
  reportTitleAr: string,
  pageNum: number,
  totalPages: number
): void {
  ctx.fillStyle = COLORS.slate300;
  ctx.fillRect(LEFT_X, FOOTER_RULE_Y, CONTENT_W, 1);

  const fy = FOOTER_RULE_Y + 14;
  drawRtlFit(
    ctx,
    `تطبيق ثري للإدارة المالية الذكية  —  ${reportTitleAr}`,
    RIGHT_X,
    fy,
    540,
    9,
    600,
    COLORS.slate500,
    'right'
  );
  drawRtlFit(
    ctx,
    `صفحة ${pageNum} من ${totalPages}`,
    LEFT_X,
    fy,
    140,
    9.5,
    700,
    COLORS.navy,
    'left'
  );
}

/**
 * Computes RTL column x-bounds (right-to-left order).
 */
function computeRtlColumns(cols: TableColSpec[]): Array<{ left: number; right: number; width: number; center: number }> {
  let cursorRight = RIGHT_X;
  return cols.map((col) => {
    const right = cursorRight;
    const left = right - col.width;
    cursorRight = left;
    return { left, right, width: col.width, center: (left + right) / 2 };
  });
}

function drawTableHeaderRow(
  ctx: CanvasRenderingContext2D,
  y: number,
  cols: TableColSpec[],
  headerH = 28
): void {
  const geom = computeRtlColumns(cols);

  // Solid dark header bar
  ctx.fillStyle = COLORS.navy;
  ctx.fillRect(LEFT_X, y, CONTENT_W, headerH);

  // Gold bottom accent strip
  ctx.fillStyle = COLORS.goldBright;
  ctx.fillRect(LEFT_X, y + headerH - 2, CONTENT_W, 2);

  // Subtle vertical separators + text
  cols.forEach((col, i) => {
    const g = geom[i];
    if (i > 0) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(g.right, y, 0.75, headerH - 2);
    }
    const align = col.headerAlign || 'right';
    const textX = align === 'center' ? g.center : align === 'left' ? g.left + 8 : g.right - 8;
    drawRtlFit(
      ctx,
      col.header,
      textX,
      y + (headerH - 2) / 2 + 0.5,
      g.width - 12,
      10,
      700,
      col.headerColor || '#ffffff',
      align
    );
  });
}

function drawSectionHeading(builder: VirtualReportBuilder, title: string, subtitle?: string): void {
  builder.ensureSpace(28);
  const startY = builder.y;
  builder.add((ctx) => {
    // Gold right accent pill
    fillStrokeRoundRect(ctx, RIGHT_X - 4, startY + 2, 4, 16, 2, COLORS.goldBright);
    drawRtlFit(ctx, title, RIGHT_X - 11, startY + 10, 500, 11.5, 700, COLORS.navy, 'right');
    if (subtitle) {
      drawRtlFit(ctx, subtitle, LEFT_X, startY + 10, 220, 9.5, 600, COLORS.slate500, 'left');
    }
  });
  builder.y += 24;
}

/**
 * Scope metadata bar (Page 1, dynamic height so multi-currency lists never clip).
 */
function addScopeGrid(
  builder: VirtualReportBuilder,
  walletsScopeText: string,
  currenciesScopeText: string,
  periodText: string,
  txCountText: string
): void {
  const cols = [
    { label: 'نطاق المحافظ المشمولة', value: walletsScopeText, width: 214, color: COLORS.navy },
    { label: 'العملات المعتمدة', value: currenciesScopeText, width: 222, color: COLORS.greenDark },
    { label: 'الفترة الزمنية', value: periodText, width: 165, color: COLORS.navy },
    { label: 'إجمالي العمليات', value: txCountText, width: 125, color: COLORS.navy },
  ];

  const wrappedVals = cols.map((c) =>
    wrapTextLines(builder.measureCtx, c.value, c.width - 18, 10, 700)
  );
  const maxLines = Math.max(1, ...wrappedVals.map((l) => l.length));
  const lineH = 15;
  const boxH = Math.max(46, 26 + maxLines * lineH + 6);

  const startY = builder.y;
  builder.add((ctx) => {
    fillStrokeRoundRect(ctx, LEFT_X, startY, CONTENT_W, boxH, 6, COLORS.slate50, COLORS.slate300, 1);

    let cursorRight = RIGHT_X;
    cols.forEach((c, idx) => {
      const right = cursorRight;
      const left = right - c.width;
      cursorRight = left;

      if (idx > 0) {
        ctx.fillStyle = COLORS.slate300;
        ctx.fillRect(right, startY + 6, 0.8, boxH - 12);
      }

      drawRtlFit(ctx, c.label, right - 10, startY + 13, c.width - 18, 8.8, 700, COLORS.slate500, 'right');
      drawRtlLines(ctx, wrappedVals[idx], right - 10, startY + 23, lineH, 10, 700, c.color, 'right');
    });
  });

  builder.y += boxH + 10;
}

interface KpiCardSpec {
  label: string;
  value?: number | null;
  signMode?: 'none' | 'plus' | 'minus' | 'auto';
  currencyLabel?: string;
  customText?: string;
  bg: string;
  border: string;
  topAccent: string;
  labelColor: string;
  valueColor: string;
  currColor?: string;
}

function addKpiCardsRow(builder: VirtualReportBuilder, cards: KpiCardSpec[]): void {
  const count = cards.length;
  const gap = 8;
  const cardW = (CONTENT_W - gap * (count - 1)) / count;
  const cardH = 56;
  const startY = builder.y;

  builder.add((ctx) => {
    cards.forEach((card, i) => {
      // RTL order: index 0 is rightmost
      const x = RIGHT_X - (i + 1) * cardW - i * gap;
      fillStrokeRoundRect(ctx, x, startY, cardW, cardH, 6, card.bg, card.border, 1);

      // Crisp top accent bar
      ctx.save();
      roundRectPath(ctx, x, startY, cardW, cardH, 6);
      ctx.clip();
      ctx.fillStyle = card.topAccent;
      ctx.fillRect(x, startY, cardW, 3.5);
      ctx.restore();

      const innerRight = x + cardW - 10;
      const innerW = cardW - 20;

      drawRtlFit(ctx, card.label, innerRight, startY + 18, innerW, 9.2, 700, card.labelColor, 'right');

      if (card.customText !== undefined) {
        drawLtrFit(ctx, card.customText, innerRight, startY + 39, innerW, 13.5, 700, card.valueColor, 'right');
      } else {
        drawAmountWithCurrency(
          ctx,
          card.value,
          card.signMode || 'none',
          card.currencyLabel || '',
          innerRight,
          innerW,
          startY + 39,
          13,
          700,
          card.valueColor,
          card.currColor || card.valueColor
        );
      }
    });
  });

  builder.y += cardH + 12;
}

/**
 * Multi-Wallet Overview Summary Table (with non-wrapping YER_ADEN badge & crisp LTR amounts).
 */
function addWalletsOverviewTable(
  builder: VirtualReportBuilder,
  groups: ReportWalletLedgerGroup[]
): void {
  if (!groups || groups.length === 0) return;

  drawSectionHeading(
    builder,
    'ملخص أرصدة وحركة المحافظ المالية',
    'تفصيل كل محفظة على حدة لسهولة المراجعة'
  );

  const cols: TableColSpec[] = [
    { width: 152, header: 'اسم المحفظة', headerAlign: 'right' },
    { width: 86, header: 'العملة', headerAlign: 'center' },
    { width: 108, header: 'الرصيد الافتتاحي', headerAlign: 'right' },
    { width: 108, header: `إجمالي الوارد ${isoParen('+')}`, headerColor: COLORS.greenHeader, headerAlign: 'right' },
    { width: 108, header: `إجمالي المنصرف ${isoParen('-')}`, headerColor: COLORS.roseHeader, headerAlign: 'right' },
    { width: 112, header: `الرصيد الختامي ${isoParen('=')}`, headerColor: COLORS.goldHeader, headerAlign: 'right' },
    { width: 52, header: 'العمليات', headerAlign: 'center' },
  ];
  const geom = computeRtlColumns(cols);

  const renderHeader = () => {
    const hy = builder.y;
    builder.add((ctx) => drawTableHeaderRow(ctx, hy, cols, 26));
    builder.y += 26;
  };

  builder.ensureSpace(26 + 28);
  renderHeader();

  groups.forEach((w, rIdx) => {
    const sym = w.metadata?.symbol || w.currencyCode;
    const nameLines = wrapTextLines(builder.measureCtx, w.walletName, cols[0].width - 14, 10, 700);
    const rowH = Math.max(27, nameLines.length * 14 + 12);

    if (builder.ensureSpace(rowH)) {
      renderHeader();
    }

    const ry = builder.y;
    const isEven = rIdx % 2 === 1;
    builder.add((ctx) => {
      // Base row fill
      ctx.fillStyle = isEven ? COLORS.slate50 : COLORS.bg;
      ctx.fillRect(LEFT_X, ry, CONTENT_W, rowH);

      // Closing balance subtle amber highlight
      ctx.fillStyle = COLORS.amberBg;
      ctx.fillRect(geom[5].left, ry, geom[5].width, rowH);

      // Cell grid lines
      ctx.strokeStyle = COLORS.slate300;
      ctx.lineWidth = 0.7;
      ctx.strokeRect(LEFT_X, ry, CONTENT_W, rowH);
      for (let c = 1; c < geom.length; c++) {
        ctx.beginPath();
        ctx.moveTo(geom[c].right, ry);
        ctx.lineTo(geom[c].right, ry + rowH);
        ctx.stroke();
      }

      const cy = ry + rowH / 2;

      // Col 0: Wallet name
      const textBlockH = nameLines.length * 14;
      drawRtlLines(ctx, nameLines, geom[0].right - 8, cy - textBlockH / 2, 14, 10, 700, COLORS.navy, 'right');

      // Col 1: Currency code badge (NEVER wraps YER_ADEN!)
      drawCurrencyBadge(ctx, w.currencyCode, geom[1].center, cy, geom[1].width - 10);

      // Col 2: Opening balance
      drawAmountWithCurrency(ctx, w.openingBalance, 'none', sym, geom[2].right - 7, geom[2].width - 14, cy, 9.8, 700, COLORS.slate700, COLORS.slate500);

      // Col 3: Inflow (+)
      drawAmountWithCurrency(ctx, w.totalIncome, 'plus', sym, geom[3].right - 7, geom[3].width - 14, cy, 9.8, 700, COLORS.green, COLORS.greenDark);

      // Col 4: Outflow (-)
      drawAmountWithCurrency(ctx, w.totalExpense, 'minus', sym, geom[4].right - 7, geom[4].width - 14, cy, 9.8, 700, COLORS.rose, COLORS.roseDark);

      // Col 5: Closing balance
      drawAmountWithCurrency(ctx, w.closingBalance, 'none', sym, geom[5].right - 7, geom[5].width - 14, cy, 10, 700, COLORS.navy, COLORS.goldDark);

      // Col 6: Tx count
      drawLtrFit(ctx, String(w.transactions.length), geom[6].center, cy, geom[6].width - 8, 10, 700, COLORS.slate600, 'center');
    });

    builder.y += rowH;
  });

  builder.y += 12;
}

/**
 * Draws the 5-compartment Wallet Statement Banner (never breaks parentheses or collides).
 */
function drawWalletBanner(
  ctx: CanvasRenderingContext2D,
  y: number,
  wGroup: ReportWalletLedgerGroup,
  isContinuation: boolean
): void {
  const bannerH = 48;
  const sym = wGroup.metadata?.symbol || wGroup.currencyCode;
  const widths = [238, 120, 120, 120, 128]; // sums to 726

  let cursorRight = RIGHT_X;
  const boxes = widths.map((w) => {
    const right = cursorRight;
    const left = right - w;
    cursorRight = left;
    return { left, right, width: w };
  });

  // Outer card background
  fillStrokeRoundRect(ctx, LEFT_X, y, CONTENT_W, bannerH, 5, COLORS.slate100, '#94a3b8', 1.1);

  // Clip rounded corners for inner colored compartments
  ctx.save();
  roundRectPath(ctx, LEFT_X, y, CONTENT_W, bannerH, 5);
  ctx.clip();

  // Compartment 0 (rightmost): Wallet Identity
  ctx.fillStyle = COLORS.slate200;
  ctx.fillRect(boxes[0].left, y, boxes[0].width, bannerH);

  // Compartment 4 (leftmost): Closing Balance Amber
  ctx.fillStyle = COLORS.amberBg;
  ctx.fillRect(boxes[4].left, y, boxes[4].width, bannerH);

  ctx.restore();

  // Re-stroke clean outer border + inner dividers
  fillStrokeRoundRect(ctx, LEFT_X, y, CONTENT_W, bannerH, 5, undefined, '#94a3b8', 1.1);
  ctx.strokeStyle = COLORS.slate300;
  ctx.lineWidth = 0.8;
  for (let i = 1; i < boxes.length; i++) {
    ctx.beginPath();
    ctx.moveTo(boxes[i].right, y);
    ctx.lineTo(boxes[i].right, y + bannerH);
    ctx.stroke();
  }

  // Compartment 0 content: Top label + Currency Pill on left, Wallet Name + tx count below
  const idBox = boxes[0];
  const pillW = Math.min(72, Math.max(46, wGroup.currencyCode.length * 6.5 + 14));
  drawCurrencyBadge(
    ctx,
    wGroup.currencyCode,
    idBox.left + 8 + pillW / 2,
    y + 15,
    pillW,
    '#ffffff',
    '#94a3b8',
    COLORS.navy
  );

  const labelText = isContinuation
    ? 'تابع كشف حساب المحفظة'
    : `كشف حساب محفظة  (${wGroup.transactions.length} عملية)`;
  drawRtlFit(
    ctx,
    labelText,
    idBox.right - 9,
    y + 15,
    idBox.width - pillW - 22,
    8.5,
    700,
    isContinuation ? COLORS.gold : COLORS.slate600,
    'right'
  );

  drawRtlFit(
    ctx,
    wGroup.walletName,
    idBox.right - 9,
    y + 34,
    idBox.width - 18,
    11.5,
    700,
    COLORS.navy,
    'right'
  );

  // Compartments 1..4: Opening, Inflow, Outflow, Closing
  const metrics: Array<{
    boxIdx: number;
    label: string;
    labelColor: string;
    val: number;
    sign: 'none' | 'plus' | 'minus';
    valColor: string;
    currColor: string;
  }> = [
    { boxIdx: 1, label: 'الرصيد الافتتاحي', labelColor: COLORS.slate500, val: wGroup.openingBalance, sign: 'none', valColor: COLORS.navy, currColor: COLORS.slate600 },
    { boxIdx: 2, label: `إجمالي الوارد ${isoParen('+')}`, labelColor: COLORS.greenDark, val: wGroup.totalIncome, sign: 'plus', valColor: COLORS.green, currColor: COLORS.greenDark },
    { boxIdx: 3, label: `إجمالي المنصرف ${isoParen('-')}`, labelColor: COLORS.roseDark, val: wGroup.totalExpense, sign: 'minus', valColor: COLORS.rose, currColor: COLORS.roseDark },
    { boxIdx: 4, label: `الرصيد الختامي ${isoParen('=')}`, labelColor: COLORS.goldDark, val: wGroup.closingBalance, sign: 'none', valColor: COLORS.navy, currColor: COLORS.goldDark },
  ];

  metrics.forEach((m) => {
    const b = boxes[m.boxIdx];
    drawRtlFit(ctx, m.label, b.right - 8, y + 14, b.width - 14, 8.5, 700, m.labelColor, 'right');
    drawAmountWithCurrency(ctx, m.val, m.sign, sym, b.right - 8, b.width - 14, y + 34, 10.5, 700, m.valColor, m.currColor);
  });
}

/**
 * Adds a complete, dynamically paginated Wallet Ledger Section with strict integer row indices.
 */
function addWalletLedgerSection(
  builder: VirtualReportBuilder,
  wGroup: ReportWalletLedgerGroup
): void {
  const sym = wGroup.metadata?.symbol || wGroup.currencyCode;
  const cols: TableColSpec[] = [
    { width: 34, header: 'م', headerAlign: 'center' },
    { width: 82, header: 'التاريخ', headerAlign: 'center' },
    { width: 242, header: 'البيان وتفاصيل العملية', headerAlign: 'right' },
    { width: 98, header: 'التصنيف', headerAlign: 'right' },
    { width: 86, header: `منصرف ${isoParen('-')}`, headerColor: COLORS.roseHeader, headerAlign: 'right' },
    { width: 86, header: `وارد ${isoParen('+')}`, headerColor: COLORS.greenHeader, headerAlign: 'right' },
    { width: 98, header: `الرصيد ${isLatinToken(sym) ? isoParen(sym) : `(${sym})`}`, headerColor: COLORS.goldHeader, headerAlign: 'right' },
  ];
  const geom = computeRtlColumns(cols);

  const bannerH = 48;
  const headerH = 26;
  const txs = wGroup.transactions || [];

  // Ensure banner + table header + at least 2 rows (or empty placeholder) fit on current page
  const minInitialBlock = bannerH + 4 + headerH + (txs.length > 0 ? 58 : 34);
  builder.ensureSpace(minInitialBlock);

  const renderBannerAndHeader = (isContinuation: boolean) => {
    const by = builder.y;
    builder.add((ctx) => {
      drawWalletBanner(ctx, by, wGroup, isContinuation);
      drawTableHeaderRow(ctx, by + bannerH + 4, cols, headerH);
    });
    builder.y += bannerH + 4 + headerH;
  };

  renderBannerAndHeader(false);

  if (txs.length === 0) {
    const ry = builder.y;
    const emptyH = 34;
    builder.add((ctx) => {
      ctx.fillStyle = COLORS.slate50;
      ctx.fillRect(LEFT_X, ry, CONTENT_W, emptyH);
      ctx.strokeStyle = COLORS.slate300;
      ctx.lineWidth = 0.7;
      ctx.strokeRect(LEFT_X, ry, CONTENT_W, emptyH);
      drawRtlFit(
        ctx,
        'لا توجد عمليات مسجلة في هذه المحفظة خلال الفترة المحددة',
        LEFT_X + CONTENT_W / 2,
        ry + emptyH / 2,
        CONTENT_W - 24,
        10,
        600,
        COLORS.slate500,
        'center'
      );
    });
    builder.y += emptyH + 14;
    return;
  }

  txs.forEach((tx: ReportLedgerEntry, idx: number) => {
    const rowNumber = idx + 1; // Strictly integer 1, 2, 3, ... (NEVER fractional!)
    const cleanDate = normalizeReportDate(tx.date);
    const descText = (tx.note || tx.categoryName || '-').trim();
    const convText = (tx.conversionNote || '').trim();
    const catText = (tx.categoryName || '-').trim();

    const descLines = wrapTextLines(builder.measureCtx, descText, cols[2].width - 16, 10, 600);
    const convLines = convText
      ? wrapTextLines(builder.measureCtx, convText, cols[2].width - 16, 8.5, 600)
      : [];
    const catLines = wrapTextLines(builder.measureCtx, catText, cols[3].width - 14, 9.5, 600);

    const descBlockH = descLines.length * 14.5 + (convLines.length > 0 ? convLines.length * 12.5 + 3 : 0);
    const catBlockH = catLines.length * 13.5;
    const rowH = Math.max(27, Math.ceil(Math.max(descBlockH, catBlockH)) + 12);

    if (builder.ensureSpace(rowH)) {
      renderBannerAndHeader(true);
    }

    const isInflow = tx.walletEntryDirection
      ? tx.walletEntryDirection === 'inflow'
      : tx.type === 'income';
    const isOutflow = !isInflow;
    const effectiveBal =
      tx.walletRunningBalance !== undefined
        ? tx.walletRunningBalance
        : tx.currencyRunningBalance !== undefined
          ? tx.currencyRunningBalance
          : tx.runningBalance;

    const ry = builder.y;
    const isEven = idx % 2 === 1;

    builder.add((ctx) => {
      // Zebra row background
      ctx.fillStyle = isEven ? COLORS.slate50 : COLORS.bg;
      ctx.fillRect(LEFT_X, ry, CONTENT_W, rowH);

      // Running balance warm tint
      ctx.fillStyle = COLORS.amberBg;
      ctx.fillRect(geom[6].left, ry, geom[6].width, rowH);

      // Crisp cell borders
      ctx.strokeStyle = COLORS.slate300;
      ctx.lineWidth = 0.65;
      ctx.strokeRect(LEFT_X, ry, CONTENT_W, rowH);
      for (let c = 1; c < geom.length; c++) {
        ctx.beginPath();
        ctx.moveTo(geom[c].right, ry);
        ctx.lineTo(geom[c].right, ry + rowH);
        ctx.stroke();
      }

      const cy = ry + rowH / 2;

      // Col 0: Integer Index
      drawLtrFit(ctx, String(rowNumber), geom[0].center, cy, geom[0].width - 6, 9.5, 700, COLORS.slate600, 'center');

      // Col 1: Normalized YYYY-MM-DD Date (strictly LTR, never overflows)
      drawLtrFit(ctx, cleanDate, geom[1].center, cy, geom[1].width - 8, 9.5, 600, COLORS.navySoft, 'center');

      // Col 2: Description + optional conversion note
      const descStartY = cy - descBlockH / 2;
      drawRtlLines(ctx, descLines, geom[2].right - 8, descStartY, 14.5, 10, 600, COLORS.navy, 'right');
      if (convLines.length > 0) {
        drawRtlLines(
          ctx,
          convLines,
          geom[2].right - 8,
          descStartY + descLines.length * 14.5 + 2,
          12.5,
          8.5,
          600,
          COLORS.gold,
          'right'
        );
      }

      // Col 3: Category
      drawRtlLines(ctx, catLines, geom[3].right - 7, cy - catBlockH / 2, 13.5, 9.5, 600, COLORS.slate700, 'right');

      // Col 4: Outflow (-) strictly LTR
      if (isOutflow) {
        drawLtrFit(
          ctx,
          formatSignedNum(tx.originalAmount, 'minus'),
          geom[4].right - 7,
          cy,
          geom[4].width - 14,
          10,
          700,
          COLORS.rose,
          'right'
        );
      } else {
        drawLtrFit(ctx, '—', geom[4].center, cy, geom[4].width - 8, 9.5, 400, COLORS.slate300, 'center');
      }

      // Col 5: Inflow (+) strictly LTR
      if (isInflow) {
        drawLtrFit(
          ctx,
          formatSignedNum(tx.originalAmount, 'plus'),
          geom[5].right - 7,
          cy,
          geom[5].width - 14,
          10,
          700,
          COLORS.green,
          'right'
        );
      } else {
        drawLtrFit(ctx, '—', geom[5].center, cy, geom[5].width - 8, 9.5, 400, COLORS.slate300, 'center');
      }

      // Col 6: Running Balance strictly LTR
      if (effectiveBal !== undefined) {
        drawLtrFit(
          ctx,
          formatSignedNum(effectiveBal, 'none'),
          geom[6].right - 7,
          cy,
          geom[6].width - 14,
          10,
          700,
          effectiveBal < 0 ? COLORS.rose : COLORS.navy,
          'right'
        );
      } else {
        drawLtrFit(ctx, '—', geom[6].center, cy, geom[6].width - 8, 9.5, 400, COLORS.slate500, 'center');
      }
    });

    builder.y += rowH;
  });

  builder.y += 14;
}

/**
 * Generic simple table helper for Budgets, Debts, Goals, Currencies, and Top Categories.
 */
interface SimpleCell {
  text: string;
  align?: 'right' | 'center' | 'left';
  dir?: 'rtl' | 'ltr';
  color?: string;
  weight?: 400 | 600 | 700;
  bg?: string;
  isBadge?: boolean;
  amountSpec?: {
    value: number;
    signMode?: 'none' | 'plus' | 'minus' | 'auto';
    currencyLabel: string;
    currColor?: string;
  };
}

function addGenericTable(
  builder: VirtualReportBuilder,
  cols: TableColSpec[],
  rows: SimpleCell[][],
  emptyText: string
): void {
  const geom = computeRtlColumns(cols);

  const renderHeader = () => {
    const hy = builder.y;
    builder.add((ctx) => drawTableHeaderRow(ctx, hy, cols, 26));
    builder.y += 26;
  };

  builder.ensureSpace(26 + 30);
  renderHeader();

  if (rows.length === 0) {
    const ry = builder.y;
    const emptyH = 34;
    builder.add((ctx) => {
      ctx.fillStyle = COLORS.slate50;
      ctx.fillRect(LEFT_X, ry, CONTENT_W, emptyH);
      ctx.strokeStyle = COLORS.slate300;
      ctx.lineWidth = 0.7;
      ctx.strokeRect(LEFT_X, ry, CONTENT_W, emptyH);
      drawRtlFit(ctx, emptyText, LEFT_X + CONTENT_W / 2, ry + emptyH / 2, CONTENT_W - 24, 10, 600, COLORS.slate500, 'center');
    });
    builder.y += emptyH + 12;
    return;
  }

  rows.forEach((cells, rIdx) => {
    // Measure wrapped height for RTL multi-line cells
    const wrappedPerCell = cells.map((cell, cIdx) => {
      if (cell.amountSpec || cell.isBadge || cell.dir === 'ltr') return null;
      return wrapTextLines(builder.measureCtx, cell.text, cols[cIdx].width - 14, 9.8, cell.weight || 600);
    });

    const maxLines = Math.max(1, ...wrappedPerCell.map((w) => (w ? w.length : 1)));
    const rowH = Math.max(27, maxLines * 14 + 12);

    if (builder.ensureSpace(rowH)) {
      renderHeader();
    }

    const ry = builder.y;
    const isEven = rIdx % 2 === 1;

    builder.add((ctx) => {
      ctx.fillStyle = isEven ? COLORS.slate50 : COLORS.bg;
      ctx.fillRect(LEFT_X, ry, CONTENT_W, rowH);

      cells.forEach((cell, cIdx) => {
        if (cell.bg) {
          ctx.fillStyle = cell.bg;
          ctx.fillRect(geom[cIdx].left, ry, geom[cIdx].width, rowH);
        }
      });

      ctx.strokeStyle = COLORS.slate300;
      ctx.lineWidth = 0.65;
      ctx.strokeRect(LEFT_X, ry, CONTENT_W, rowH);
      for (let c = 1; c < geom.length; c++) {
        ctx.beginPath();
        ctx.moveTo(geom[c].right, ry);
        ctx.lineTo(geom[c].right, ry + rowH);
        ctx.stroke();
      }

      const cy = ry + rowH / 2;

      cells.forEach((cell, cIdx) => {
        const g = geom[cIdx];
        if (cell.isBadge) {
          drawCurrencyBadge(ctx, cell.text, g.center, cy, g.width - 10);
          return;
        }
        if (cell.amountSpec) {
          drawAmountWithCurrency(
            ctx,
            cell.amountSpec.value,
            cell.amountSpec.signMode || 'none',
            cell.amountSpec.currencyLabel,
            g.right - 7,
            g.width - 14,
            cy,
            9.8,
            cell.weight || 700,
            cell.color || COLORS.navy,
            cell.amountSpec.currColor || COLORS.slate500
          );
          return;
        }
        const align = cell.align || 'right';
        if (cell.dir === 'ltr') {
          const x = align === 'center' ? g.center : align === 'left' ? g.left + 7 : g.right - 7;
          drawLtrFit(ctx, cell.text, x, cy, g.width - 14, 9.8, cell.weight || 700, cell.color || COLORS.navy, align);
          return;
        }
        const lines = wrappedPerCell[cIdx] || [cell.text];
        const blockH = lines.length * 14;
        const x = align === 'center' ? g.center : align === 'left' ? g.left + 7 : g.right - 7;
        drawRtlLines(ctx, lines, x, cy - blockH / 2, 14, 9.8, cell.weight || 600, cell.color || COLORS.navy, align);
      });
    });

    builder.y += rowH;
  });

  builder.y += 12;
}

/**
 * Generates a razor-sharp, 100% native-Arabic A4 PDF Blob directly via HTML5 Canvas 2D + jsPDF.
 * Eliminates html2canvas RTL word-squishing, BiDi sign overlap, ISO timestamp leaks, and fractional row indices.
 */
export async function renderReportToPdfBlob(model: ReportModel): Promise<Blob> {
  // Wait for webfonts with a short timeout so offline mobile devices never hang
  if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 1200)),
      ]);
    } catch {
      // Ignore font loading errors offline; native Arabic system fonts take over seamlessly
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(PAGE_W * SCALE);
  canvas.height = Math.round(PAGE_H * SCALE);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable for PDF generation');
  }

  // Prepare scratch measurement scale
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);

  const {
    metadata,
    reportType,
    account,
    scope,
    kpis,
    currencyBreakdown = [],
    expenseCategories = [],
    walletLedgers = [],
    transactions = [],
    budgets = [],
    debts,
    goals,
  } = model;

  const baseSymbol = scope.baseCurrency?.symbol || 'SAR';
  const baseCode = scope.baseCurrency?.code || 'SAR';

  const typeTitles: Record<ReportType, string> = {
    summary: 'الملخص المالي التنفيذي الشامل',
    detailed: 'كشف حساب العمليات والقيود التفصيلي',
    category: 'تقرير الميزانية ومطابقة الإنفاق الفعلي',
    wealth: 'تقرير صافي الثروة وتوزيع المحافظ والعملات',
    debts: 'كشف الديون والالتزامات المالية',
    savings_goals: 'تقرير الأهداف المالية ومتابعة المدخرات',
  };

  const reportTitleAr = typeTitles[reportType] || typeTitles.summary;
  const subtitleAr =
    reportType === 'detailed' && walletLedgers.length > 1
      ? 'مقسم حسب المحافظ المالية لسهولة المراجعة والتدقيق'
      : null;

  const periodText =
    scope.periodLabelAr ||
    (scope.startDate && scope.endDate
      ? `من ${normalizeReportDate(scope.startDate)} إلى ${normalizeReportDate(scope.endDate)}`
      : 'كافة الفترات المسجلة');

  const walletsScopeText =
    scope.selectedWallets && scope.selectedWallets.length > 0
      ? scope.isAllWallets
        ? `كافة المحافظ المالية (${scope.selectedWallets.length} محافظ)`
        : scope.selectedWallets.map((w) => w.name).join(' ، ')
      : scope.walletNameAr || 'كافة المحافظ المالية';

  const currenciesScopeText =
    scope.currenciesInScope && scope.currenciesInScope.length > 0
      ? scope.currenciesInScope.map((c) => `${c.nameAr} ${isoParen(c.code)}`).join(' ، ')
      : baseCode;

  const builder = new VirtualReportBuilder(ctx);

  // Page 1 Scope Grid (present on all report types)
  addScopeGrid(
    builder,
    walletsScopeText,
    currenciesScopeText,
    periodText,
    `${transactions.length} عملية مسجلة`
  );

  // ==========================================
  // 1. Detailed Ledger Report (Wallet-by-Wallet)
  // ==========================================
  if (reportType === 'detailed') {
    addKpiCardsRow(builder, [
      {
        label: 'الرصيد الافتتاحي العام',
        value: kpis.openingBalance,
        signMode: 'none',
        currencyLabel: baseSymbol,
        bg: COLORS.slate50,
        border: COLORS.slate300,
        topAccent: COLORS.goldBright,
        labelColor: COLORS.slate600,
        valueColor: COLORS.navy,
        currColor: COLORS.slate500,
      },
      {
        label: 'إجمالي المقبوضات (الوارد)',
        value: kpis.totalIncome,
        signMode: 'plus',
        currencyLabel: baseSymbol,
        bg: COLORS.greenBg,
        border: COLORS.greenBorder,
        topAccent: COLORS.greenAccent,
        labelColor: COLORS.greenDark,
        valueColor: COLORS.green,
        currColor: COLORS.greenDark,
      },
      {
        label: 'إجمالي المنصرفات (الصادر)',
        value: kpis.totalExpense,
        signMode: 'minus',
        currencyLabel: baseSymbol,
        bg: COLORS.roseBg,
        border: COLORS.roseBorder,
        topAccent: COLORS.roseAccent,
        labelColor: COLORS.roseDark,
        valueColor: COLORS.rose,
        currColor: COLORS.roseDark,
      },
      {
        label: 'الرصيد الختامي الموحد',
        value: kpis.closingBalance,
        signMode: 'none',
        currencyLabel: baseSymbol,
        bg: COLORS.navy,
        border: COLORS.navy,
        topAccent: COLORS.goldLight,
        labelColor: '#cbd5e1',
        valueColor: COLORS.goldLight,
        currColor: '#fde68a',
      },
    ]);

    const effectiveWalletGroups: ReportWalletLedgerGroup[] =
      walletLedgers && walletLedgers.length > 0
        ? walletLedgers
        : [
            {
              walletId: 'all',
              walletName: scope.walletNameAr || 'كافة المحافظ',
              walletColor: COLORS.goldBright,
              currencyCode: baseCode,
              metadata: scope.baseCurrency,
              openingBalance: kpis.openingBalance,
              totalIncome: kpis.totalIncome,
              totalExpense: kpis.totalExpense,
              netAmount: kpis.netSavings,
              closingBalance: kpis.closingBalance,
              convertedClosingToBase: kpis.closingBalance,
              transactions,
            },
          ];

    if (effectiveWalletGroups.length > 1) {
      addWalletsOverviewTable(builder, effectiveWalletGroups);
    }

    effectiveWalletGroups.forEach((wGroup) => {
      addWalletLedgerSection(builder, wGroup);
    });
  }

  // ==========================================
  // 2. Budget & Category Performance Report
  // ==========================================
  else if (reportType === 'category') {
    const budgetList: ReportBudgetSummary[] = budgets || [];
    const totalBudgeted = budgetList.reduce((sum, b) => sum + (b.budgetAmount || 0), 0);
    const totalRemaining = budgetList.reduce((sum, b) => sum + (b.remainingAmount || 0), 0);
    const utilization = totalBudgeted > 0 ? (kpis.totalExpense / totalBudgeted) * 100 : 0;

    addKpiCardsRow(builder, [
      {
        label: 'الميزانية المعتمدة',
        value: totalBudgeted,
        currencyLabel: baseSymbol,
        bg: COLORS.slate50,
        border: COLORS.slate300,
        topAccent: COLORS.goldBright,
        labelColor: COLORS.slate600,
        valueColor: COLORS.navy,
        currColor: COLORS.slate500,
      },
      {
        label: 'الإنفاق الفعلي',
        value: kpis.totalExpense,
        signMode: 'minus',
        currencyLabel: baseSymbol,
        bg: COLORS.roseBg,
        border: COLORS.roseBorder,
        topAccent: COLORS.roseAccent,
        labelColor: COLORS.roseDark,
        valueColor: COLORS.rose,
        currColor: COLORS.roseDark,
      },
      {
        label: 'المتبقي من الميزانية',
        value: totalRemaining,
        currencyLabel: baseSymbol,
        bg: COLORS.greenBg,
        border: COLORS.greenBorder,
        topAccent: COLORS.greenAccent,
        labelColor: COLORS.greenDark,
        valueColor: totalRemaining < 0 ? COLORS.rose : COLORS.green,
        currColor: COLORS.greenDark,
      },
      {
        label: 'نسبة الاستهلاك',
        customText: `${utilization.toFixed(1)}%`,
        bg: COLORS.navy,
        border: COLORS.navy,
        topAccent: COLORS.goldLight,
        labelColor: '#cbd5e1',
        valueColor: COLORS.goldLight,
      },
    ]);

    drawSectionHeading(builder, 'جدول مطابقة الميزانيات والإنفاق الفعلي');
    addGenericTable(
      builder,
      [
        { width: 176, header: 'التصنيف المالي', headerAlign: 'right' },
        { width: 122, header: 'الميزانية المعتمدة', headerAlign: 'right' },
        { width: 122, header: 'الإنفاق الفعلي', headerColor: COLORS.roseHeader, headerAlign: 'right' },
        { width: 122, header: 'المتبقي', headerColor: COLORS.greenHeader, headerAlign: 'right' },
        { width: 82, header: 'الاستهلاك', headerAlign: 'center' },
        { width: 102, header: 'الحالة', headerAlign: 'center' },
      ],
      budgetList.map((b) => [
        { text: b.categoryName, weight: 700 },
        { text: '', amountSpec: { value: b.budgetAmount, currencyLabel: baseSymbol } },
        { text: '', color: COLORS.rose, amountSpec: { value: b.spentAmount, currencyLabel: baseSymbol, currColor: COLORS.roseDark } },
        {
          text: '',
          color: b.remainingAmount < 0 ? COLORS.rose : COLORS.green,
          amountSpec: { value: b.remainingAmount, currencyLabel: baseSymbol, currColor: COLORS.slate500 },
        },
        { text: `${b.percentageUsed.toFixed(1)}%`, dir: 'ltr', align: 'center', weight: 700 },
        { text: b.statusLabelAr, align: 'center', weight: 700, color: b.isOverBudget ? COLORS.rose : COLORS.green },
      ]),
      'لا توجد ميزانيات مسجلة'
    );
  }

  // ==========================================
  // 3. Debts & Liabilities Statement
  // ==========================================
  else if (reportType === 'debts') {
    const debtItems: ReportDebtItem[] = debts?.items || [];

    addKpiCardsRow(builder, [
      {
        label: 'مستحقات لك (ديون لي)',
        value: debts?.totalReceivable || 0,
        signMode: 'plus',
        currencyLabel: baseSymbol,
        bg: COLORS.greenBg,
        border: COLORS.greenBorder,
        topAccent: COLORS.greenAccent,
        labelColor: COLORS.greenDark,
        valueColor: COLORS.green,
        currColor: COLORS.greenDark,
      },
      {
        label: 'التزامات عليك (ديون علي)',
        value: debts?.totalPayable || 0,
        signMode: 'minus',
        currencyLabel: baseSymbol,
        bg: COLORS.roseBg,
        border: COLORS.roseBorder,
        topAccent: COLORS.roseAccent,
        labelColor: COLORS.roseDark,
        valueColor: COLORS.rose,
        currColor: COLORS.roseDark,
      },
      {
        label: 'صافي موقف الديون',
        value: debts?.netDebtPosition || 0,
        currencyLabel: baseSymbol,
        bg: COLORS.navy,
        border: COLORS.navy,
        topAccent: COLORS.goldLight,
        labelColor: '#cbd5e1',
        valueColor: COLORS.goldLight,
        currColor: '#fde68a',
      },
    ]);

    drawSectionHeading(builder, 'كشف تفصيلي بالديون والالتزامات المالية');
    addGenericTable(
      builder,
      [
        { width: 146, header: 'الطرف / الاسم', headerAlign: 'right' },
        { width: 92, header: 'نوع الدين', headerAlign: 'center' },
        { width: 112, header: 'المبلغ الأصلي', headerAlign: 'right' },
        { width: 108, header: 'المسدد', headerColor: COLORS.greenHeader, headerAlign: 'right' },
        { width: 112, header: 'المتبقي', headerColor: COLORS.roseHeader, headerAlign: 'right' },
        { width: 82, header: 'الاستحقاق', headerAlign: 'center' },
        { width: 74, header: 'الحالة', headerAlign: 'center' },
      ],
      debtItems.map((d) => [
        { text: d.personName, weight: 700 },
        { text: d.typeLabelAr, align: 'center', weight: 700, color: d.type === 'to_me' ? COLORS.green : COLORS.rose },
        { text: '', amountSpec: { value: d.originalAmount, currencyLabel: d.currency } },
        { text: '', color: COLORS.green, amountSpec: { value: d.paidAmount, currencyLabel: d.currency, currColor: COLORS.greenDark } },
        { text: '', color: COLORS.rose, amountSpec: { value: d.remainingAmount, currencyLabel: d.currency, currColor: COLORS.roseDark } },
        { text: normalizeReportDate(d.dueDate), dir: 'ltr', align: 'center', weight: 600, color: COLORS.slate700 },
        { text: d.statusLabelAr, align: 'center', weight: 700 },
      ]),
      'لا توجد ديون مسجلة'
    );
  }

  // ==========================================
  // 4. Savings Goals Progress Report
  // ==========================================
  else if (reportType === 'savings_goals') {
    const goalItems: ReportGoalItem[] = goals?.items || [];

    addKpiCardsRow(builder, [
      {
        label: 'إجمالي المدخر الفعلي',
        value: goals?.totalSavedAmount || 0,
        currencyLabel: baseSymbol,
        bg: COLORS.greenBg,
        border: COLORS.greenBorder,
        topAccent: COLORS.greenAccent,
        labelColor: COLORS.greenDark,
        valueColor: COLORS.green,
        currColor: COLORS.greenDark,
      },
      {
        label: 'إجمالي المستهدف المالي',
        value: goals?.totalTargetAmount || 0,
        currencyLabel: baseSymbol,
        bg: COLORS.slate50,
        border: COLORS.slate300,
        topAccent: COLORS.goldBright,
        labelColor: COLORS.slate600,
        valueColor: COLORS.navy,
        currColor: COLORS.slate500,
      },
      {
        label: 'نسبة الإنجاز العامة',
        customText: `${(goals?.overallProgressPercent || 0).toFixed(1)}%`,
        bg: COLORS.navy,
        border: COLORS.navy,
        topAccent: COLORS.goldLight,
        labelColor: '#cbd5e1',
        valueColor: COLORS.goldLight,
      },
    ]);

    drawSectionHeading(builder, 'تفاصيل الأهداف المالية ومتابعة الإنجاز');
    addGenericTable(
      builder,
      [
        { width: 162, header: 'اسم الهدف المالي', headerAlign: 'right' },
        { width: 112, header: 'المستهدف', headerAlign: 'right' },
        { width: 112, header: 'المدخر الحالي', headerColor: COLORS.greenHeader, headerAlign: 'right' },
        { width: 112, header: 'المتبقي', headerAlign: 'right' },
        { width: 70, header: 'الإنجاز', headerAlign: 'center' },
        { width: 82, header: 'التاريخ', headerAlign: 'center' },
        { width: 76, header: 'الحالة', headerAlign: 'center' },
      ],
      goalItems.map((g) => [
        { text: g.name, weight: 700 },
        { text: '', amountSpec: { value: g.convertedTarget, currencyLabel: baseSymbol } },
        { text: '', color: COLORS.green, amountSpec: { value: g.convertedCurrent, currencyLabel: baseSymbol, currColor: COLORS.greenDark } },
        { text: '', amountSpec: { value: g.remainingAmount, currencyLabel: baseSymbol } },
        { text: `${g.progressPercent.toFixed(1)}%`, dir: 'ltr', align: 'center', weight: 700 },
        { text: normalizeReportDate(g.deadline), dir: 'ltr', align: 'center', weight: 600, color: COLORS.slate700 },
        { text: g.isCompleted ? 'مكتمل' : 'قيد الإنجاز', align: 'center', weight: 700, color: g.isCompleted ? COLORS.green : COLORS.gold },
      ]),
      'لا توجد أهداف مسجلة'
    );
  }

  // ==========================================
  // 5. Wealth & Multi-Currency Portfolio
  // ==========================================
  else if (reportType === 'wealth') {
    addKpiCardsRow(builder, [
      {
        label: 'الرصيد الافتتاحي العام',
        value: kpis.openingBalance,
        currencyLabel: baseSymbol,
        bg: COLORS.slate50,
        border: COLORS.slate300,
        topAccent: COLORS.goldBright,
        labelColor: COLORS.slate600,
        valueColor: COLORS.navy,
        currColor: COLORS.slate500,
      },
      {
        label: 'إجمالي المقبوضات (الوارد)',
        value: kpis.totalIncome,
        signMode: 'plus',
        currencyLabel: baseSymbol,
        bg: COLORS.greenBg,
        border: COLORS.greenBorder,
        topAccent: COLORS.greenAccent,
        labelColor: COLORS.greenDark,
        valueColor: COLORS.green,
        currColor: COLORS.greenDark,
      },
      {
        label: 'إجمالي المنصرفات (الصادر)',
        value: kpis.totalExpense,
        signMode: 'minus',
        currencyLabel: baseSymbol,
        bg: COLORS.roseBg,
        border: COLORS.roseBorder,
        topAccent: COLORS.roseAccent,
        labelColor: COLORS.roseDark,
        valueColor: COLORS.rose,
        currColor: COLORS.roseDark,
      },
      {
        label: 'الرصيد الختامي الموحد',
        value: kpis.closingBalance,
        currencyLabel: baseSymbol,
        bg: COLORS.navy,
        border: COLORS.navy,
        topAccent: COLORS.goldLight,
        labelColor: '#cbd5e1',
        valueColor: COLORS.goldLight,
        currColor: '#fde68a',
      },
    ]);

    addWalletsOverviewTable(builder, walletLedgers);

    drawSectionHeading(builder, 'توزيع السيولة والأرصدة حسب العملات');
    addGenericTable(
      builder,
      [
        { width: 152, header: 'العملة', headerAlign: 'right' },
        { width: 86, header: 'الرمز', headerAlign: 'center' },
        { width: 96, header: 'الافتتاحي', headerAlign: 'right' },
        { width: 96, header: 'الوارد (+)', headerColor: COLORS.greenHeader, headerAlign: 'right' },
        { width: 96, header: 'المنصرف (-)', headerColor: COLORS.roseHeader, headerAlign: 'right' },
        { width: 100, header: 'الختامي', headerColor: COLORS.goldHeader, headerAlign: 'right' },
        { width: 100, header: `المعادل (${baseSymbol})`, headerAlign: 'right' },
      ],
      currencyBreakdown.map((cb) => [
        { text: cb.metadata?.nameAr || cb.code, weight: 700 },
        { text: cb.code, isBadge: true },
        { text: formatSignedNum(cb.openingBalance, 'none'), dir: 'ltr', align: 'right', weight: 600 },
        { text: formatSignedNum(cb.income, 'plus'), dir: 'ltr', align: 'right', weight: 700, color: COLORS.green },
        { text: formatSignedNum(cb.expense, 'minus'), dir: 'ltr', align: 'right', weight: 700, color: COLORS.rose },
        { text: formatSignedNum(cb.closingBalance, 'none'), dir: 'ltr', align: 'right', weight: 700, bg: COLORS.amberBg },
        { text: formatSignedNum(cb.convertedClosingToBase || cb.convertedNetToBase, 'none'), dir: 'ltr', align: 'right', weight: 700, color: COLORS.gold },
      ]),
      'لا توجد عملات مسجلة'
    );
  }

  // ==========================================
  // 6. Executive Financial Summary Report
  // ==========================================
  else {
    addKpiCardsRow(builder, [
      {
        label: 'الرصيد الافتتاحي العام',
        value: kpis.openingBalance,
        currencyLabel: baseSymbol,
        bg: COLORS.slate50,
        border: COLORS.slate300,
        topAccent: COLORS.goldBright,
        labelColor: COLORS.slate600,
        valueColor: COLORS.navy,
        currColor: COLORS.slate500,
      },
      {
        label: 'إجمالي المقبوضات (الوارد)',
        value: kpis.totalIncome,
        signMode: 'plus',
        currencyLabel: baseSymbol,
        bg: COLORS.greenBg,
        border: COLORS.greenBorder,
        topAccent: COLORS.greenAccent,
        labelColor: COLORS.greenDark,
        valueColor: COLORS.green,
        currColor: COLORS.greenDark,
      },
      {
        label: 'إجمالي المنصرفات (الصادر)',
        value: kpis.totalExpense,
        signMode: 'minus',
        currencyLabel: baseSymbol,
        bg: COLORS.roseBg,
        border: COLORS.roseBorder,
        topAccent: COLORS.roseAccent,
        labelColor: COLORS.roseDark,
        valueColor: COLORS.rose,
        currColor: COLORS.roseDark,
      },
      {
        label: 'الرصيد الختامي الموحد',
        value: kpis.closingBalance,
        currencyLabel: baseSymbol,
        bg: COLORS.navy,
        border: COLORS.navy,
        topAccent: COLORS.goldLight,
        labelColor: '#cbd5e1',
        valueColor: COLORS.goldLight,
        currColor: '#fde68a',
      },
    ]);

    addWalletsOverviewTable(builder, walletLedgers);

    if (currencyBreakdown.length > 0) {
      drawSectionHeading(builder, 'ملخص الأرصدة حسب العملات');
      addGenericTable(
        builder,
        [
          { width: 162, header: 'العملة', headerAlign: 'right' },
          { width: 86, header: 'الرمز', headerAlign: 'center' },
          { width: 118, header: 'الرصيد الافتتاحي', headerAlign: 'right' },
          { width: 120, header: 'الوارد (+)', headerColor: COLORS.greenHeader, headerAlign: 'right' },
          { width: 120, header: 'المنصرف (-)', headerColor: COLORS.roseHeader, headerAlign: 'right' },
          { width: 120, header: 'الرصيد الختامي', headerColor: COLORS.goldHeader, headerAlign: 'right' },
        ],
        currencyBreakdown.map((cb) => {
          const sym = cb.metadata?.symbol || cb.code;
          return [
            { text: cb.metadata?.nameAr || cb.code, weight: 700 },
            { text: cb.code, isBadge: true },
            { text: '', amountSpec: { value: cb.openingBalance, currencyLabel: sym } },
            { text: '', color: COLORS.green, amountSpec: { value: cb.income, signMode: 'plus', currencyLabel: sym, currColor: COLORS.greenDark } },
            { text: '', color: COLORS.rose, amountSpec: { value: cb.expense, signMode: 'minus', currencyLabel: sym, currColor: COLORS.roseDark } },
            { text: '', bg: COLORS.amberBg, amountSpec: { value: cb.closingBalance, currencyLabel: sym, currColor: COLORS.goldDark } },
          ];
        }),
        'لا توجد عملات مسجلة'
      );
    }

    const topExpenses = expenseCategories.slice(0, 8);
    drawSectionHeading(builder, 'أبرز بنود وتصنيفات المصروفات');
    addGenericTable(
      builder,
      [
        { width: 320, header: 'اسم التصنيف', headerAlign: 'right' },
        { width: 130, header: 'عدد العمليات', headerAlign: 'center' },
        { width: 166, header: 'إجمالي المبلغ', headerColor: COLORS.roseHeader, headerAlign: 'right' },
        { width: 110, header: 'النسبة', headerAlign: 'center' },
      ],
      topExpenses.map((c) => [
        { text: c.name, weight: 700 },
        { text: String(c.transactionCount), dir: 'ltr', align: 'center', weight: 700, color: COLORS.slate600 },
        { text: '', color: COLORS.rose, amountSpec: { value: c.totalAmount, currencyLabel: baseSymbol, currColor: COLORS.roseDark } },
        { text: `${Math.round(c.percentageOfTotal || 0)}%`, dir: 'ltr', align: 'center', weight: 700 },
      ]),
      'لا توجد مصروفات مسجلة'
    );
  }

  // ==========================================
  // Pass 2: Render Pages onto Single Reused HiDPI Canvas & Encode into A4 jsPDF
  // ==========================================
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pdfWidth = 210;
  const pdfHeight = 297;
  const totalPages = Math.max(1, builder.pages.length);

  try {
    for (let i = 0; i < totalPages; i++) {
      const pageNum = i + 1;

      // Clear page to pure white
      ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, PAGE_W, PAGE_H);

      // Header
      if (pageNum === 1) {
        drawPage1Header(
          ctx,
          reportTitleAr,
          subtitleAr,
          account.name,
          metadata.generatedAtFormattedAr,
          pageNum,
          totalPages
        );
      } else {
        drawRunningHeader(ctx, reportTitleAr, account.name, pageNum, totalPages);
      }

      // Page body commands
      const cmds = builder.pages[i] || [];
      for (const cmd of cmds) {
        cmd(ctx);
      }

      // Footer
      drawPageFooter(ctx, reportTitleAr, pageNum, totalPages);

      const imgData = canvas.toDataURL('image/jpeg', 0.94);
      if (i > 0) {
        pdf.addPage('a4', 'portrait');
      }
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
    }

    return pdf.output('blob');
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}
