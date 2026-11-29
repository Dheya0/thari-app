/**
 * خطوة ما بعد البناء (postbuild): تنظيف dist/index.html من عناصر النشر الخادمي.
 *
 * في وضع النشر عبر الخادم (node dist/server.cjs) يستبدل الخادم %CSP_NONCE%
 * لكل طلب على حدة. أما في النشر الثابت (Vercel/Netlify/Caddy) فلا خادم يعمل،
 * لذا تُزال سمة nonce المتبقية نهائياً من ملف HTML المبني ليصبح صالحاً للنشر
 * الثابت دون بقايا عناصر نائبة.
 */
const fs = require('fs');
const path = require('path');

const indexPath = path.join(process.cwd(), 'dist', 'index.html');
if (!fs.existsSync(indexPath)) {
  process.exit(0);
}

let html = fs.readFileSync(indexPath, 'utf8');
const original = html;

// إزالة سمة nonce الكاملة مع قيمة العنصر النائب
html = html.replace(/ nonce="%CSP_NONCE%"/g, '');
// أي بقايا أخرى للعنصر النائب (إن وجدت)
html = html.replace(/%CSP_NONCE%/g, '');

if (html !== original) {
  fs.writeFileSync(indexPath, html);
  console.log('✓ [postbuild] Stripped CSP nonce placeholders from dist/index.html for static deployment');
}
