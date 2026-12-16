const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/vendor-exports-D4V8dVH5.js","assets/vendor-motion-DfJECmyJ.js","assets/vendor-capacitor-CZRMFcIa.js","assets/excelCompat-KE0p-zaG.js"])))=>i.map(i=>d[i]);
var We=Object.defineProperty;var Oe=(e,a,o)=>a in e?We(e,a,{enumerable:!0,configurable:!0,writable:!0,value:o}):e[a]=o;var we=(e,a,o)=>Oe(e,typeof a!="symbol"?a+"":a,o);import{_ as Se,C as xe,F as Le,E as je,D as Me,c as Be}from"./vendor-capacitor-CZRMFcIa.js";import{f as Ue}from"./index-BfysUjgr.js";import"./vendor-motion-DfJECmyJ.js";import"./vendor-charts-CNmeCQJ6.js";import"./vendor-icons-B78W-wVA.js";const le=794,Ne=1122,ge=2,Te=34,W=le-Te*2,I=Te,Z=le-Te,ze=1074,Pe=1062,Xe="'Tajawal', 'Readex Pro', -apple-system, 'Geeza Pro', 'SF Arabic', 'Segoe UI', Tahoma, Arial, sans-serif",t={bg:"#ffffff",navy:"#0f172a",navySoft:"#1e293b",slate700:"#334155",slate600:"#475569",slate500:"#64748b",slate300:"#cbd5e1",slate200:"#e2e8f0",slate100:"#f1f5f9",slate50:"#f8fafc",goldDark:"#92400e",gold:"#b45309",goldBright:"#d97706",goldLight:"#fbbf24",goldHeader:"#fde68a",amberBg:"#fffbeb",greenDark:"#166534",green:"#15803d",greenAccent:"#16a34a",greenBg:"#f0fdf4",greenBorder:"#bbf7d0",greenHeader:"#86efac",roseDark:"#9f1239",rose:"#be123c",roseAccent:"#e11d48",roseBg:"#fff1f2",roseBorder:"#fecdd3",roseHeader:"#fca5a5"};function Q(e,a,o=400){e.font=`${o} ${a}px ${Xe}`}function ae(e,a="none"){const o=e==null||isNaN(e)?0:Math.round(e),h=Math.abs(o).toLocaleString("en-US");return a==="plus"?`+${h}`:a==="minus"?`-${h}`:a==="auto"?o>0?`+${h}`:o<0?`-${h}`:"0":o<0?`-${h}`:h}function ie(e){if(!e)return"-";const a=String(e).trim();if(!a)return"-";const o=a.match(/^(\d{4}-\d{2}-\d{2})/);if(o)return o[1];const h=new Date(a);if(!isNaN(h.getTime())){const n=h.getFullYear(),l=String(h.getMonth()+1).padStart(2,"0"),i=String(h.getDate()).padStart(2,"0");return`${n}-${l}-${i}`}return a.slice(0,10)}function _e(e){return/^[A-Za-z0-9_.,+\-%$€£¥/:() ]+$/.test(e)}function ne(e){return`⁦(${e})⁩`}function ke(e,a,o,h,n,l){const i=Math.min(l,h/2,n/2);e.beginPath(),e.moveTo(a+i,o),e.lineTo(a+h-i,o),e.quadraticCurveTo(a+h,o,a+h,o+i),e.lineTo(a+h,o+n-i),e.quadraticCurveTo(a+h,o+n,a+h-i,o+n),e.lineTo(a+i,o+n),e.quadraticCurveTo(a,o+n,a,o+n-i),e.lineTo(a,o+i),e.quadraticCurveTo(a,o,a+i,o),e.closePath()}function re(e,a,o,h,n,l,i,s,g=1){ke(e,a,o,h,n,l),i&&(e.fillStyle=i,e.fill()),s&&(e.strokeStyle=s,e.lineWidth=g,e.stroke())}function fe(e,a,o,h,n=400){const l=String(a??"").replace(/\s+/g," ").trim();if(!l)return[""];if(Q(e,h,n),e.measureText(l).width<=o)return[l];const i=l.split(" "),s=[];let g="";const m=u=>{let C="";for(const x of u){const b=C+x;C&&e.measureText(b).width>o?(s.push(C),C=x):C=b}C&&(g=C)};for(const u of i)if(!g)e.measureText(u).width<=o?g=u:m(u);else{const C=`${g} ${u}`;e.measureText(C).width<=o?g=C:(s.push(g),g="",e.measureText(u).width<=o?g=u:m(u))}return g&&s.push(g),s.length>0?s:[""]}function te(e,a,o,h,n,l,i,s,g="right"){let m=l;Q(e,m,i);let u=e.measureText(a).width;for(;u>n&&m>7.5;)m-=.5,Q(e,m,i),u=e.measureText(a).width;e.save(),e.direction="ltr",e.textAlign=g,e.textBaseline="middle",e.fillStyle=s,e.fillText(a,o,h),e.restore()}function U(e,a,o,h,n,l,i,s,g="right"){let m=l;Q(e,m,i);let u=e.measureText(a).width;for(;u>n&&m>7.5;)m-=.5,Q(e,m,i),u=e.measureText(a).width;e.save(),e.direction="rtl",e.textAlign=g,e.textBaseline="middle",e.fillStyle=s,e.fillText(a,o,h),e.restore()}function me(e,a,o,h,n,l,i,s,g="right"){e.save(),Q(e,l,i),e.direction="rtl",e.textAlign=g,e.textBaseline="middle",e.fillStyle=s;for(let m=0;m<a.length;m++)e.fillText(a[m],o,h+m*n+n/2);e.restore()}function de(e,a,o,h,n,l,i,s,g,m,u){const C=ae(a,o),x=(h||"").trim(),b=4.5;let r=s,d=Math.max(7.5,r-1.5),D=0,z=0;const p=()=>{Q(e,r,g),D=e.measureText(C).width,x?(Q(e,d,600),z=e.measureText(x).width):z=0};for(p();(x?D+b+z>l:D>l)&&!(r<=7.5);)r-=.5,d=Math.max(7,r-1.5),p();e.save(),Q(e,r,g),e.direction="ltr",e.textAlign="right",e.textBaseline="middle",e.fillStyle=m,e.fillText(C,n,i),e.restore(),x&&(e.save(),Q(e,d,600),e.direction=_e(x)?"ltr":"rtl",e.textAlign="right",e.textBaseline="middle",e.fillStyle=u||m,e.fillText(x,n-D-b,i+.5),e.restore())}function Ee(e,a,o,h,n,l=t.slate100,i=t.slate300,s=t.navySoft){const g=(a||"").trim();if(!g)return;let m=9;Q(e,m,700);let u=e.measureText(g).width;for(;u+12>n&&m>7;)m-=.5,Q(e,m,700),u=e.measureText(g).width;const C=Math.min(n,u+12),x=18;re(e,o-C/2,h-x/2,C,x,4,l,i,.8),e.save(),Q(e,m,700),e.direction="ltr",e.textAlign="center",e.textBaseline="middle",e.fillStyle=s,e.fillText(g,o,h+.5),e.restore()}class Ve{constructor(a){we(this,"pages",[[]]);we(this,"y",0);we(this,"measureCtx");this.measureCtx=a,this.y=104}get pageIndex(){return this.pages.length-1}get currentPage(){return this.pages[this.pages.length-1]}add(a){this.currentPage.push(a)}remainingHeight(){return Pe-this.y}newPage(){this.pages.push([]),this.y=70}ensureSpace(a){return this.y+a>Pe?(this.newPage(),!0):!1}}function Ye(e,a,o,h,n,l,i){e.fillStyle=t.navy,e.fillRect(0,0,le,5),e.fillStyle=t.goldBright,e.fillRect(le-220,0,220,5);const s=22;U(e,"تطبيق ثري للإدارة المالية الذكية",Z,s+10,470,11,700,t.gold,"right"),U(e,a,Z,s+32,475,17,700,t.navy,"right"),o&&U(e,o,Z,s+52,475,10,600,t.slate600,"right");const g=228;re(e,I,s+2,g,60,7,t.slate50,t.slate300,1);const u=I+g-11,C=g-22;U(e,`الحساب: ${h}`,u,s+16,C,10.5,700,t.navy,"right"),U(e,`تاريخ الإصدار: ${n}`,u,s+34,C,9.5,400,t.slate600,"right"),U(e,`صفحة ${l} من ${i}`,u,s+50,C,9.5,700,t.gold,"right"),e.fillStyle=t.navy,e.fillRect(I,92,W,1.8)}function qe(e,a,o,h,n){e.fillStyle=t.navy,e.fillRect(0,0,le,4),e.fillStyle=t.goldBright,e.fillRect(le-160,0,160,4);const l=36,i=36,s=20;re(e,Z-i,l-s/2,i,s,4,t.navy),U(e,"ثري",Z-i/2,l+.5,i-4,10,700,t.goldLight,"center"),U(e,`${a} (تابع)`,Z-i-10,l+.5,430,12,700,t.navy,"right");const g=`صفحة ${h} من ${n}`;Q(e,9.5,700);const m=Math.max(72,e.measureText(g).width+16);re(e,I,l-10,m,20,4,t.amberBg,"#fcd34d",.8),U(e,g,I+m/2,l+.5,m-6,9.5,700,t.goldDark,"center"),U(e,`الحساب: ${o}`,I+m+10,l+.5,165,10,600,t.slate600,"left"),e.fillStyle=t.slate300,e.fillRect(I,55,W,1.2)}function Ke(e,a,o,h){e.fillStyle=t.slate300,e.fillRect(I,ze,W,1);const n=ze+14;U(e,`تطبيق ثري للإدارة المالية الذكية  —  ${a}`,Z,n,540,9,600,t.slate500,"right"),U(e,`صفحة ${o} من ${h}`,I,n,140,9.5,700,t.navy,"left")}function ve(e){let a=Z;return e.map(o=>{const h=a,n=h-o.width;return a=n,{left:n,right:h,width:o.width,center:(n+h)/2}})}function Re(e,a,o,h=28){const n=ve(o);e.fillStyle=t.navy,e.fillRect(I,a,W,h),e.fillStyle=t.goldBright,e.fillRect(I,a+h-2,W,2),o.forEach((l,i)=>{const s=n[i];i>0&&(e.fillStyle="#334155",e.fillRect(s.right,a,.75,h-2));const g=l.headerAlign||"right",m=g==="center"?s.center:g==="left"?s.left+8:s.right-8;U(e,l.header,m,a+(h-2)/2+.5,s.width-12,10,700,l.headerColor||"#ffffff",g)})}function se(e,a,o){e.ensureSpace(28);const h=e.y;e.add(n=>{re(n,Z-4,h+2,4,16,2,t.goldBright),U(n,a,Z-11,h+10,500,11.5,700,t.navy,"right"),o&&U(n,o,I,h+10,220,9.5,600,t.slate500,"left")}),e.y+=24}function Je(e,a,o,h,n){const l=[{label:"نطاق المحافظ المشمولة",value:a,width:214,color:t.navy},{label:"العملات المعتمدة",value:o,width:222,color:t.greenDark},{label:"الفترة الزمنية",value:h,width:165,color:t.navy},{label:"إجمالي العمليات",value:n,width:125,color:t.navy}],i=l.map(C=>fe(e.measureCtx,C.value,C.width-18,10,700)),s=Math.max(1,...i.map(C=>C.length)),g=15,m=Math.max(46,26+s*g+6),u=e.y;e.add(C=>{re(C,I,u,W,m,6,t.slate50,t.slate300,1);let x=Z;l.forEach((b,r)=>{const d=x;x=d-b.width,r>0&&(C.fillStyle=t.slate300,C.fillRect(d,u+6,.8,m-12)),U(C,b.label,d-10,u+13,b.width-18,8.8,700,t.slate500,"right"),me(C,i[r],d-10,u+23,g,10,700,b.color,"right")})}),e.y+=m+10}function pe(e,a){const o=a.length,h=8,n=(W-h*(o-1))/o,l=56,i=e.y;e.add(s=>{a.forEach((g,m)=>{const u=Z-(m+1)*n-m*h;re(s,u,i,n,l,6,g.bg,g.border,1),s.save(),ke(s,u,i,n,l,6),s.clip(),s.fillStyle=g.topAccent,s.fillRect(u,i,n,3.5),s.restore();const C=u+n-10,x=n-20;U(s,g.label,C,i+18,x,9.2,700,g.labelColor,"right"),g.customText!==void 0?te(s,g.customText,C,i+39,x,13.5,700,g.valueColor,"right"):de(s,g.value,g.signMode||"none",g.currencyLabel||"",C,x,i+39,13,700,g.valueColor,g.currColor||g.valueColor)})}),e.y+=l+12}function Ce(e,a){if(!a||a.length===0)return;se(e,"ملخص أرصدة وحركة المحافظ المالية","تفصيل كل محفظة على حدة لسهولة المراجعة");const o=[{width:152,header:"اسم المحفظة",headerAlign:"right"},{width:86,header:"العملة",headerAlign:"center"},{width:108,header:"الرصيد الافتتاحي",headerAlign:"right"},{width:108,header:`إجمالي الوارد ${ne("+")}`,headerColor:t.greenHeader,headerAlign:"right"},{width:108,header:`إجمالي المنصرف ${ne("-")}`,headerColor:t.roseHeader,headerAlign:"right"},{width:112,header:`الرصيد الختامي ${ne("=")}`,headerColor:t.goldHeader,headerAlign:"right"},{width:52,header:"العمليات",headerAlign:"center"}],h=ve(o),n=()=>{const l=e.y;e.add(i=>Re(i,l,o,26)),e.y+=26};e.ensureSpace(54),n(),a.forEach((l,i)=>{const s=l.metadata?.symbol||l.currencyCode,g=fe(e.measureCtx,l.walletName,o[0].width-14,10,700),m=Math.max(27,g.length*14+12);e.ensureSpace(m)&&n();const u=e.y,C=i%2===1;e.add(x=>{x.fillStyle=C?t.slate50:t.bg,x.fillRect(I,u,W,m),x.fillStyle=t.amberBg,x.fillRect(h[5].left,u,h[5].width,m),x.strokeStyle=t.slate300,x.lineWidth=.7,x.strokeRect(I,u,W,m);for(let d=1;d<h.length;d++)x.beginPath(),x.moveTo(h[d].right,u),x.lineTo(h[d].right,u+m),x.stroke();const b=u+m/2,r=g.length*14;me(x,g,h[0].right-8,b-r/2,14,10,700,t.navy,"right"),Ee(x,l.currencyCode,h[1].center,b,h[1].width-10),de(x,l.openingBalance,"none",s,h[2].right-7,h[2].width-14,b,9.8,700,t.slate700,t.slate500),de(x,l.totalIncome,"plus",s,h[3].right-7,h[3].width-14,b,9.8,700,t.green,t.greenDark),de(x,l.totalExpense,"minus",s,h[4].right-7,h[4].width-14,b,9.8,700,t.rose,t.roseDark),de(x,l.closingBalance,"none",s,h[5].right-7,h[5].width-14,b,10,700,t.navy,t.goldDark),te(x,String(l.transactions.length),h[6].center,b,h[6].width-8,10,700,t.slate600,"center")}),e.y+=m}),e.y+=12}function Qe(e,a,o,h){const l=o.metadata?.symbol||o.currencyCode,i=[238,120,120,120,128];let s=Z;const g=i.map(b=>{const r=s,d=r-b;return s=d,{left:d,right:r,width:b}});re(e,I,a,W,48,5,t.slate100,"#94a3b8",1.1),e.save(),ke(e,I,a,W,48,5),e.clip(),e.fillStyle=t.slate200,e.fillRect(g[0].left,a,g[0].width,48),e.fillStyle=t.amberBg,e.fillRect(g[4].left,a,g[4].width,48),e.restore(),re(e,I,a,W,48,5,void 0,"#94a3b8",1.1),e.strokeStyle=t.slate300,e.lineWidth=.8;for(let b=1;b<g.length;b++)e.beginPath(),e.moveTo(g[b].right,a),e.lineTo(g[b].right,a+48),e.stroke();const m=g[0],u=Math.min(72,Math.max(46,o.currencyCode.length*6.5+14));Ee(e,o.currencyCode,m.left+8+u/2,a+15,u,"#ffffff","#94a3b8",t.navy);const C=h?"تابع كشف حساب المحفظة":`كشف حساب محفظة  (${o.transactions.length} عملية)`;U(e,C,m.right-9,a+15,m.width-u-22,8.5,700,h?t.gold:t.slate600,"right"),U(e,o.walletName,m.right-9,a+34,m.width-18,11.5,700,t.navy,"right"),[{boxIdx:1,label:"الرصيد الافتتاحي",labelColor:t.slate500,val:o.openingBalance,sign:"none",valColor:t.navy,currColor:t.slate600},{boxIdx:2,label:`إجمالي الوارد ${ne("+")}`,labelColor:t.greenDark,val:o.totalIncome,sign:"plus",valColor:t.green,currColor:t.greenDark},{boxIdx:3,label:`إجمالي المنصرف ${ne("-")}`,labelColor:t.roseDark,val:o.totalExpense,sign:"minus",valColor:t.rose,currColor:t.roseDark},{boxIdx:4,label:`الرصيد الختامي ${ne("=")}`,labelColor:t.goldDark,val:o.closingBalance,sign:"none",valColor:t.navy,currColor:t.goldDark}].forEach(b=>{const r=g[b.boxIdx];U(e,b.label,r.right-8,a+14,r.width-14,8.5,700,b.labelColor,"right"),de(e,b.val,b.sign,l,r.right-8,r.width-14,a+34,10.5,700,b.valColor,b.currColor)})}function Ze(e,a){const o=a.metadata?.symbol||a.currencyCode,h=[{width:34,header:"م",headerAlign:"center"},{width:82,header:"التاريخ",headerAlign:"center"},{width:242,header:"البيان وتفاصيل العملية",headerAlign:"right"},{width:98,header:"التصنيف",headerAlign:"right"},{width:86,header:`منصرف ${ne("-")}`,headerColor:t.roseHeader,headerAlign:"right"},{width:86,header:`وارد ${ne("+")}`,headerColor:t.greenHeader,headerAlign:"right"},{width:98,header:`الرصيد ${_e(o)?ne(o):`(${o})`}`,headerColor:t.goldHeader,headerAlign:"right"}],n=ve(h),l=48,i=26,s=a.transactions||[],g=l+4+i+(s.length>0?58:34);e.ensureSpace(g);const m=u=>{const C=e.y;e.add(x=>{Qe(x,C,a,u),Re(x,C+l+4,h,i)}),e.y+=l+4+i};if(m(!1),s.length===0){const u=e.y,C=34;e.add(x=>{x.fillStyle=t.slate50,x.fillRect(I,u,W,C),x.strokeStyle=t.slate300,x.lineWidth=.7,x.strokeRect(I,u,W,C),U(x,"لا توجد عمليات مسجلة في هذه المحفظة خلال الفترة المحددة",I+W/2,u+C/2,W-24,10,600,t.slate500,"center")}),e.y+=C+14;return}s.forEach((u,C)=>{const x=C+1,b=ie(u.date),r=(u.note||u.categoryName||"-").trim(),d=(u.conversionNote||"").trim(),D=(u.categoryName||"-").trim(),z=fe(e.measureCtx,r,h[2].width-16,10,600),p=d?fe(e.measureCtx,d,h[2].width-16,8.5,600):[],w=fe(e.measureCtx,D,h[3].width-14,9.5,600),k=z.length*14.5+(p.length>0?p.length*12.5+3:0),F=w.length*13.5,O=Math.max(27,Math.ceil(Math.max(k,F))+12);e.ensureSpace(O)&&m(!0);const S=u.walletEntryDirection?u.walletEntryDirection==="inflow":u.type==="income",v=!S,_=u.walletRunningBalance!==void 0?u.walletRunningBalance:u.currencyRunningBalance!==void 0?u.currencyRunningBalance:u.runningBalance,y=e.y,H=C%2===1;e.add(L=>{L.fillStyle=H?t.slate50:t.bg,L.fillRect(I,y,W,O),L.fillStyle=t.amberBg,L.fillRect(n[6].left,y,n[6].width,O),L.strokeStyle=t.slate300,L.lineWidth=.65,L.strokeRect(I,y,W,O);for(let f=1;f<n.length;f++)L.beginPath(),L.moveTo(n[f].right,y),L.lineTo(n[f].right,y+O),L.stroke();const $=y+O/2;te(L,String(x),n[0].center,$,n[0].width-6,9.5,700,t.slate600,"center"),te(L,b,n[1].center,$,n[1].width-8,9.5,600,t.navySoft,"center");const c=$-k/2;me(L,z,n[2].right-8,c,14.5,10,600,t.navy,"right"),p.length>0&&me(L,p,n[2].right-8,c+z.length*14.5+2,12.5,8.5,600,t.gold,"right"),me(L,w,n[3].right-7,$-F/2,13.5,9.5,600,t.slate700,"right"),v?te(L,ae(u.originalAmount,"minus"),n[4].right-7,$,n[4].width-14,10,700,t.rose,"right"):te(L,"—",n[4].center,$,n[4].width-8,9.5,400,t.slate300,"center"),S?te(L,ae(u.originalAmount,"plus"),n[5].right-7,$,n[5].width-14,10,700,t.green,"right"):te(L,"—",n[5].center,$,n[5].width-8,9.5,400,t.slate300,"center"),_!==void 0?te(L,ae(_,"none"),n[6].right-7,$,n[6].width-14,10,700,_<0?t.rose:t.navy,"right"):te(L,"—",n[6].center,$,n[6].width-8,9.5,400,t.slate500,"center")}),e.y+=O}),e.y+=14}function ue(e,a,o,h){const n=ve(a),l=()=>{const i=e.y;e.add(s=>Re(s,i,a,26)),e.y+=26};if(e.ensureSpace(56),l(),o.length===0){const i=e.y,s=34;e.add(g=>{g.fillStyle=t.slate50,g.fillRect(I,i,W,s),g.strokeStyle=t.slate300,g.lineWidth=.7,g.strokeRect(I,i,W,s),U(g,h,I+W/2,i+s/2,W-24,10,600,t.slate500,"center")}),e.y+=s+12;return}o.forEach((i,s)=>{const g=i.map((b,r)=>b.amountSpec||b.isBadge||b.dir==="ltr"?null:fe(e.measureCtx,b.text,a[r].width-14,9.8,b.weight||600)),m=Math.max(1,...g.map(b=>b?b.length:1)),u=Math.max(27,m*14+12);e.ensureSpace(u)&&l();const C=e.y,x=s%2===1;e.add(b=>{b.fillStyle=x?t.slate50:t.bg,b.fillRect(I,C,W,u),i.forEach((d,D)=>{d.bg&&(b.fillStyle=d.bg,b.fillRect(n[D].left,C,n[D].width,u))}),b.strokeStyle=t.slate300,b.lineWidth=.65,b.strokeRect(I,C,W,u);for(let d=1;d<n.length;d++)b.beginPath(),b.moveTo(n[d].right,C),b.lineTo(n[d].right,C+u),b.stroke();const r=C+u/2;i.forEach((d,D)=>{const z=n[D];if(d.isBadge){Ee(b,d.text,z.center,r,z.width-10);return}if(d.amountSpec){de(b,d.amountSpec.value,d.amountSpec.signMode||"none",d.amountSpec.currencyLabel,z.right-7,z.width-14,r,9.8,d.weight||700,d.color||t.navy,d.amountSpec.currColor||t.slate500);return}const p=d.align||"right";if(d.dir==="ltr"){const O=p==="center"?z.center:p==="left"?z.left+7:z.right-7;te(b,d.text,O,r,z.width-14,9.8,d.weight||700,d.color||t.navy,p);return}const w=g[D]||[d.text],k=w.length*14,F=p==="center"?z.center:p==="left"?z.left+7:z.right-7;me(b,w,F,r-k/2,14,9.8,d.weight||600,d.color||t.navy,p)})}),e.y+=u}),e.y+=12}async function Ge(e){if(typeof document<"u"&&document.fonts&&document.fonts.ready)try{await Promise.race([document.fonts.ready,new Promise($=>setTimeout($,1200))])}catch{}const a=document.createElement("canvas");a.width=Math.round(le*ge),a.height=Math.round(Ne*ge);const o=a.getContext("2d");if(!o)throw new Error("Canvas 2D context is unavailable for PDF generation");o.setTransform(ge,0,0,ge,0,0);const{metadata:h,reportType:n,account:l,scope:i,kpis:s,currencyBreakdown:g=[],expenseCategories:m=[],walletLedgers:u=[],transactions:C=[],budgets:x=[],debts:b,goals:r}=e,d=i.baseCurrency?.symbol||"SAR",D=i.baseCurrency?.code||"SAR",z={summary:"الملخص المالي التنفيذي الشامل",detailed:"كشف حساب العمليات والقيود التفصيلي",category:"تقرير الميزانية ومطابقة الإنفاق الفعلي",wealth:"تقرير صافي الثروة وتوزيع المحافظ والعملات",debts:"كشف الديون والالتزامات المالية",savings_goals:"تقرير الأهداف المالية ومتابعة المدخرات"},p=z[n]||z.summary,w=n==="detailed"&&u.length>1?"مقسم حسب المحافظ المالية لسهولة المراجعة والتدقيق":null,k=i.periodLabelAr||(i.startDate&&i.endDate?`من ${ie(i.startDate)} إلى ${ie(i.endDate)}`:"كافة الفترات المسجلة"),F=i.selectedWallets&&i.selectedWallets.length>0?i.isAllWallets?`كافة المحافظ المالية (${i.selectedWallets.length} محافظ)`:i.selectedWallets.map($=>$.name).join(" ، "):i.walletNameAr||"كافة المحافظ المالية",O=i.currenciesInScope&&i.currenciesInScope.length>0?i.currenciesInScope.map($=>`${$.nameAr} ${ne($.code)}`).join(" ، "):D,S=new Ve(o);if(Je(S,F,O,k,`${C.length} عملية مسجلة`),n==="detailed"){pe(S,[{label:"الرصيد الافتتاحي العام",value:s.openingBalance,signMode:"none",currencyLabel:d,bg:t.slate50,border:t.slate300,topAccent:t.goldBright,labelColor:t.slate600,valueColor:t.navy,currColor:t.slate500},{label:"إجمالي المقبوضات (الوارد)",value:s.totalIncome,signMode:"plus",currencyLabel:d,bg:t.greenBg,border:t.greenBorder,topAccent:t.greenAccent,labelColor:t.greenDark,valueColor:t.green,currColor:t.greenDark},{label:"إجمالي المنصرفات (الصادر)",value:s.totalExpense,signMode:"minus",currencyLabel:d,bg:t.roseBg,border:t.roseBorder,topAccent:t.roseAccent,labelColor:t.roseDark,valueColor:t.rose,currColor:t.roseDark},{label:"الرصيد الختامي الموحد",value:s.closingBalance,signMode:"none",currencyLabel:d,bg:t.navy,border:t.navy,topAccent:t.goldLight,labelColor:"#cbd5e1",valueColor:t.goldLight,currColor:"#fde68a"}]);const $=u&&u.length>0?u:[{walletId:"all",walletName:i.walletNameAr||"كافة المحافظ",walletColor:t.goldBright,currencyCode:D,metadata:i.baseCurrency,openingBalance:s.openingBalance,totalIncome:s.totalIncome,totalExpense:s.totalExpense,netAmount:s.netSavings,closingBalance:s.closingBalance,convertedClosingToBase:s.closingBalance,transactions:C}];$.length>1&&Ce(S,$),$.forEach(c=>{Ze(S,c)})}else if(n==="category"){const $=x||[],c=$.reduce((E,T)=>E+(T.budgetAmount||0),0),f=$.reduce((E,T)=>E+(T.remainingAmount||0),0),M=c>0?s.totalExpense/c*100:0;pe(S,[{label:"الميزانية المعتمدة",value:c,currencyLabel:d,bg:t.slate50,border:t.slate300,topAccent:t.goldBright,labelColor:t.slate600,valueColor:t.navy,currColor:t.slate500},{label:"الإنفاق الفعلي",value:s.totalExpense,signMode:"minus",currencyLabel:d,bg:t.roseBg,border:t.roseBorder,topAccent:t.roseAccent,labelColor:t.roseDark,valueColor:t.rose,currColor:t.roseDark},{label:"المتبقي من الميزانية",value:f,currencyLabel:d,bg:t.greenBg,border:t.greenBorder,topAccent:t.greenAccent,labelColor:t.greenDark,valueColor:f<0?t.rose:t.green,currColor:t.greenDark},{label:"نسبة الاستهلاك",customText:`${M.toFixed(1)}%`,bg:t.navy,border:t.navy,topAccent:t.goldLight,labelColor:"#cbd5e1",valueColor:t.goldLight}]),se(S,"جدول مطابقة الميزانيات والإنفاق الفعلي"),ue(S,[{width:176,header:"التصنيف المالي",headerAlign:"right"},{width:122,header:"الميزانية المعتمدة",headerAlign:"right"},{width:122,header:"الإنفاق الفعلي",headerColor:t.roseHeader,headerAlign:"right"},{width:122,header:"المتبقي",headerColor:t.greenHeader,headerAlign:"right"},{width:82,header:"الاستهلاك",headerAlign:"center"},{width:102,header:"الحالة",headerAlign:"center"}],$.map(E=>[{text:E.categoryName,weight:700},{text:"",amountSpec:{value:E.budgetAmount,currencyLabel:d}},{text:"",color:t.rose,amountSpec:{value:E.spentAmount,currencyLabel:d,currColor:t.roseDark}},{text:"",color:E.remainingAmount<0?t.rose:t.green,amountSpec:{value:E.remainingAmount,currencyLabel:d,currColor:t.slate500}},{text:`${E.percentageUsed.toFixed(1)}%`,dir:"ltr",align:"center",weight:700},{text:E.statusLabelAr,align:"center",weight:700,color:E.isOverBudget?t.rose:t.green}]),"لا توجد ميزانيات مسجلة")}else if(n==="debts"){const $=b?.items||[];pe(S,[{label:"مستحقات لك (ديون لي)",value:b?.totalReceivable||0,signMode:"plus",currencyLabel:d,bg:t.greenBg,border:t.greenBorder,topAccent:t.greenAccent,labelColor:t.greenDark,valueColor:t.green,currColor:t.greenDark},{label:"التزامات عليك (ديون علي)",value:b?.totalPayable||0,signMode:"minus",currencyLabel:d,bg:t.roseBg,border:t.roseBorder,topAccent:t.roseAccent,labelColor:t.roseDark,valueColor:t.rose,currColor:t.roseDark},{label:"صافي موقف الديون",value:b?.netDebtPosition||0,currencyLabel:d,bg:t.navy,border:t.navy,topAccent:t.goldLight,labelColor:"#cbd5e1",valueColor:t.goldLight,currColor:"#fde68a"}]),se(S,"كشف تفصيلي بالديون والالتزامات المالية"),ue(S,[{width:146,header:"الطرف / الاسم",headerAlign:"right"},{width:92,header:"نوع الدين",headerAlign:"center"},{width:112,header:"المبلغ الأصلي",headerAlign:"right"},{width:108,header:"المسدد",headerColor:t.greenHeader,headerAlign:"right"},{width:112,header:"المتبقي",headerColor:t.roseHeader,headerAlign:"right"},{width:82,header:"الاستحقاق",headerAlign:"center"},{width:74,header:"الحالة",headerAlign:"center"}],$.map(c=>[{text:c.personName,weight:700},{text:c.typeLabelAr,align:"center",weight:700,color:c.type==="to_me"?t.green:t.rose},{text:"",amountSpec:{value:c.originalAmount,currencyLabel:c.currency}},{text:"",color:t.green,amountSpec:{value:c.paidAmount,currencyLabel:c.currency,currColor:t.greenDark}},{text:"",color:t.rose,amountSpec:{value:c.remainingAmount,currencyLabel:c.currency,currColor:t.roseDark}},{text:ie(c.dueDate),dir:"ltr",align:"center",weight:600,color:t.slate700},{text:c.statusLabelAr,align:"center",weight:700}]),"لا توجد ديون مسجلة")}else if(n==="savings_goals"){const $=r?.items||[];pe(S,[{label:"إجمالي المدخر الفعلي",value:r?.totalSavedAmount||0,currencyLabel:d,bg:t.greenBg,border:t.greenBorder,topAccent:t.greenAccent,labelColor:t.greenDark,valueColor:t.green,currColor:t.greenDark},{label:"إجمالي المستهدف المالي",value:r?.totalTargetAmount||0,currencyLabel:d,bg:t.slate50,border:t.slate300,topAccent:t.goldBright,labelColor:t.slate600,valueColor:t.navy,currColor:t.slate500},{label:"نسبة الإنجاز العامة",customText:`${(r?.overallProgressPercent||0).toFixed(1)}%`,bg:t.navy,border:t.navy,topAccent:t.goldLight,labelColor:"#cbd5e1",valueColor:t.goldLight}]),se(S,"تفاصيل الأهداف المالية ومتابعة الإنجاز"),ue(S,[{width:162,header:"اسم الهدف المالي",headerAlign:"right"},{width:112,header:"المستهدف",headerAlign:"right"},{width:112,header:"المدخر الحالي",headerColor:t.greenHeader,headerAlign:"right"},{width:112,header:"المتبقي",headerAlign:"right"},{width:70,header:"الإنجاز",headerAlign:"center"},{width:82,header:"التاريخ",headerAlign:"center"},{width:76,header:"الحالة",headerAlign:"center"}],$.map(c=>[{text:c.name,weight:700},{text:"",amountSpec:{value:c.convertedTarget,currencyLabel:d}},{text:"",color:t.green,amountSpec:{value:c.convertedCurrent,currencyLabel:d,currColor:t.greenDark}},{text:"",amountSpec:{value:c.remainingAmount,currencyLabel:d}},{text:`${c.progressPercent.toFixed(1)}%`,dir:"ltr",align:"center",weight:700},{text:ie(c.deadline),dir:"ltr",align:"center",weight:600,color:t.slate700},{text:c.isCompleted?"مكتمل":"قيد الإنجاز",align:"center",weight:700,color:c.isCompleted?t.green:t.gold}]),"لا توجد أهداف مسجلة")}else if(n==="wealth")pe(S,[{label:"الرصيد الافتتاحي العام",value:s.openingBalance,currencyLabel:d,bg:t.slate50,border:t.slate300,topAccent:t.goldBright,labelColor:t.slate600,valueColor:t.navy,currColor:t.slate500},{label:"إجمالي المقبوضات (الوارد)",value:s.totalIncome,signMode:"plus",currencyLabel:d,bg:t.greenBg,border:t.greenBorder,topAccent:t.greenAccent,labelColor:t.greenDark,valueColor:t.green,currColor:t.greenDark},{label:"إجمالي المنصرفات (الصادر)",value:s.totalExpense,signMode:"minus",currencyLabel:d,bg:t.roseBg,border:t.roseBorder,topAccent:t.roseAccent,labelColor:t.roseDark,valueColor:t.rose,currColor:t.roseDark},{label:"الرصيد الختامي الموحد",value:s.closingBalance,currencyLabel:d,bg:t.navy,border:t.navy,topAccent:t.goldLight,labelColor:"#cbd5e1",valueColor:t.goldLight,currColor:"#fde68a"}]),Ce(S,u),se(S,"توزيع السيولة والأرصدة حسب العملات"),ue(S,[{width:152,header:"العملة",headerAlign:"right"},{width:86,header:"الرمز",headerAlign:"center"},{width:96,header:"الافتتاحي",headerAlign:"right"},{width:96,header:"الوارد (+)",headerColor:t.greenHeader,headerAlign:"right"},{width:96,header:"المنصرف (-)",headerColor:t.roseHeader,headerAlign:"right"},{width:100,header:"الختامي",headerColor:t.goldHeader,headerAlign:"right"},{width:100,header:`المعادل (${d})`,headerAlign:"right"}],g.map($=>[{text:$.metadata?.nameAr||$.code,weight:700},{text:$.code,isBadge:!0},{text:ae($.openingBalance,"none"),dir:"ltr",align:"right",weight:600},{text:ae($.income,"plus"),dir:"ltr",align:"right",weight:700,color:t.green},{text:ae($.expense,"minus"),dir:"ltr",align:"right",weight:700,color:t.rose},{text:ae($.closingBalance,"none"),dir:"ltr",align:"right",weight:700,bg:t.amberBg},{text:ae($.convertedClosingToBase||$.convertedNetToBase,"none"),dir:"ltr",align:"right",weight:700,color:t.gold}]),"لا توجد عملات مسجلة");else{pe(S,[{label:"الرصيد الافتتاحي العام",value:s.openingBalance,currencyLabel:d,bg:t.slate50,border:t.slate300,topAccent:t.goldBright,labelColor:t.slate600,valueColor:t.navy,currColor:t.slate500},{label:"إجمالي المقبوضات (الوارد)",value:s.totalIncome,signMode:"plus",currencyLabel:d,bg:t.greenBg,border:t.greenBorder,topAccent:t.greenAccent,labelColor:t.greenDark,valueColor:t.green,currColor:t.greenDark},{label:"إجمالي المنصرفات (الصادر)",value:s.totalExpense,signMode:"minus",currencyLabel:d,bg:t.roseBg,border:t.roseBorder,topAccent:t.roseAccent,labelColor:t.roseDark,valueColor:t.rose,currColor:t.roseDark},{label:"الرصيد الختامي الموحد",value:s.closingBalance,currencyLabel:d,bg:t.navy,border:t.navy,topAccent:t.goldLight,labelColor:"#cbd5e1",valueColor:t.goldLight,currColor:"#fde68a"}]),Ce(S,u),g.length>0&&(se(S,"ملخص الأرصدة حسب العملات"),ue(S,[{width:162,header:"العملة",headerAlign:"right"},{width:86,header:"الرمز",headerAlign:"center"},{width:118,header:"الرصيد الافتتاحي",headerAlign:"right"},{width:120,header:"الوارد (+)",headerColor:t.greenHeader,headerAlign:"right"},{width:120,header:"المنصرف (-)",headerColor:t.roseHeader,headerAlign:"right"},{width:120,header:"الرصيد الختامي",headerColor:t.goldHeader,headerAlign:"right"}],g.map(c=>{const f=c.metadata?.symbol||c.code;return[{text:c.metadata?.nameAr||c.code,weight:700},{text:c.code,isBadge:!0},{text:"",amountSpec:{value:c.openingBalance,currencyLabel:f}},{text:"",color:t.green,amountSpec:{value:c.income,signMode:"plus",currencyLabel:f,currColor:t.greenDark}},{text:"",color:t.rose,amountSpec:{value:c.expense,signMode:"minus",currencyLabel:f,currColor:t.roseDark}},{text:"",bg:t.amberBg,amountSpec:{value:c.closingBalance,currencyLabel:f,currColor:t.goldDark}}]}),"لا توجد عملات مسجلة"));const $=m.slice(0,8);se(S,"أبرز بنود وتصنيفات المصروفات"),ue(S,[{width:320,header:"اسم التصنيف",headerAlign:"right"},{width:130,header:"عدد العمليات",headerAlign:"center"},{width:166,header:"إجمالي المبلغ",headerColor:t.roseHeader,headerAlign:"right"},{width:110,header:"النسبة",headerAlign:"center"}],$.map(c=>[{text:c.name,weight:700},{text:String(c.transactionCount),dir:"ltr",align:"center",weight:700,color:t.slate600},{text:"",color:t.rose,amountSpec:{value:c.totalAmount,currencyLabel:d,currColor:t.roseDark}},{text:`${Math.round(c.percentageOfTotal||0)}%`,dir:"ltr",align:"center",weight:700}]),"لا توجد مصروفات مسجلة")}const{jsPDF:v}=await Se(async()=>{const{jsPDF:$}=await import("./vendor-exports-D4V8dVH5.js").then(c=>c.j);return{jsPDF:$}},__vite__mapDeps([0,1,2])),_=new v({orientation:"portrait",unit:"mm",format:"a4",compress:!0}),y=210,H=297,L=Math.max(1,S.pages.length);try{for(let $=0;$<L;$++){const c=$+1;o.setTransform(ge,0,0,ge,0,0),o.fillStyle=t.bg,o.fillRect(0,0,le,Ne),c===1?Ye(o,p,w,l.name,h.generatedAtFormattedAr,c,L):qe(o,p,l.name,c,L);const f=S.pages[$]||[];for(const E of f)E(o);Ke(o,p,c,L);const M=a.toDataURL("image/jpeg",.94);$>0&&_.addPage("a4","portrait"),_.addImage(M,"JPEG",0,0,y,H,void 0,"FAST")}return _.output("blob")}finally{a.width=0,a.height=0}}function B(e){return e==null?"":String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function G(e){return e==null||isNaN(e)?"0":Math.round(e).toLocaleString("en-US")}function oe(e,a=""){const o=e==null||isNaN(e)?0:Math.round(e),h=Math.abs(o).toLocaleString("en-US");let n="";return a==="+"?n="+":a==="-"?n="-":a==="auto"?n=o>0?"+":o<0?"-":"":o<0&&(n="-"),`<span dir="ltr" style="display:inline-block; unicode-bidi:isolate; white-space:nowrap;">${n}${h}</span>`}function j(e,a,o=""){const h=oe(e,o),n=(a||"").trim();return n?`${h}&nbsp;<span style="display:inline-block; font-size:0.9em; opacity:0.85; white-space:nowrap;">${B(n)}</span>`:h}function $e(e){return`<span dir="ltr" style="display:inline-block; unicode-bidi:isolate; white-space:nowrap; background:#f1f5f9; border:1px solid #cbd5e1; border-radius:4px; padding:1px 6px; font-size:9.5px; font-weight:700; color:#1e293b;">${B(e)}</span>`}function et(e){const{metadata:a,reportType:o,account:h,scope:n,kpis:l,currencyBreakdown:i=[],expenseCategories:s=[],walletSummaries:g=[],walletLedgers:m=[],transactions:u=[],budgets:C=[],debts:x,goals:b}=e,r=n.baseCurrency?.symbol||"SAR",d=n.baseCurrency?.code||"SAR",D={summary:"الملخص المالي التنفيذي الشامل",detailed:"كشف حساب العمليات والقيود التفصيلي (مقسم حسب المحافظ)",category:"تقرير الميزانية ومطابقة الإنفاق الفعلي",wealth:"تقرير صافي الثروة وتوزيع المحافظ والعملات",debts:"كشف الديون والالتزامات المالية",savings_goals:"تقرير الأهداف المالية ومتابعة المدخرات"},z=D[o]||D.summary,p=n.periodLabelAr||(n.startDate&&n.endDate?`من ${n.startDate} إلى ${n.endDate}`:"كافة الفترات المسجلة"),w=n.selectedWallets&&n.selectedWallets.length>0?n.isAllWallets?`كافة المحافظ المالية (${n.selectedWallets.length} محافظ)`:n.selectedWallets.map(c=>c.name).join(" ، "):n.walletNameAr||"كافة المحافظ المالية",k=n.currenciesInScope&&n.currenciesInScope.length>0?n.currenciesInScope.map(c=>`${c.nameAr} (${c.code})`).join(" ، "):d,F=(c,f)=>`
    <div style="margin-bottom: 14px;">
      <table style="width: 100%; border-collapse: collapse; border-bottom: 2px solid #0f172a; padding-bottom: 10px; table-layout: fixed;">
        <tr>
          <td style="width: 64%; text-align: right; vertical-align: middle; padding: 0 0 10px 10px;">
            <div style="font-size: 12px; font-weight: 700; color: #b45309; line-height: 18px; margin-bottom: 3px;">
              تطبيق ثَـــري للإدارة المالية الذكية
            </div>
            <div style="font-size: 18px; font-weight: 800; color: #0f172a; line-height: 26px;">
              ${B(z)}
            </div>
          </td>
          <td style="width: 36%; text-align: left; vertical-align: middle; padding: 0 0 10px 0;">
            <table style="width: 100%; border-collapse: collapse; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px;">
              <tr>
                <td style="padding: 8px 12px; text-align: right;">
                  <div style="font-size: 11px; font-weight: 700; color: #0f172a; line-height: 17px;">
                    الحساب: ${B(h.name)}
                  </div>
                  <div style="font-size: 10px; font-weight: 500; color: #475569; line-height: 16px; margin-top: 2px;">
                    تاريخ الإصدار: ${B(a.generatedAtFormattedAr)}
                  </div>
                  <div style="font-size: 10px; font-weight: 700; color: #b45309; line-height: 15px; margin-top: 2px;">
                    صفحة ${c} من ${f}
                  </div>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </div>
  `,O=(c,f)=>`
    <div style="margin-bottom: 12px;">
      <table style="width: 100%; border-collapse: collapse; border-bottom: 1.5px solid #cbd5e1; padding-bottom: 8px; table-layout: fixed;">
        <tr>
          <td style="width: 68%; text-align: right; vertical-align: middle; padding-bottom: 6px;">
            <div style="font-size: 13px; font-weight: 800; color: #0f172a; line-height: 20px;">
              <span style="display:inline-block; background:#0f172a; color:#fbbf24; padding:1px 8px; border-radius:4px; font-size:10.5px; margin-left:6px;">ثري</span>
              ${B(z)} (تابع)
            </div>
          </td>
          <td style="width: 32%; text-align: left; vertical-align: middle; padding-bottom: 6px;">
            <div style="font-size: 10.5px; font-weight: 700; color: #334155; line-height: 18px;">
              الحساب: ${B(h.name)} &nbsp;|&nbsp; صفحة ${c} من ${f}
            </div>
          </td>
        </tr>
      </table>
    </div>
  `,S=()=>`
    <table style="width: 100%; border-collapse: collapse; background: #f8fafc; border: 1px solid #cbd5e1; margin-bottom: 12px; table-layout: fixed;">
      <tr>
        <td style="width: 30%; padding: 8px 10px; text-align: right; vertical-align: top; border-left: 1px solid #cbd5e1;">
          <div style="font-size: 9.5px; font-weight: 700; color: #64748b; line-height: 15px; margin-bottom: 3px;">
            نطاق المحافظ المشمولة
          </div>
          <div style="font-size: 11px; font-weight: 700; color: #0f172a; line-height: 17px;">
            ${B(w)}
          </div>
        </td>
        <td style="width: 26%; padding: 8px 10px; text-align: right; vertical-align: top; border-left: 1px solid #cbd5e1;">
          <div style="font-size: 9.5px; font-weight: 700; color: #64748b; line-height: 15px; margin-bottom: 3px;">
            العملات المعتمدة
          </div>
          <div style="font-size: 10.5px; font-weight: 700; color: #065f46; line-height: 17px;">
            ${B(k)}
          </div>
        </td>
        <td style="width: 24%; padding: 8px 10px; text-align: right; vertical-align: top; border-left: 1px solid #cbd5e1;">
          <div style="font-size: 9.5px; font-weight: 700; color: #64748b; line-height: 15px; margin-bottom: 3px;">
            الفترة الزمنية
          </div>
          <div style="font-size: 10.5px; font-weight: 700; color: #0f172a; line-height: 17px;">
            ${B(p)}
          </div>
        </td>
        <td style="width: 20%; padding: 8px 10px; text-align: right; vertical-align: top;">
          <div style="font-size: 9.5px; font-weight: 700; color: #64748b; line-height: 15px; margin-bottom: 3px;">
            إجمالي العمليات
          </div>
          <div style="font-size: 11px; font-weight: 800; color: #0f172a; line-height: 17px;">
            ${u.length} عملية مسجلة
          </div>
        </td>
      </tr>
    </table>
  `,v=()=>`
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 14px; table-layout: fixed;">
      <tr>
        <td style="width: 25%; padding: 0 0 0 6px;">
          <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-top: 3px solid #d97706; padding: 8px 10px; text-align: right;">
            <div style="font-size: 9.5px; font-weight: 700; color: #475569; line-height: 15px; margin-bottom: 3px;">
              الرصيد الافتتاحي العام
            </div>
            <div style="font-size: 13px; font-weight: 800; color: #0f172a; line-height: 19px;">
              ${j(l.openingBalance,r)}
            </div>
          </div>
        </td>
        <td style="width: 25%; padding: 0 3px;">
          <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-top: 3px solid #16a34a; padding: 8px 10px; text-align: right;">
            <div style="font-size: 9.5px; font-weight: 700; color: #166534; line-height: 15px; margin-bottom: 3px;">
              إجمالي المقبوضات (الوارد)
            </div>
            <div style="font-size: 13px; font-weight: 800; color: #15803d; line-height: 19px;">
              ${j(l.totalIncome,r,"+")}
            </div>
          </div>
        </td>
        <td style="width: 25%; padding: 0 3px;">
          <div style="background: #fff1f2; border: 1px solid #fecdd3; border-top: 3px solid #e11d48; padding: 8px 10px; text-align: right;">
            <div style="font-size: 9.5px; font-weight: 700; color: #9f1239; line-height: 15px; margin-bottom: 3px;">
              إجمالي المنصرفات (الصادر)
            </div>
            <div style="font-size: 13px; font-weight: 800; color: #be123c; line-height: 19px;">
              ${j(l.totalExpense,r,"-")}
            </div>
          </div>
        </td>
        <td style="width: 25%; padding: 0 6px 0 0;">
          <div style="background: #0f172a; border: 1px solid #0f172a; border-top: 3px solid #fbbf24; padding: 8px 10px; text-align: right;">
            <div style="font-size: 9.5px; font-weight: 700; color: #cbd5e1; line-height: 15px; margin-bottom: 3px;">
              الرصيد الختامي الموحد
            </div>
            <div style="font-size: 13px; font-weight: 800; color: #fbbf24; line-height: 19px;">
              ${j(l.closingBalance,r)}
            </div>
          </div>
        </td>
      </tr>
    </table>
  `,_=c=>!c||c.length===0?"":`
      <div style="margin-bottom: 14px;">
        <div style="font-size: 12px; font-weight: 800; color: #0f172a; line-height: 20px; margin-bottom: 6px;">
          ملخص أرصدة وحركة المحافظ المالية (تفصيل كل محفظة على حدة لسهولة المراجعة)
        </div>
        <table class="report-table">
          <thead>
            <tr>
              <th style="width: 20%; text-align: right;">اسم المحفظة</th>
              <th style="width: 13%; text-align: center;">العملة</th>
              <th style="width: 15%; text-align: right;">الرصيد الافتتاحي</th>
              <th style="width: 15%; text-align: right; color: #86efac;">إجمالي الوارد (+)</th>
              <th style="width: 15%; text-align: right; color: #fca5a5;">إجمالي المنصرف (-)</th>
              <th style="width: 15%; text-align: right; color: #fde68a;">الرصيد الختامي (=)</th>
              <th style="width: 7%; text-align: center;">العمليات</th>
            </tr>
          </thead>
          <tbody>
            ${c.map(f=>{const M=f.metadata?.symbol||f.currencyCode;return`
                <tr>
                  <td style="text-align: right; font-weight: 800; color: #0f172a;">${B(f.walletName)}</td>
                  <td style="text-align: center; white-space: nowrap;">${$e(f.currencyCode)}</td>
                  <td style="text-align: right; font-weight: 700; color: #334155; white-space: nowrap;">${j(f.openingBalance,M)}</td>
                  <td style="text-align: right; font-weight: 800; color: #15803d; white-space: nowrap;">${j(f.totalIncome,M,"+")}</td>
                  <td style="text-align: right; font-weight: 800; color: #be123c; white-space: nowrap;">${j(f.totalExpense,M,"-")}</td>
                  <td style="text-align: right; font-weight: 800; color: #0f172a; background: #fffbeb; white-space: nowrap;">${j(f.closingBalance,M)}</td>
                  <td style="text-align: center; font-weight: 700; color: #475569;">${f.transactions.length}</td>
                </tr>
              `}).join("")}
          </tbody>
        </table>
      </div>
    `,y=(c,f)=>`
    <table style="width: 100%; border-collapse: collapse; border-top: 1px solid #cbd5e1; padding-top: 6px; margin-top: 8px; table-layout: fixed;">
      <tr>
        <td style="text-align: right; vertical-align: middle; font-size: 9.5px; font-weight: 700; color: #64748b; line-height: 16px; width: 70%;">
          تطبيق ثـري للإدارة المالية الذكية • ${B(z)}
        </td>
        <td style="text-align: left; vertical-align: middle; font-size: 9.5px; font-weight: 800; color: #0f172a; line-height: 16px; width: 30%;">
          صفحة ${c} من ${f}
        </td>
      </tr>
    </table>
  `,H=c=>`
    <thead>
      <tr style="border-bottom: 2px solid #d97706;">
        <th style="width: 6%; text-align: center; background: #0f172a; color: #ffffff; padding: 9px 6px; font-size: 11px;">م</th>
        <th style="width: 14%; text-align: center; background: #0f172a; color: #ffffff; padding: 9px 6px; font-size: 11px;">التاريخ</th>
        <th style="width: 34%; text-align: right; background: #0f172a; color: #ffffff; padding: 9px 10px; font-size: 11px;">البيان وتفاصيل العملية</th>
        <th style="width: 14%; text-align: right; background: #0f172a; color: #ffffff; padding: 9px 8px; font-size: 11px;">التصنيف</th>
        <th style="width: 10%; text-align: right; background: #0f172a; color: #fca5a5; padding: 9px 8px; font-size: 11px;">منصرف (-)</th>
        <th style="width: 10%; text-align: right; background: #0f172a; color: #86efac; padding: 9px 8px; font-size: 11px;">وارد (+)</th>
        <th style="width: 12%; text-align: right; background: #0f172a; color: #fde68a; padding: 9px 8px; font-size: 11px;">الرصيد (${B(c)})</th>
      </tr>
    </thead>
  `,L=(c,f)=>{const M=c.walletEntryDirection?c.walletEntryDirection==="inflow":c.type==="income",E=!M,T=c.walletRunningBalance!==void 0?c.walletRunningBalance:c.currencyRunningBalance!==void 0?c.currencyRunningBalance:c.runningBalance;return`
      <tr>
        <td style="text-align: center; color: #475569; font-size: 10.5px; padding: 8px 6px; font-weight: 700;">
          ${Math.round(f)+1}
        </td>
        <td style="text-align: center; font-size: 10.5px; color: #1e293b; white-space: nowrap; padding: 8px 6px; font-weight: 700;">
          <span dir="ltr" style="display:inline-block; unicode-bidi:isolate;">${B(ie(c.date))}</span>
        </td>
        <td style="text-align: right; color: #0f172a; padding: 8px 10px;">
          <div style="font-size: 11px; line-height: 18px; font-weight: 700; color: #0f172a;">
            ${B(c.note||c.categoryName)}
          </div>
          ${c.conversionNote?`
            <div style="font-size: 9.5px; color: #b45309; line-height: 15px; margin-top: 2px; font-weight: 600;">
              ${B(c.conversionNote)}
            </div>
          `:""}
        </td>
        <td style="text-align: right; font-weight: 700; color: #334155; font-size: 10.5px; padding: 8px 8px;">
          ${B(c.categoryName)}
        </td>
        <td style="text-align: right; font-weight: 800; color: #be123c; white-space: nowrap; font-size: 11px; padding: 8px 8px;">
          ${E?oe(c.originalAmount,"-"):"—"}
        </td>
        <td style="text-align: right; font-weight: 800; color: #15803d; white-space: nowrap; font-size: 11px; padding: 8px 8px;">
          ${M?oe(c.originalAmount,"+"):"—"}
        </td>
        <td style="text-align: right; font-weight: 800; color: #0f172a; white-space: nowrap; font-size: 11px; background: #fffbeb; padding: 8px 8px;">
          ${T!==void 0?oe(T):"—"}
        </td>
      </tr>
    `},$=[];if(o==="detailed"){const c=m&&m.length>0?m:[{walletId:"all",walletName:n.walletNameAr||"كافة المحافظ",walletColor:"#d97706",currencyCode:d,metadata:n.baseCurrency,openingBalance:l.openingBalance,totalIncome:l.totalIncome,totalExpense:l.totalExpense,netAmount:l.netSavings,closingBalance:l.closingBalance,convertedClosingToBase:l.closingBalance,transactions:u}],f=[];let M=[],T=c.length>1?c.length+2:0;const K=11,V=14;c.forEach(P=>{const q=P.transactions||[],J=P.metadata?.symbol||P.currencyCode;let N=0;if(q.length===0){const he=f.length===0?K:V;T+3>he&&M.length>0&&(f.push(M),M=[],T=0),M.push({walletId:P.walletId,walletName:P.walletName,currencyCode:P.currencyCode,sym:J,openingBal:P.openingBalance,income:P.totalIncome,expense:P.totalExpense,closingBal:P.closingBalance,totalWalletTxs:0,isContinuation:!1,chunk:[],startIndex:0}),T+=3;return}let ce=!0;for(;N<q.length;){(f.length===0?K:V)-T<4&&M.length>0&&(f.push(M),M=[],T=0);const be=f.length===0?K:V,Y=Math.floor(be-T),De=Math.min(Math.max(2,Y-2),q.length-N),ye=q.slice(N,N+De);M.push({walletId:P.walletId,walletName:P.walletName,currencyCode:P.currencyCode,sym:J,openingBal:P.openingBalance,income:P.totalIncome,expense:P.totalExpense,closingBal:P.closingBalance,totalWalletTxs:q.length,isContinuation:!ce,chunk:ye,startIndex:N}),T+=ye.length+3,N+=ye.length,ce=!1,T>=be&&(f.push(M),M=[],T=0)}}),M.length>0&&f.push(M);const X=Math.max(1,f.length);f.forEach((P,q)=>{const J=q+1,N=J===1,ce=N?F(J,X):O(J,X),he=N?`
          ${S()}
          ${v()}
          ${c.length>1?_(c):""}
        `:"",ee=P.map(Y=>{const ye=`
          <table style="width: 100%; border-collapse: collapse; background: #f1f5f9; border: 1.5px solid #94a3b8; margin: 10px 0 4px 0; table-layout: fixed;">
            <tr>
              <td style="width: 32%; padding: 7px 10px; text-align: right; vertical-align: middle; border-left: 1px solid #cbd5e1; background: #e2e8f0;">
                <div style="font-size: 9px; font-weight: 700; color: #475569; line-height: 15px; margin-bottom: 2px;">${Y.isContinuation?"تابع كشف حساب المحفظة":`كشف حساب محفظة (${Y.totalWalletTxs} عملية)`} &nbsp; ${$e(Y.currencyCode)}</div>
                <div style="font-size: 11.5px; font-weight: 800; color: #0f172a; line-height: 18px;">${B(Y.walletName)}</div>
              </td>
              <td style="width: 17%; padding: 7px 8px; text-align: right; vertical-align: middle; border-left: 1px solid #cbd5e1;">
                <div style="font-size: 9px; font-weight: 700; color: #64748b; line-height: 14px;">الرصيد الافتتاحي</div>
                <div style="font-size: 11px; font-weight: 800; color: #0f172a; line-height: 17px;">${j(Y.openingBal,Y.sym)}</div>
              </td>
              <td style="width: 17%; padding: 7px 8px; text-align: right; vertical-align: middle; border-left: 1px solid #cbd5e1;">
                <div style="font-size: 9px; font-weight: 700; color: #166534; line-height: 14px;">إجمالي الوارد (+)</div>
                <div style="font-size: 11px; font-weight: 800; color: #15803d; line-height: 17px;">${j(Y.income,Y.sym,"+")}</div>
              </td>
              <td style="width: 17%; padding: 7px 8px; text-align: right; vertical-align: middle; border-left: 1px solid #cbd5e1;">
                <div style="font-size: 9px; font-weight: 700; color: #9f1239; line-height: 14px;">إجمالي المنصرف (-)</div>
                <div style="font-size: 11px; font-weight: 800; color: #be123c; line-height: 17px;">${j(Y.expense,Y.sym,"-")}</div>
              </td>
              <td style="width: 17%; padding: 7px 8px; text-align: right; vertical-align: middle; background: #fffbeb;">
                <div style="font-size: 9px; font-weight: 700; color: #92400e; line-height: 14px;">الرصيد الختامي (=)</div>
                <div style="font-size: 11.5px; font-weight: 800; color: #0f172a; line-height: 17px;">${j(Y.closingBal,Y.sym)}</div>
              </td>
            </tr>
          </table>
        `,Ie=Y.chunk.map((Fe,He)=>L(Fe,Y.startIndex+He)).join("");return`
          <div style="margin-bottom: 12px;">
            ${ye}
            <table class="report-table">
              ${H(Y.sym)}
              <tbody>
                ${Ie||'<tr><td colspan="7" style="text-align: center; padding: 14px; color: #64748b; font-weight: 700;">لا توجد عمليات مسجلة في هذه المحفظة خلال الفترة المحددة</td></tr>'}
              </tbody>
            </table>
          </div>
        `}).join(""),be=`
        <div class="report-page">
          <div style="width: 100%;">
            ${ce}
            ${he}
            ${ee}
          </div>
          <div class="page-footer-container">
            ${y(J,X)}
          </div>
        </div>
      `;$.push(be)})}else if(o==="category"){const c=C||[],f=c.reduce((X,P)=>X+(P.budgetAmount||0),0),M=c.reduce((X,P)=>X+(P.remainingAmount||0),0),E=f>0?l.totalExpense/f*100:0,T=14,K=[];if(c.length<=T)K.push(c);else for(let X=0;X<c.length;X+=T)K.push(c.slice(X,X+T));const V=Math.max(1,K.length);K.forEach((X,P)=>{const q=P+1,J=q===1,N=J?F(q,V):O(q,V),ce=J?`
        ${S()}
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 12px; table-layout: fixed;">
          <tr>
            <td style="width: 25%; padding: 0 0 0 6px;">
              <div style="background: #f8fafc; border: 1px solid #cbd5e1; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #475569; line-height: 15px;">الميزانية المعتمدة</div>
                <div style="font-size: 13px; font-weight: 800; color: #0f172a; line-height: 19px; margin-top: 2px;">${G(f)} ${B(r)}</div>
              </div>
            </td>
            <td style="width: 25%; padding: 0 3px;">
              <div style="background: #fff1f2; border: 1px solid #fecdd3; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #9f1239; line-height: 15px;">الإنفاق الفعلي</div>
                <div style="font-size: 13px; font-weight: 800; color: #be123c; line-height: 19px; margin-top: 2px;">-${G(l.totalExpense)} ${B(r)}</div>
              </div>
            </td>
            <td style="width: 25%; padding: 0 3px;">
              <div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #166534; line-height: 15px;">المتبقي من الميزانية</div>
                <div style="font-size: 13px; font-weight: 800; color: #15803d; line-height: 19px; margin-top: 2px;">${G(M)} ${B(r)}</div>
              </div>
            </td>
            <td style="width: 25%; padding: 0 6px 0 0;">
              <div style="background: #0f172a; border: 1px solid #0f172a; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #cbd5e1; line-height: 15px;">نسبة الاستهلاك</div>
                <div style="font-size: 13px; font-weight: 800; color: #fbbf24; line-height: 19px; margin-top: 2px;">${E.toFixed(1)}%</div>
              </div>
            </td>
          </tr>
        </table>
      `:"",he=X.map(ee=>`
        <tr>
          <td style="text-align: right; font-weight: 800; color: #0f172a;">${B(ee.categoryName)}</td>
          <td style="text-align: right; font-weight: 700;">${G(ee.budgetAmount)} ${B(r)}</td>
          <td style="text-align: right; font-weight: 800; color: #be123c;">${G(ee.spentAmount)} ${B(r)}</td>
          <td style="text-align: right; font-weight: 800; color: ${ee.remainingAmount<0?"#be123c":"#15803d"};">${G(ee.remainingAmount)} ${B(r)}</td>
          <td style="text-align: center; font-weight: 800;">${ee.percentageUsed.toFixed(1)}%</td>
          <td style="text-align: center; font-weight: 700; color: ${ee.isOverBudget?"#be123c":"#15803d"};">${B(ee.statusLabelAr)}</td>
        </tr>
      `).join("");$.push(`
        <div class="report-page">
          <div style="width: 100%;">
            ${N}
            ${ce}
            <table class="report-table">
              <thead>
                <tr>
                  <th style="width: 24%; text-align: right;">التصنيف المالي</th>
                  <th style="width: 17%; text-align: right;">الميزانية المعتمدة</th>
                  <th style="width: 17%; text-align: right;">الإنفاق الفعلي</th>
                  <th style="width: 17%; text-align: right;">المتبقي</th>
                  <th style="width: 11%; text-align: center;">الاستهلاك</th>
                  <th style="width: 14%; text-align: center;">الحالة</th>
                </tr>
              </thead>
              <tbody>
                ${he||'<tr><td colspan="6" style="text-align: center; padding: 16px; color: #64748b;">لا توجد ميزانيات مسجلة</td></tr>'}
              </tbody>
            </table>
          </div>
          <div class="page-footer-container">
            ${y(q,V)}
          </div>
        </div>
      `)})}else if(o==="debts"){const c=x?.items||[],f=14,M=[];if(c.length<=f)M.push(c);else for(let T=0;T<c.length;T+=f)M.push(c.slice(T,T+f));const E=Math.max(1,M.length);M.forEach((T,K)=>{const V=K+1,X=V===1,P=X?F(V,E):O(V,E),q=X?`
        ${S()}
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 12px; table-layout: fixed;">
          <tr>
            <td style="width: 33.33%; padding: 0 0 0 6px;">
              <div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #166534; line-height: 15px;">مستحقات لك (ديون لي)</div>
                <div style="font-size: 13px; font-weight: 800; color: #15803d; line-height: 19px; margin-top: 2px;">+${G(x?.totalReceivable)} ${B(r)}</div>
              </div>
            </td>
            <td style="width: 33.33%; padding: 0 3px;">
              <div style="background: #fff1f2; border: 1px solid #fecdd3; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #9f1239; line-height: 15px;">التزامات عليك (ديون علي)</div>
                <div style="font-size: 13px; font-weight: 800; color: #be123c; line-height: 19px; margin-top: 2px;">-${G(x?.totalPayable)} ${B(r)}</div>
              </div>
            </td>
            <td style="width: 33.33%; padding: 0 6px 0 0;">
              <div style="background: #0f172a; border: 1px solid #0f172a; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #cbd5e1; line-height: 15px;">صافي موقف الديون</div>
                <div style="font-size: 13px; font-weight: 800; color: #fbbf24; line-height: 19px; margin-top: 2px;">${G(x?.netDebtPosition)} ${B(r)}</div>
              </div>
            </td>
          </tr>
        </table>
      `:"",J=T.map(N=>`
        <tr>
          <td style="text-align: right; font-weight: 800; color: #0f172a;">${B(N.personName)}</td>
          <td style="text-align: center; font-weight: 700; color: ${N.type==="to_me"?"#15803d":"#be123c"};">${B(N.typeLabelAr)}</td>
          <td style="text-align: right; font-weight: 700; white-space: nowrap;">${j(N.originalAmount,N.currency)}</td>
          <td style="text-align: right; font-weight: 700; color: #15803d; white-space: nowrap;">${j(N.paidAmount,N.currency)}</td>
          <td style="text-align: right; font-weight: 800; color: #be123c; white-space: nowrap;">${j(N.remainingAmount,N.currency)}</td>
          <td style="text-align: center; font-size: 10px; white-space: nowrap;"><span dir="ltr" style="display:inline-block; unicode-bidi:isolate;">${B(ie(N.dueDate))}</span></td>
          <td style="text-align: center; font-weight: 700;">${B(N.statusLabelAr)}</td>
        </tr>
      `).join("");$.push(`
        <div class="report-page">
          <div style="width: 100%;">
            ${P}
            ${q}
            <table class="report-table">
              <thead>
                <tr>
                  <th style="width: 22%; text-align: right;">الطرف / الاسم</th>
                  <th style="width: 14%; text-align: center;">نوع الدين</th>
                  <th style="width: 16%; text-align: right;">المبلغ الأصلي</th>
                  <th style="width: 15%; text-align: right;">المسدد</th>
                  <th style="width: 15%; text-align: right;">المتبقي</th>
                  <th style="width: 9%; text-align: center;">الاستحقاق</th>
                  <th style="width: 9%; text-align: center;">الحالة</th>
                </tr>
              </thead>
              <tbody>
                ${J||'<tr><td colspan="7" style="text-align: center; padding: 16px; color: #64748b;">لا توجد ديون مسجلة</td></tr>'}
              </tbody>
            </table>
          </div>
          <div class="page-footer-container">
            ${y(V,E)}
          </div>
        </div>
      `)})}else if(o==="savings_goals"){const c=b?.items||[],f=14,M=[];if(c.length<=f)M.push(c);else for(let T=0;T<c.length;T+=f)M.push(c.slice(T,T+f));const E=Math.max(1,M.length);M.forEach((T,K)=>{const V=K+1,X=V===1,P=X?F(V,E):O(V,E),q=X?`
        ${S()}
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 12px; table-layout: fixed;">
          <tr>
            <td style="width: 33.33%; padding: 0 0 0 6px;">
              <div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #166534; line-height: 15px;">إجمالي المدخر الفعلي</div>
                <div style="font-size: 13px; font-weight: 800; color: #15803d; line-height: 19px; margin-top: 2px;">${G(b?.totalSavedAmount)} ${B(r)}</div>
              </div>
            </td>
            <td style="width: 33.33%; padding: 0 3px;">
              <div style="background: #f8fafc; border: 1px solid #cbd5e1; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #475569; line-height: 15px;">إجمالي المستهدف المالي</div>
                <div style="font-size: 13px; font-weight: 800; color: #0f172a; line-height: 19px; margin-top: 2px;">${G(b?.totalTargetAmount)} ${B(r)}</div>
              </div>
            </td>
            <td style="width: 33.33%; padding: 0 6px 0 0;">
              <div style="background: #0f172a; border: 1px solid #0f172a; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #cbd5e1; line-height: 15px;">نسبة الإنجاز العامة</div>
                <div style="font-size: 13px; font-weight: 800; color: #fbbf24; line-height: 19px; margin-top: 2px;">${(b?.overallProgressPercent||0).toFixed(1)}%</div>
              </div>
            </td>
          </tr>
        </table>
      `:"",J=T.map(N=>`
        <tr>
          <td style="text-align: right; font-weight: 800; color: #0f172a;">${B(N.name)}</td>
          <td style="text-align: right; font-weight: 700; white-space: nowrap;">${j(N.convertedTarget,r)}</td>
          <td style="text-align: right; font-weight: 800; color: #15803d; white-space: nowrap;">${j(N.convertedCurrent,r)}</td>
          <td style="text-align: right; font-weight: 700; white-space: nowrap;">${j(N.remainingAmount,r)}</td>
          <td style="text-align: center; font-weight: 800;">${N.progressPercent.toFixed(1)}%</td>
          <td style="text-align: center; font-size: 10px; white-space: nowrap;"><span dir="ltr" style="display:inline-block; unicode-bidi:isolate;">${B(ie(N.deadline))}</span></td>
          <td style="text-align: center; font-weight: 700; color: ${N.isCompleted?"#15803d":"#b45309"};">${N.isCompleted?"مكتمل":"قيد الإنجاز"}</td>
        </tr>
      `).join("");$.push(`
        <div class="report-page">
          <div style="width: 100%;">
            ${P}
            ${q}
            <table class="report-table">
              <thead>
                <tr>
                  <th style="width: 24%; text-align: right;">اسم الهدف المالي</th>
                  <th style="width: 16%; text-align: right;">المستهدف</th>
                  <th style="width: 16%; text-align: right;">المدخر الحالي</th>
                  <th style="width: 16%; text-align: right;">المتبقي</th>
                  <th style="width: 10%; text-align: center;">الإنجاز</th>
                  <th style="width: 9%; text-align: center;">التاريخ</th>
                  <th style="width: 9%; text-align: center;">الحالة</th>
                </tr>
              </thead>
              <tbody>
                ${J||'<tr><td colspan="7" style="text-align: center; padding: 16px; color: #64748b;">لا توجد أهداف مسجلة</td></tr>'}
              </tbody>
            </table>
          </div>
          <div class="page-footer-container">
            ${y(V,E)}
          </div>
        </div>
      `)})}else if(o==="wealth")$.push(`
      <div class="report-page">
        <div style="width: 100%;">
          ${F(1,1)}
          ${S()}
          ${v()}
          ${_(m)}

          <div style="font-size: 12px; font-weight: 800; color: #0f172a; line-height: 20px; margin: 12px 0 6px 0;">
            توزيع السيولة والأرصدة حسب العملات
          </div>
          <table class="report-table">
            <thead>
              <tr>
                <th style="width: 22%; text-align: right;">العملة</th>
                <th style="width: 10%; text-align: center;">الرمز</th>
                <th style="width: 14%; text-align: right;">الرصيد الافتتاحي</th>
                <th style="width: 14%; text-align: right; color: #86efac;">إجمالي الوارد (+)</th>
                <th style="width: 14%; text-align: right; color: #fca5a5;">إجمالي المنصرف (-)</th>
                <th style="width: 14%; text-align: right; color: #fde68a;">الرصيد الختامي</th>
                <th style="width: 12%; text-align: right;">المعادل (${B(r)})</th>
              </tr>
            </thead>
            <tbody>
              ${i.map(c=>`
                <tr>
                  <td style="text-align: right; font-weight: 800;">${B(c.metadata?.nameAr||c.code)}</td>
                  <td style="text-align: center; white-space: nowrap;">${$e(c.code)}</td>
                  <td style="text-align: right; font-weight: 700; white-space: nowrap;">${oe(c.openingBalance)}</td>
                  <td style="text-align: right; font-weight: 800; color: #15803d; white-space: nowrap;">${oe(c.income,"+")}</td>
                  <td style="text-align: right; font-weight: 800; color: #be123c; white-space: nowrap;">${oe(c.expense,"-")}</td>
                  <td style="text-align: right; font-weight: 800; background: #fffbeb; white-space: nowrap;">${oe(c.closingBalance)}</td>
                  <td style="text-align: right; font-weight: 800; color: #b45309; white-space: nowrap;">${oe(c.convertedClosingToBase||c.convertedNetToBase)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
        <div class="page-footer-container">
          ${y(1,1)}
        </div>
      </div>
    `);else{const c=s.slice(0,6);$.push(`
      <div class="report-page">
        <div style="width: 100%;">
          ${F(1,1)}
          ${S()}
          ${v()}

          <!-- Wallet-by-Wallet Breakdown Table for Easy Review -->
          ${_(m)}

          <!-- Multi-Currency Matrix -->
          ${i.length>0?`
            <div style="font-size: 12px; font-weight: 800; color: #0f172a; line-height: 20px; margin: 10px 0 6px 0;">
              ملخص الأرصدة والعمليات حسب العملات
            </div>
            <table class="report-table" style="margin-bottom: 12px;">
              <thead>
                <tr>
                  <th style="width: 22%; text-align: right;">العملة</th>
                  <th style="width: 15%; text-align: right;">الرصيد الافتتاحي</th>
                  <th style="width: 16%; text-align: right; color: #86efac;">+ المقبوضات</th>
                  <th style="width: 16%; text-align: right; color: #fca5a5;">- المنصرفات</th>
                  <th style="width: 15%; text-align: right;">= الصافي</th>
                  <th style="width: 16%; text-align: right; color: #fde68a;">الرصيد الختامي</th>
                </tr>
              </thead>
              <tbody>
                ${i.map(f=>`
                  <tr>
                    <td style="text-align: right; font-weight: 800;">${B(f.metadata?.nameAr||f.code)} &nbsp; ${$e(f.code)}</td>
                    <td style="text-align: right; font-weight: 700; white-space: nowrap;">${j(f.openingBalance,f.metadata?.symbol||"")}</td>
                    <td style="text-align: right; font-weight: 800; color: #15803d; white-space: nowrap;">${j(f.income,f.metadata?.symbol||"","+")}</td>
                    <td style="text-align: right; font-weight: 800; color: #be123c; white-space: nowrap;">${j(f.expense,f.metadata?.symbol||"","-")}</td>
                    <td style="text-align: right; font-weight: 800; white-space: nowrap;">${j(f.net,f.metadata?.symbol||"","auto")}</td>
                    <td style="text-align: right; font-weight: 800; background: #fffbeb; white-space: nowrap;">${j(f.closingBalance,f.metadata?.symbol||"")}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          `:""}

          <!-- Top Expense Categories Table -->
          <div style="font-size: 12px; font-weight: 800; color: #0f172a; line-height: 20px; margin: 10px 0 6px 0;">
            أبرز بنود وتصنيفات المصروفات
          </div>
          <table class="report-table">
            <thead>
              <tr>
                <th style="width: 45%; text-align: right;">اسم التصنيف</th>
                <th style="width: 20%; text-align: center;">عدد العمليات</th>
                <th style="width: 20%; text-align: right;">إجمالي المبلغ</th>
                <th style="width: 15%; text-align: center;">النسبة</th>
              </tr>
            </thead>
            <tbody>
              ${c.map(f=>`
                <tr>
                  <td style="text-align: right; font-weight: 800;">${B(f.name)}</td>
                  <td style="text-align: center; font-weight: 700;">${f.transactionCount}</td>
                  <td style="text-align: right; font-weight: 800; color: #be123c;">${G(f.totalAmount)} ${B(r)}</td>
                  <td style="text-align: center; font-weight: 700;">${Math.round(f.percentageOfTotal||0)}%</td>
                </tr>
              `).join("")}
              ${c.length===0?'<tr><td colspan="4" style="text-align: center; color: #64748b; padding: 12px;">لا توجد مصروفات مسجلة</td></tr>':""}
            </tbody>
          </table>
        </div>

        <div class="page-footer-container">
          ${y(1,1)}
        </div>
      </div>
    `)}return`<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <title>تقرير ثري المالي</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 0;
    }
    *, *:before, *:after {
      box-sizing: border-box !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body, .report-page, .report-page * {
      font-family: 'Tajawal', 'Readex Pro', 'Segoe UI', Tahoma, Arial, sans-serif !important;
      letter-spacing: 0px !important;
      word-spacing: 1px !important;
      -webkit-font-smoothing: antialiased;
    }
    html, body {
      background: #ffffff;
      color: #0f172a;
      direction: rtl;
      margin: 0;
      padding: 0;
      width: 794px;
      font-size: 11px;
      line-height: 18px;
    }
    .report-page {
      width: 794px;
      min-height: 1122px;
      height: 1122px;
      max-height: 1122px;
      padding: 28px 32px 24px 32px;
      margin: 0 auto;
      background: #ffffff;
      color: #0f172a;
      box-sizing: border-box;
      position: relative;
      overflow: hidden;
      direction: rtl;
      text-align: right;
      page-break-after: always;
      break-after: page;
    }
    .report-page:last-child {
      page-break-after: avoid;
      break-after: avoid;
      margin-bottom: 0;
    }
    .page-footer-container {
      position: absolute;
      bottom: 22px;
      left: 32px;
      right: 32px;
    }
    @media print {
      html, body {
        width: 100% !important;
        background: #ffffff !important;
      }
      .report-page {
        width: 100% !important;
        max-width: 100% !important;
        min-height: auto !important;
        height: auto !important;
        max-height: none !important;
        overflow: visible !important;
        padding: 8mm 8mm !important;
        margin: 0 !important;
        border: none !important;
        box-shadow: none !important;
        page-break-after: always !important;
        break-after: page !important;
      }
      .report-page:last-child {
        page-break-after: avoid !important;
        break-after: avoid !important;
      }
      .page-footer-container {
        position: static !important;
        margin-top: 12px !important;
      }
    }
    table.report-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 11px;
      line-height: 18px;
      margin-bottom: 10px;
      table-layout: fixed;
    }
    table.report-table thead {
      display: table-header-group;
    }
    table.report-table th {
      background-color: #0f172a;
      color: #ffffff;
      font-weight: 800;
      font-size: 11px;
      line-height: 18px;
      padding: 9px 8px;
      border: 1px solid #334155;
      white-space: nowrap;
    }
    table.report-table td {
      padding: 8px 8px;
      border: 1px solid #cbd5e1;
      color: #0f172a;
      vertical-align: middle;
      font-size: 10.5px;
      line-height: 18px;
      word-break: break-word;
      white-space: normal;
    }
    table.report-table tbody tr:nth-child(even) td {
      background-color: #f8fafc;
    }
  </style>
</head>
<body>
  ${$.join(`
`)}
</body>
</html>`}function tt(e){return new Promise(a=>{try{const o=document.createElement("iframe");o.style.position="fixed",o.style.right="0",o.style.bottom="0",o.style.width="794px",o.style.height="1122px",o.style.border="none",o.style.visibility="hidden",o.style.pointerEvents="none",document.body.appendChild(o);const h=o.contentWindow?.document;if(!h){o.parentNode&&o.parentNode.removeChild(o),a(!1);return}h.open(),h.write(e),h.close();const n=()=>{setTimeout(()=>{try{o.contentWindow?.focus(),o.contentWindow?.print()}catch{}setTimeout(()=>{o.parentNode&&o.parentNode.removeChild(o),a(!0)},1200)},350)};o.contentWindow?.document.readyState==="complete"?n():o.onload=n}catch{a(!1)}})}async function nt(e){return Ge(e)}function R(e){const a=String(e??"");return a.includes(",")||a.includes('"')||a.includes(`
`)||a.includes("\r")?`"${a.replace(/"/g,'""')}"`:a}function A(e){return e==null?"":String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function gt(e){const{metadata:a,reportType:o,account:h,scope:n,kpis:l,currencyBreakdown:i,expenseCategories:s,incomeCategories:g,walletSummaries:m,transactions:u,budgets:C=[],debts:x,goals:b}=e,r=[],d=n.baseCurrency.symbol,D=o==="summary",p={summary:"الملخص المالي التنفيذي العام",detailed:"كشف حساب العمليات والقيود التفصيلي",category:"تقرير تحليل الميزانية ومطابقة الإنفاق الفعلي",wealth:"تقرير صافي الثروة وتوزيع المحافظ والعملات",debts:"كشف الذمم والديون والالتزامات المالية",savings_goals:"تقرير الأهداف المالية ومتابعة المدخرات"}[o]||"تقرير ثري المالي";if(r.push("========================================================================================================"),r.push(`تطبيق ثـري المالي - ${p} | THARI Financial Report`),r.push("========================================================================================================"),r.push(`معرف التقرير (Report ID),${R(a.reportId)},البصمة الرقمية (Fingerprint),${R(a.fingerprint)}`),r.push(`صاحب الحساب,${R(h.name)},نوع الحساب,${R(h.accountTypeAr)},تاريخ وتوقيت الإصدار,${R(`${a.generatedAtFormattedAr} - ${a.generatedTimeFormattedAr}`)}`),r.push(`نطاق التقرير,${R(n.walletNameAr)},العملة المحددة,${R(n.currencyFilter?`${n.currencyMetadata?.nameAr} (${n.currencyMetadata?.code})`:`متعدد العملات (تقييم بـ ${n.baseCurrency.code})`)},الفترة الزمنية,${R(n.periodLabelAr)}`),r.push("--------------------------------------------------------------------------------------------------------"),r.push("المؤشرات المالية الرئيسية:"),r.push(`الرصيد الافتتاحي للفترة,${Math.round(l.openingBalance).toLocaleString()} ${d}`),r.push(`إجمالي الواردات (المقبوضات),+${Math.round(l.totalIncome).toLocaleString()} ${d},عدد عمليات الدخل,${l.incomeCount} حركة`),r.push(`إجمالي المنصرفات (المصروفات),-${Math.round(l.totalExpense).toLocaleString()} ${d},عدد عمليات الصرف,${l.expenseCount+l.transferCount} حركة`),r.push(`صافي الفائض / العجز المالي,${Math.round(l.netSavings).toLocaleString()} ${d},معدل الادخار,${l.savingsRatePercent}%`),r.push(`الرصيد الختامي للفترة,${Math.round(l.closingBalance).toLocaleString()} ${d},إجمالي عدد الحركات,${l.totalTransactions} حركة`),r.push("--------------------------------------------------------------------------------------------------------"),(o==="category"||C.length>0)&&C.length>0&&(r.push("جدول متابعة الميزانيات المحددة والإنفاق الفعلي:"),r.push(`التصنيف,الميزانية المعتمدة (${d}),الإنفاق الفعلي (${d}),المتبقي (${d}),نسبة الاستهلاك,الحالة`),C.forEach(w=>{r.push(`${R(w.categoryName)},${Math.round(w.budgetAmount).toLocaleString()},${Math.round(w.spentAmount).toLocaleString()},${Math.round(w.remainingAmount).toLocaleString()},${w.percentageUsed.toFixed(1)}%,${R(w.statusLabelAr)}`)}),r.push("--------------------------------------------------------------------------------------------------------")),(o==="debts"||x&&x.items.length>0)&&x&&(r.push("ملخص الذمم والديون:"),r.push(`إجمالي ديون لي (مستحقات),+${Math.round(x.totalReceivable).toLocaleString()} ${d},إجمالي ديون علي (التزامات),-${Math.round(x.totalPayable).toLocaleString()} ${d},صافي الموقف,${Math.round(x.netDebtPosition).toLocaleString()} ${d}`),r.push("كشف القيود والذمم:"),r.push(`الطرف / الاسم,النوع,المبلغ الأصلي,المدفوع / المسدد,المتبقي بالعملة,المعادل بـ (${d}),تاريخ الإنشاء,تاريخ الاستحقاق,الحالة,ملاحظات`),x.items.forEach(w=>{r.push(`${R(w.personName)},${R(w.typeLabelAr)},${Math.round(w.originalAmount).toLocaleString()} ${w.currency},${Math.round(w.paidAmount).toLocaleString()} ${w.currency},${Math.round(w.remainingAmount).toLocaleString()} ${w.currency},${Math.round(w.convertedRemaining).toLocaleString()} ${d},${R(w.createdAt||"-")},${R(w.dueDate||"-")},${R(w.statusLabelAr)},${R(w.note||"-")}`)}),r.push("--------------------------------------------------------------------------------------------------------")),(o==="savings_goals"||b&&b.items.length>0)&&b&&(r.push("ملخص الأهداف والمدخرات:"),r.push(`إجمالي المستهدف,+${Math.round(b.totalTargetAmount).toLocaleString()} ${d},إجمالي المجموع الفعلي,${Math.round(b.totalSavedAmount).toLocaleString()} ${d},نسبة الإنجاز العامة,${b.overallProgressPercent.toFixed(1)}%`),r.push("تفاصيل الأهداف المالية:"),r.push(`اسم الهدف,المبلغ المستهدف (${d}),المدخر الحالي (${d}),المتبقي للهدف (${d}),نسبة الإنجاز,تاريخ الهدف,الحالة`),b.items.forEach(w=>{r.push(`${R(w.name)},${Math.round(w.convertedTarget).toLocaleString()},${Math.round(w.convertedCurrent).toLocaleString()},${Math.round(w.remainingAmount).toLocaleString()},${w.progressPercent.toFixed(1)}%,${R(w.deadline||"-")},${w.isCompleted?"مكتمل":"قيد التجميع"}`)}),r.push("--------------------------------------------------------------------------------------------------------")),i.length>0&&(r.push("تحليل وتوزيع العملات (Multi-Currency Breakdown):"),r.push(`رمز العملة,اسم العملة,الرمز,عدد الحركات,الرصيد الافتتاحي,إجمالي المقبوضات,إجمالي المنصرفات,الصافي بالعملة,الرصيد الختامي,المعادل بـ (${n.baseCurrency.code})`),i.forEach(w=>{r.push(`${R(w.code)},${R(w.metadata.nameAr)},${R(w.metadata.symbol)},${w.transactionCount},${Math.round(w.openingBalance).toLocaleString()} ${w.metadata.symbol},+${Math.round(w.income).toLocaleString()} ${w.metadata.symbol},-${Math.round(w.expense).toLocaleString()} ${w.metadata.symbol},${Math.round(w.net).toLocaleString()} ${w.metadata.symbol},${Math.round(w.closingBalance).toLocaleString()} ${w.metadata.symbol},${Math.round(w.convertedClosingToBase||w.convertedNetToBase).toLocaleString()} ${d}`)}),r.push("--------------------------------------------------------------------------------------------------------")),m.length>0&&(r.push("توزيع أرصدة المحافظ المالية:"),r.push(`اسم المحفظة,العملة الأساسية,الرصيد الفعلي,الرصيد المعادل (${n.baseCurrency.code}),الحصة من إجمالي الثروة`),m.forEach(w=>{r.push(`${R(w.name)},${R(w.currencyCode)},${Math.round(w.rawBalance).toLocaleString()} ${w.currencyCode},${Math.round(w.convertedBalance).toLocaleString()} ${d},${w.percentageOfTotalWealth.toFixed(1)}%`)}),r.push("--------------------------------------------------------------------------------------------------------")),s.length>0&&(r.push("تحليل المصروفات حسب التصنيف:"),r.push(`اسم التصنيف,المبلغ المعادل (${n.baseCurrency.code}),النسبة من إجمالي المصروفات,عدد العمليات`),s.forEach(w=>{r.push(`${R(w.name)},${Math.round(w.totalAmount).toLocaleString()} ${d},${w.percentageOfTotal.toFixed(1)}%,${w.transactionCount}`)}),r.push("--------------------------------------------------------------------------------------------------------")),g.length>0&&(r.push("تحليل مصادر الدخل:"),r.push(`اسم المصدر / التصنيف,المبلغ المعادل (${n.baseCurrency.code}),النسبة من إجمالي الدخل,عدد العمليات`),g.forEach(w=>{r.push(`${R(w.name)},${Math.round(w.totalAmount).toLocaleString()} ${d},${w.percentageOfTotal.toFixed(1)}%,${w.transactionCount}`)}),r.push("--------------------------------------------------------------------------------------------------------")),o==="detailed"||o==="summary"){const w=D?u.slice(0,15):u;r.push(`جدول القيود المحاسبية والمعاملات المسجلة (${w.length} حركة معروضة):`),r.push(`رقم القيد,التاريخ,البيان / تفاصيل القيد,التصنيف,المحفظة,مدين (-),دائن (+),العملة الأصلية,المقيد/المخصوم بالمحفظة,الرصيد التراكمي للعملة,المعادل بـ (${n.baseCurrency.code}),الرصيد التراكمي الموحد`),w.forEach(k=>{const F=k.type==="income",S=k.type==="expense"||k.type==="transfer"?`-${k.originalAmount.toLocaleString()}`:"",v=F?`+${k.originalAmount.toLocaleString()}`:"",_=F?"+":"-",y=k.isCrossCurrencyWithWallet&&k.walletDeductionAmount!==void 0?`${_}${k.walletDeductionAmount.toLocaleString()} ${k.walletCurrencyCode}`:`${_}${k.originalAmount.toLocaleString()} ${k.currencyCode}`,H=k.currencyRunningBalance!==void 0?`${Math.round(k.currencyRunningBalance).toLocaleString()} ${k.currencyCode}`:"-";r.push(`${k.index},${R(k.date)},${R(k.note||k.categoryName)},${R(k.categoryName)},${R(k.walletName)},${R(S)},${R(v)},${R(k.currencyCode)},${R(y)},${R(H)},${Math.round(k.convertedAmount).toLocaleString()} ${d},${k.runningBalance!==void 0?Math.round(k.runningBalance).toLocaleString()+" "+d:"-"}`)}),r.push("--------------------------------------------------------------------------------------------------------")}return r.push("تنويه تقني,تم استخراج هذا التقرير المالي آلياً عبر تطبيق ثـري. البيانات محفوظة محلياً ومشفرة بالكامل على جهاز المستخدم."),r.push(`رمز التحقق,${R(a.fingerprint)} | QR-ENCODED`),r.push("========================================================================================================"),"\uFEFF"+r.join(`
`)}async function ot(e){const a=await Se(()=>import("./excelCompat-KE0p-zaG.js"),__vite__mapDeps([3,0,1,2])),o=a.utils.book_new(),{metadata:h,reportType:n,account:l,scope:i,kpis:s,currencyBreakdown:g,expenseCategories:m,incomeCategories:u,walletSummaries:C,transactions:x,budgets:b=[],debts:r,goals:d}=e,D=i.baseCurrency.symbol,p={summary:"الملخص المالي التنفيذي العام",detailed:"كشف القيود والمعاملات المحاسبي التفصيلي",category:"تقرير تحليل الميزانية ومطابقة الإنفاق الفعلي",wealth:"تقرير صافي الثروة وتوزيع المحافظ والعملات",debts:"كشف الذمم والديون والالتزامات المالية",savings_goals:"تقرير الأهداف المالية ومتابعة المدخرات"}[n]||"تقرير ثري المالي",w=i.selectedWallets&&i.selectedWallets.length>0?i.selectedWallets.map(v=>`${v.name} (${v.currencyCode})`).join("، "):i.walletNameAr||"كافة المحافظ المالية",k=i.currenciesInScope&&i.currenciesInScope.length>0?i.currenciesInScope.map(v=>`${v.code} (${v.symbol})`).join("، "):i.currencyFilter||"كافة العملات",F=[["تطبيق ثـري للإدارة المالية الذكية - "+p],[],["صاحب الحساب",`${l.name}`,"تاريخ الإصدار",`${h.generatedAtFormattedAr}`],["نطاق المحافظ المحددة",w,"العملات قيد التقرير",k],["فترة التقرير",i.periodLabelAr,"عملة التقييم الموحدة",`${i.baseCurrency.code} (${i.baseCurrency.symbol})`],[],["المؤشرات المالية الرئيسية (تقييم موحد)","القيمة","العملة / تفاصيل"],["الرصيد الافتتاحي للفترة",Math.round(s.openingBalance),D],["إجمالي الواردات (المقبوضات)",Math.round(s.totalIncome),`${D} (${s.incomeCount} حركة)`],["إجمالي المنصرفات (المصروفات)",Math.round(s.totalExpense),`${D} (${s.expenseCount} حركة)`],["صافي الفائض / العجز المالي",Math.round(s.netSavings),D],["معدل الادخار",`${s.savingsRatePercent}%`,""],["الرصيد الختامي للفترة",Math.round(s.closingBalance),D],["إجمالي عدد الحركات المسجلة",s.totalTransactions,"حركة"]];e.walletLedgers&&e.walletLedgers.length>0&&(F.push([]),F.push(["تفصيل أرصدة وحركة المحافظ المالية (مراجعة كل محفظة على حدة)","العملة","الرصيد الافتتاحي","إجمالي الوارد (+)","إجمالي المنصرف (-)","صافي الحركة","الرصيد الختامي (=)","عدد العمليات"]),e.walletLedgers.forEach(v=>{F.push([v.walletName,v.currencyCode,Math.round(v.openingBalance),Math.round(v.totalIncome),Math.round(v.totalExpense),Math.round(v.netAmount),Math.round(v.closingBalance),`${v.transactions.length} حركة`])})),g&&g.length>0&&(F.push([]),F.push(["مصفوفة العملات والأرصدة","الافتتاحي","الوارد (+)","المنصرف (-)","الصافي بالعملة","الختامي بالعملة","المعادل بالأساسية ("+i.baseCurrency.code+")","عدد العمليات"]),g.forEach(v=>{F.push([v.metadata?.nameAr||v.code,Math.round(v.openingBalance),Math.round(v.income),Math.round(v.expense),Math.round(v.net),Math.round(v.closingBalance),Math.round(v.convertedClosingToBase||v.convertedNetToBase),`${v.transactionCount} حركة`])}));const O=a.utils.aoa_to_sheet(F);if(O["!cols"]=[{wch:32},{wch:18},{wch:20},{wch:20},{wch:20},{wch:20},{wch:22},{wch:16}],O["!views"]=[{RTL:!0}],a.utils.book_append_sheet(o,O,"الملخص التنفيذي"),e.walletLedgers&&e.walletLedgers.length>0&&e.walletLedgers.forEach((v,_)=>{const y=v.metadata?.symbol||v.currencyCode,H=[[`كشف حساب المحفظة: ${v.walletName} (${v.currencyCode})`],[],["الرصيد الافتتاحي",Math.round(v.openingBalance),y,"إجمالي الوارد (+)",Math.round(v.totalIncome),y],["إجمالي المنصرف (-)",Math.round(v.totalExpense),y,"الرصيد الختامي (=)",Math.round(v.closingBalance),y],["صافي حركة المحفظة",Math.round(v.netAmount),y,"عدد العمليات",v.transactions.length,"عملية"],[],["م","التاريخ","البيان وتفاصيل العملية","التصنيف","منصرف / مدين (-)","وارد / دائن (+)",`رصيد المحفظة (${y})`,"ملاحظات إضافية"]];v.transactions.forEach((f,M)=>{const E=f.walletEntryDirection?f.walletEntryDirection==="inflow":f.type==="income",T=!E,K=f.walletRunningBalance!==void 0?Math.round(f.walletRunningBalance):"";H.push([M+1,f.date,f.note||f.categoryName,f.categoryName,T?Math.round(f.originalAmount):"",E?Math.round(f.originalAmount):"",K,f.conversionNote||""])});const L=a.utils.aoa_to_sheet(H);L["!cols"]=[{wch:8},{wch:14},{wch:38},{wch:18},{wch:18},{wch:18},{wch:20},{wch:26}],L["!views"]=[{RTL:!0}];const $=v.walletName.replace(/[\\/?*:[\]]/g,"").slice(0,20).trim(),c=`محفظة ${_+1} - ${$}`.slice(0,31);a.utils.book_append_sheet(o,L,c)}),x&&x.length>0){const v=[["رقم القيد","التاريخ","الوقت","البيان وتفاصيل القيد","التصنيف","المحفظة","مدين (-)","دائن (+)","العملة الأصلية","المقيد بالمحفظة","الرصيد التراكمي للعملة","المعادل بالأساسية ("+i.baseCurrency.code+")","الرصيد التراكمي الموحد","توثيق الصرف"]];x.forEach(y=>{const H=y.unifiedEntryDirection,L=H?H==="inflow":y.type==="income",$=H?H==="outflow":y.type==="expense"||y.type==="transfer",c=H==="internal",f=$&&!c?y.originalAmount:"",M=L&&!c?y.originalAmount:"",E=c?"":L?"+":"-",T=c?`تحويل داخلي (${y.originalAmount.toLocaleString()} ${y.currencyCode})`:y.isCrossCurrencyWithWallet&&y.walletDeductionAmount!==void 0?`${E}${y.walletDeductionAmount.toLocaleString()} ${y.walletCurrencyCode}`:`${E}${y.originalAmount.toLocaleString()} ${y.currencyCode}`;v.push([y.index,y.date,y.time||"",y.note||y.categoryName,y.categoryName,y.walletName,f,M,y.currencyCode,T,y.currencyRunningBalance!==void 0?Math.round(y.currencyRunningBalance):"",Math.round(y.convertedAmount),y.runningBalance!==void 0?Math.round(y.runningBalance):"",y.conversionNote||""])});const _=a.utils.aoa_to_sheet(v);_["!cols"]=[{wch:10},{wch:14},{wch:10},{wch:38},{wch:18},{wch:18},{wch:16},{wch:16},{wch:14},{wch:22},{wch:20},{wch:22},{wch:20},{wch:25}],_["!views"]=[{RTL:!0}],a.utils.book_append_sheet(o,_,"كشف الحساب العام"),e.currencyLedgers&&e.currencyLedgers.length>1&&e.currencyLedgers.forEach(y=>{const H=[[`كشف حساب المعاملات المحاسبية - عملة ${y.metadata?.nameAr||y.currencyCode} (${y.currencyCode})`],[],["الرصيد الافتتاحي",Math.round(y.openingBalance),y.metadata?.symbol||y.currencyCode,"إجمالي الإيداعات (+)",Math.round(y.totalIncome),y.metadata?.symbol||y.currencyCode],["إجمالي المسحوبات (-)",Math.round(y.totalExpense),y.metadata?.symbol||y.currencyCode,"الرصيد الختامي (=)",Math.round(y.closingBalance),y.metadata?.symbol||y.currencyCode],["صافي حركة الفترة",Math.round(y.netAmount),y.metadata?.symbol||y.currencyCode,"إجمالي عدد العمليات",y.transactions.length,"حركة"],[],["#","التاريخ","الوقت","البيان وتفاصيل القيد","التصنيف","المحفظة","مدين (-)","دائن (+)","الرصيد التراكمي للعملة","توثيق الصرف"]];y.transactions.forEach(($,c)=>{const f=$.unifiedEntryDirection,M=f?f==="inflow":$.type==="income",E=f?f==="outflow":$.type==="expense"||$.type==="transfer",T=f==="internal";H.push([c+1,$.date,$.time||"",$.note||$.categoryName,$.categoryName,$.walletName,E&&!T?$.originalAmount:"",M&&!T?$.originalAmount:"",$.currencyRunningBalance!==void 0?Math.round($.currencyRunningBalance):"",$.conversionNote||""])});const L=a.utils.aoa_to_sheet(H);L["!cols"]=[{wch:8},{wch:14},{wch:10},{wch:38},{wch:18},{wch:18},{wch:16},{wch:16},{wch:22},{wch:25}],L["!views"]=[{RTL:!0}],a.utils.book_append_sheet(o,L,`كشف (${y.currencyCode})`)})}const S=[];if(m&&m.length>0&&(S.push(["تحليل مصروفات التصنيفات","المبلغ المعادل ("+i.baseCurrency.code+")","النسبة من الإجمالي","عدد العمليات"]),m.forEach(v=>{S.push([v.name,Math.round(v.totalAmount),`${v.percentageOfTotal.toFixed(1)}%`,v.transactionCount])}),S.push([])),u&&u.length>0&&(S.push(["تحليل مصادر الدخل","المبلغ المعادل ("+i.baseCurrency.code+")","النسبة من الإجمالي","عدد العمليات"]),u.forEach(v=>{S.push([v.name,Math.round(v.totalAmount),`${v.percentageOfTotal.toFixed(1)}%`,v.transactionCount])}),S.push([])),b&&b.length>0&&(S.push(["جدول متابعة الميزانيات المعتمدة","الميزانية المحددة","المنصرف الفعلي","المتبقي","نسبة الاستهلاك","الحالة"]),b.forEach(v=>{S.push([v.categoryName,Math.round(v.budgetAmount),Math.round(v.spentAmount),Math.round(v.remainingAmount),`${v.percentageUsed.toFixed(1)}%`,v.statusLabelAr])})),S.length>0){const v=a.utils.aoa_to_sheet(S);v["!cols"]=[{wch:28},{wch:22},{wch:18},{wch:16},{wch:18},{wch:16}],v["!views"]=[{RTL:!0}],a.utils.book_append_sheet(o,v,"التصنيفات والميزانيات")}if(r&&r.items&&r.items.length>0){const v=[["ملخص الذمم والديون"],["إجمالي مستحقات لي",Math.round(r.totalReceivable),D],["إجمالي التزامات علي",Math.round(r.totalPayable),D],["صافي الموقف المالي للديون",Math.round(r.netDebtPosition),D],[],["الطرف / الاسم","النوع","المبلغ الأصلي","العملة","المسدد","المتبقي","المعادل بـ "+i.baseCurrency.code,"تاريخ الإنشاء","تاريخ الاستحقاق","الحالة","ملاحظات"]];r.items.forEach(y=>{v.push([y.personName,y.typeLabelAr,y.originalAmount,y.currency,y.paidAmount,y.remainingAmount,Math.round(y.convertedRemaining),y.createdAt||"",y.dueDate||"",y.statusLabelAr,y.note||""])});const _=a.utils.aoa_to_sheet(v);_["!cols"]=[{wch:22},{wch:16},{wch:16},{wch:10},{wch:16},{wch:16},{wch:20},{wch:14},{wch:14},{wch:14},{wch:30}],_["!views"]=[{RTL:!0}],a.utils.book_append_sheet(o,_,"كشف الديون والذمم")}if(d?.items&&d.items.length>0){const v=[["اسم الهدف المالي","المبلغ المستهدف","المبلغ المحقق","المتبقي","نسبة الإنجاز","الحالة"]];d.items.forEach(y=>{const H=y.targetAmount||0,L=y.currentAmount||0,$=y.progressPercent??(H>0?L/H*100:0);v.push([y.name,H,L,Math.max(0,H-L),`${$.toFixed(1)}%`,y.isCompleted||$>=100?"مكتمل":"قيد الإنجاز"])});const _=a.utils.aoa_to_sheet(v);_["!cols"]=[{wch:26},{wch:18},{wch:18},{wch:18},{wch:16},{wch:16}],_["!views"]=[{RTL:!0}],a.utils.book_append_sheet(o,_,"الأهداف المالية")}return o}function pt(e){const{metadata:a,reportType:o,account:h,scope:n,kpis:l,currencyBreakdown:i,expenseCategories:s,incomeCategories:g,walletSummaries:m,transactions:u,budgets:C=[],debts:x,goals:b}=e,r=A(n.baseCurrency.symbol),d=o==="summary",z={summary:"الملخص المالي التنفيذي العام",detailed:"كشف القيود والمعاملات المحاسبي التفصيلي",category:"تقرير تحليل الميزانية ومطابقة الإنفاق الفعلي",wealth:"تقرير صافي الثروة وتوزيع المحافظ والعملات",debts:"كشف الذمم والديون والالتزامات المالية",savings_goals:"تقرير الأهداف المالية ومتابعة المدخرات"}[o]||"تقرير ثري المالي";return`
<html dir="rtl" lang="ar">
<head>
<meta charset="UTF-8">
<title>تقرير ثري المالي - ${A(a.reportId)}</title>
<style>
  body { font-family: Tahoma, Arial, sans-serif; direction: rtl; color: #1e293b; padding: 20px; background: #ffffff; }
  h1 { color: #1e3a8a; font-size: 16pt; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; margin-bottom: 15px; }
  h2 { color: #334155; font-size: 12pt; margin-top: 25px; margin-bottom: 10px; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 10pt; }
  th { background-color: #1e293b; color: #ffffff; font-weight: bold; padding: 8px 10px; border: 1px solid #475569; text-align: right; }
  td { padding: 6px 10px; border: 1px solid #cbd5e1; text-align: right; color: #0f172a; }
  tr:nth-child(even) { background-color: #f8fafc; }
  .meta-table td { font-weight: bold; background: #f1f5f9; width: 25%; }
  .meta-table td.val { font-weight: normal; background: #ffffff; width: 25%; }
</style>
</head>
<body>
  <h1>تطبيق ثـري المالي - ${A(z)}</h1>
  
  <table class="meta-table">
    <tr>
      <td>معرف التقرير:</td>
      <td class="val">${A(a.reportId)}</td>
      <td>البصمة الرقمية:</td>
      <td class="val">${A(a.fingerprint)}</td>
    </tr>
    <tr>
      <td>صاحب الحساب:</td>
      <td class="val">${A(h.name)} (${A(h.accountTypeAr)})</td>
      <td>تاريخ الإصدار:</td>
      <td class="val">${A(a.generatedAtFormattedAr)} - ${A(a.generatedTimeFormattedAr)}</td>
    </tr>
    <tr>
      <td>نطاق المحافظ المحددة:</td>
      <td class="val">${n.selectedWallets&&n.selectedWallets.length>0?n.selectedWallets.map(p=>`${A(p.name)} (${A(p.currencyCode)})`).join("، "):A(n.walletNameAr||"كافة المحافظ")}</td>
      <td>العملات قيد التقرير:</td>
      <td class="val">${n.currenciesInScope&&n.currenciesInScope.length>0?n.currenciesInScope.map(p=>`${A(p.code)} (${A(p.symbol)})`).join("، "):A(n.currencyFilter||"كافة العملات")}</td>
    </tr>
    <tr>
      <td>عملة التقييم الموحدة:</td>
      <td class="val">${A(n.baseCurrency.code)} (${r})</td>
      <td>فترة التقرير:</td>
      <td class="val">${A(n.periodLabelAr)}</td>
    </tr>
  </table>

  <h2>المؤشرات المالية الرئيسية (KPIs)</h2>
  <table>
    <tr>
      <th>المؤشر المالي</th>
      <th>القيمة</th>
      <th>مؤشر فرعي / تفاصيل</th>
      <th>العدد</th>
    </tr>
    <tr>
      <td><b>الرصيد الافتتاحي للفترة</b></td>
      <td>${Math.round(l.openingBalance).toLocaleString()} ${r}</td>
      <td>بداية الفترة الزمنية المحددة</td>
      <td>-</td>
    </tr>
    <tr>
      <td><b>إجمالي الواردات (المقبوضات)</b></td>
      <td style="color: #047857; font-weight: bold;">+${Math.round(l.totalIncome).toLocaleString()} ${r}</td>
      <td>إجمالي المقبوضات المحققة</td>
      <td>${l.incomeCount} حركة</td>
    </tr>
    <tr>
      <td><b>إجمالي المنصرفات (المصروفات)</b></td>
      <td style="color: #be123c; font-weight: bold;">-${Math.round(l.totalExpense).toLocaleString()} ${r}</td>
      <td>إجمالي المصروفات والتحويلات</td>
      <td>${l.expenseCount+l.transferCount} حركة</td>
    </tr>
    <tr>
      <td><b>صافي الفائض / العجز المالي</b></td>
      <td style="font-weight: bold; color: ${l.netSavings>=0?"#047857":"#be123c"};">${Math.round(l.netSavings).toLocaleString()} ${r}</td>
      <td>معدل الادخار: ${l.savingsRatePercent}%</td>
      <td>-</td>
    </tr>
    <tr>
      <td><b>الرصيد الختامي للفترة</b></td>
      <td style="font-weight: bold;">${Math.round(l.closingBalance).toLocaleString()} ${r}</td>
      <td>إجمالي الحركات في التقرير</td>
      <td>${l.totalTransactions} حركة</td>
    </tr>
  </table>

  ${C.length>0?`
  <h2>جدول مطابقة الميزانيات المحددة والإنفاق الفعلي</h2>
  <table>
    <tr>
      <th>التصنيف</th>
      <th>الميزانية المعتمدة</th>
      <th>الإنفاق الفعلي</th>
      <th>المتبقي</th>
      <th>نسبة الاستهلاك</th>
      <th>الحالة</th>
    </tr>
    ${C.map(p=>`
    <tr>
      <td><b>${A(p.categoryName)}</b></td>
      <td>${Math.round(p.budgetAmount).toLocaleString()} ${r}</td>
      <td style="color: ${p.isOverBudget?"#be123c":"#0f172a"}; font-weight: bold;">${Math.round(p.spentAmount).toLocaleString()} ${r}</td>
      <td style="color: ${p.remainingAmount<0?"#be123c":"#047857"}; font-weight: bold;">${Math.round(p.remainingAmount).toLocaleString()} ${r}</td>
      <td>${p.percentageUsed.toFixed(1)}%</td>
      <td>${A(p.statusLabelAr)}</td>
    </tr>
    `).join("")}
  </table>
  `:""}

  ${x&&x.items.length>0?`
  <h2>كشف الذمم والديون والالتزامات المالية</h2>
  <table>
    <tr>
      <th>الطرف / الشخص</th>
      <th>نوع الذمة</th>
      <th>المبلغ الأصلي</th>
      <th>المسدد</th>
      <th>المتبقي بالعملة</th>
      <th>المعادل (${r})</th>
      <th>تاريخ الاستحقاق</th>
      <th>الحالة</th>
    </tr>
    ${x.items.map(p=>`
    <tr>
      <td><b>${A(p.personName)}</b></td>
      <td style="color: ${p.type==="to_me"?"#047857":"#be123c"}; font-weight: bold;">${A(p.typeLabelAr)}</td>
      <td>${Math.round(p.originalAmount).toLocaleString()} ${A(p.currency)}</td>
      <td>${Math.round(p.paidAmount).toLocaleString()} ${A(p.currency)}</td>
      <td style="font-weight: bold;">${Math.round(p.remainingAmount).toLocaleString()} ${A(p.currency)}</td>
      <td><b>${Math.round(p.convertedRemaining).toLocaleString()} ${r}</b></td>
      <td>${A(p.dueDate||"-")}</td>
      <td>${A(p.statusLabelAr)}</td>
    </tr>
    `).join("")}
  </table>
  `:""}

  ${b&&b.items.length>0?`
  <h2>تقرير الأهداف المالية ومتابعة المدخرات</h2>
  <table>
    <tr>
      <th>اسم الهدف</th>
      <th>المستهدف (${r})</th>
      <th>المدخر الفعلي (${r})</th>
      <th>المتبقي للهدف (${r})</th>
      <th>نسبة الإنجاز</th>
      <th>تاريخ الهدف</th>
      <th>الحالة</th>
    </tr>
    ${b.items.map(p=>`
    <tr>
      <td><b>${A(p.name)}</b></td>
      <td>${Math.round(p.convertedTarget).toLocaleString()} ${r}</td>
      <td style="color: #047857; font-weight: bold;">${Math.round(p.convertedCurrent).toLocaleString()} ${r}</td>
      <td>${Math.round(p.remainingAmount).toLocaleString()} ${r}</td>
      <td><b>${p.progressPercent.toFixed(1)}%</b></td>
      <td>${A(p.deadline||"-")}</td>
      <td>${p.isCompleted?"مكتمل":"قيد التجميع"}</td>
    </tr>
    `).join("")}
  </table>
  `:""}

  ${i.length>0?`
  <h2>تحليل وتوزيع العملات (Multi-Currency Breakdown)</h2>
  <table>
    <tr>
      <th>رمز العملة</th>
      <th>اسم العملة</th>
      <th>الرمز</th>
      <th>عدد الحركات</th>
      <th>المقبوضات</th>
      <th>المنصرفات</th>
      <th>الصافي بالعملة</th>
      <th>المعادل بـ (${A(n.baseCurrency.code)})</th>
      <th>سعر الصرف التقديري</th>
    </tr>
    ${i.map(p=>`
    <tr>
      <td><b>${A(p.code)}</b></td>
      <td>${A(p.metadata.nameAr)}</td>
      <td>${A(p.metadata.symbol)}</td>
      <td>${p.transactionCount}</td>
      <td style="color: #047857;">+${Math.round(p.income).toLocaleString()}</td>
      <td style="color: #be123c;">-${Math.round(p.expense).toLocaleString()}</td>
      <td>${Math.round(p.net).toLocaleString()} ${A(p.metadata.symbol)}</td>
      <td><b>${Math.round(p.convertedNetToBase).toLocaleString()} ${r}</b></td>
      <td>1 ${A(p.code)} = ${p.exchangeRateToBase.toFixed(4)} ${A(n.baseCurrency.code)}</td>
    </tr>
    `).join("")}
  </table>
  `:""}

  ${m.length>0?`
  <h2>توزيع أرصدة المحافظ المالية</h2>
  <table>
    <tr>
      <th>اسم المحفظة</th>
      <th>العملة الأساسية</th>
      <th>الرصيد الفعلي</th>
      <th>الرصيد المعادل بـ (${A(n.baseCurrency.code)})</th>
      <th>الحصة من إجمالي الثروة</th>
    </tr>
    ${m.map(p=>`
    <tr>
      <td><b>${A(p.name)}</b></td>
      <td>${A(p.currencyCode)}</td>
      <td>${Math.round(p.rawBalance).toLocaleString()} ${A(p.currencyCode)}</td>
      <td><b>${Math.round(p.convertedBalance).toLocaleString()} ${r}</b></td>
      <td>${p.percentageOfTotalWealth.toFixed(1)}%</td>
    </tr>
    `).join("")}
  </table>
  `:""}

  ${s.length>0?`
  <h2>تحليل المصروفات حسب التصنيف</h2>
  <table>
    <tr>
      <th>اسم التصنيف</th>
      <th>المبلغ المعادل بـ (${A(n.baseCurrency.code)})</th>
      <th>النسبة من إجمالي المصروفات</th>
      <th>عدد العمليات</th>
    </tr>
    ${s.map(p=>`
    <tr>
      <td><b>${A(p.name)}</b></td>
      <td>${Math.round(p.totalAmount).toLocaleString()} ${r}</td>
      <td>${p.percentageOfTotal.toFixed(1)}%</td>
      <td>${p.transactionCount}</td>
    </tr>
    `).join("")}
  </table>
  `:""}

  ${g.length>0?`
  <h2>تحليل مصادر الدخل</h2>
  <table>
    <tr>
      <th>اسم المصدر / التصنيف</th>
      <th>المبلغ المعادل بـ (${A(n.baseCurrency.code)})</th>
      <th>النسبة من إجمالي الدخل</th>
      <th>عدد العمليات</th>
    </tr>
    ${g.map(p=>`
    <tr>
      <td><b>${A(p.name)}</b></td>
      <td>${Math.round(p.totalAmount).toLocaleString()} ${r}</td>
      <td>${p.percentageOfTotal.toFixed(1)}%</td>
      <td>${p.transactionCount}</td>
    </tr>
    `).join("")}
  </table>
  `:""}

  ${(o==="detailed"||o==="summary")&&u.length>0?`
  <h2>كشف حساب القيود والمعاملات المسجلة (${(d?u.slice(0,15):u).length} حركة)</h2>
  <table>
    <tr>
      <th>#</th>
      <th>التاريخ</th>
      <th>البيان والتفاصيل</th>
      <th>التصنيف</th>
      <th>المحفظة</th>
      <th style="color: #be123c;">مدين (-)</th>
      <th style="color: #047857;">دائن (+)</th>
      <th>العملة</th>
      <th>المقيد بالحساب</th>
      <th>المعادل بـ (${A(n.baseCurrency.code)})</th>
      <th>الرصيد التراكمي</th>
    </tr>
    ${(d?u.slice(0,15):u).map(p=>{const w=p.type==="income",k=p.type==="expense"||p.type==="transfer",F=w?"+":"-",O=p.isCrossCurrencyWithWallet&&p.walletDeductionAmount!==void 0?`${F}${p.walletDeductionAmount.toLocaleString()} ${A(p.walletCurrencyCode)}`:`${F}${p.originalAmount.toLocaleString()} ${A(p.currencyCode)}`;return`
      <tr>
        <td>${p.index}</td>
        <td>${A(p.date)}</td>
        <td><b>${A(p.note||p.categoryName)}</b></td>
        <td>${A(p.categoryName)}</td>
        <td>${A(p.walletName)}</td>
        <td style="color: #be123c; font-weight: bold; text-align: left; direction: ltr;">${k?`-${p.originalAmount.toLocaleString()}`:"-"}</td>
        <td style="color: #047857; font-weight: bold; text-align: left; direction: ltr;">${w?`+${p.originalAmount.toLocaleString()}`:"-"}</td>
        <td>${A(p.currencyCode)}</td>
        <td>${O}</td>
        <td><b>${Math.round(p.convertedAmount).toLocaleString()} ${r}</b></td>
        <td style="font-weight: bold; text-align: left; direction: ltr;">${p.runningBalance!==void 0?Math.round(p.runningBalance).toLocaleString()+" "+r:"-"}</td>
      </tr>
      `}).join("")}
  </table>
  `:""}

  <br>
  <p style="font-size: 9pt; color: #64748b; text-align: center;">
    تنويه: تم تصدير هذا التقرير المالي آلياً بصيغة Excel المتكاملة من تطبيق ثـري المالي. جميع البيانات مشفرة ومحفوظة محلياً على جهازك. | بصمة التحقق: ${A(a.fingerprint)}
  </p>
</body>
</html>
  `}let Ae=!1;async function ut(e,a="pdf"){if(!Ae){Ae=!0;try{const o=Ue(new Date),h=e.reportType||"summary",n=e.scope?.selectedWallets||[],l=n.length===1?n[0].name.replace(/[\\/:*?"<>|\s]+/g,"-").replace(/^-+|-+$/g,"").slice(0,24)||"Wallet":n.length>1?`${n.length}Wallets`:"AllWallets";if(a==="excel"){const u=await ot(e),C=`THARI_${h.toUpperCase()}_${l}_${o}.xlsx`;await rt(u,C,"تقرير ثري المالي (Excel XLSX)");return}if(a==="print"&&!xe.isNativePlatform()){const u=et(e);if(await tt(u))return}const i=await nt(e),s=`THARI_${h.toUpperCase()}_${l}_${o}.pdf`;await at(i,s,a==="share"?"مشاركة التقرير المالي (PDF)":"تنزيل وحفظ التقرير المالي (PDF)",a==="pdf"||a==="print")}catch(o){const h=o?.name,n=o?.message||"";if(h==="AbortError"||n.includes("cancel")||n.includes("abort"))return}finally{Ae=!1}}}async function at(e,a,o,h=!1){const n="application/pdf";if(xe.isNativePlatform())try{const l=await new Promise((s,g)=>{const m=new FileReader;m.onloadend=()=>{const u=m.result,C=u.includes(",")?u.split(",")[1]:u;s(C)},m.onerror=g,m.readAsDataURL(e)}),i=await Le.writeFile({path:a,data:l,directory:Me.Documents});await Be.share({title:o,url:i.uri,dialogTitle:o});return}catch(l){const i=l.name,s=l.message||"";if(i==="AbortError"||s.includes("cancel")||s.includes("abort"))return}if(!h&&navigator.share&&navigator.canShare)try{const l=new File([e],a,{type:n});if(navigator.canShare({files:[l]})){await navigator.share({title:o,text:o,files:[l]});return}}catch(l){if(l.name==="AbortError"||l.message?.includes("cancel"))return}try{const l=URL.createObjectURL(e),i=document.createElement("a");i.href=l,i.download=a,i.style.display="none",document.body.appendChild(i),i.click(),setTimeout(()=>{document.body.removeChild(i),URL.revokeObjectURL(l)},1e3)}catch{}}async function rt(e,a,o="تصدير كشف حساب Excel (XLSX)"){const h=await Se(()=>import("./excelCompat-KE0p-zaG.js"),__vite__mapDeps([3,0,1,2])),n="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";if(xe.isNativePlatform())try{const s=await h.write(e,{bookType:"xlsx",type:"base64"}),g=await Le.writeFile({path:a,data:s,directory:Me.Documents});await Be.share({title:o,url:g.uri,dialogTitle:o});return}catch(s){const g=s.name,m=s.message||"";if(g==="AbortError"||m.includes("cancel")||m.includes("abort"))return}const l=await h.write(e,{bookType:"xlsx",type:"array"}),i=new Blob([l],{type:n});if(navigator.share&&navigator.canShare)try{const s=new File([i],a,{type:n});if(navigator.canShare({files:[s]})){await navigator.share({title:o,text:o,files:[s]});return}}catch(s){if(s.name==="AbortError"||s.message?.includes("cancel"))return}try{const s=URL.createObjectURL(i),g=document.createElement("a");g.href=s,g.download=a,g.style.display="none",document.body.appendChild(g),g.click(),setTimeout(()=>{document.body.removeChild(g),URL.revokeObjectURL(s)},1e3)}catch{}}async function ft(e,a,o="application/json",h="تصدير ومشاركة ملف ثري"){if(xe.isNativePlatform())try{const n=await Le.writeFile({path:a,data:e,directory:Me.Documents,encoding:je.UTF8});await Be.share({title:h,url:n.uri,dialogTitle:h});return}catch(n){const l=n.name,i=n.message||"";if(l==="AbortError"||i.includes("cancel")||i.includes("abort"))return}if(navigator.share&&navigator.canShare)try{const n=new Blob([e],{type:o}),l=new File([n],a,{type:o});if(navigator.canShare({files:[l]})){await navigator.share({title:h,text:h,files:[l]});return}}catch(n){if(n.name==="AbortError"||n.message?.includes("cancel"))return}try{const n=new Blob([e],{type:o}),l=URL.createObjectURL(n),i=document.createElement("a");i.href=l,i.download=a,i.style.display="none",document.body.appendChild(i),i.click(),setTimeout(()=>{document.body.removeChild(i),URL.revokeObjectURL(l)},1e3)}catch{}}function mt(e){const{metadata:a,reportType:o,account:h,scope:n,kpis:l,walletLedgers:i=[],currencyBreakdown:s=[],expenseCategories:g=[]}=e,m=n.baseCurrency?.symbol||"SAR",u=n.baseCurrency?.code||"SAR",x={summary:"الملخص المالي التنفيذي",detailed:"كشف القيود والمعاملات التفصيلي",category:"تقرير تحليل الميزانية والإنفاق",wealth:"تقرير صافي الثروة وتوزيع المحافظ",debts:"كشف الذمم والديون والالتزامات",savings_goals:"تقرير الأهداف المالية والمدخرات"}[o]||"التقرير المالي",b=l.netSavings>=0?"+":"",r=[`📊 *تطبيق ثـري المالي | ${x}*`,"━━━━━━━━━━━━━━━━━━━━",`👤 *الحساب:* ${h.name}`,`💼 *النطاق:* ${n.walletNameAr}`,`📅 *الفترة:* ${n.periodLabelAr}`,`🔢 *إجمالي العمليات:* ${l.totalTransactions} حركة`,"━━━━━━━━━━━━━━━━━━━━",`📈 *المؤشرات المالية الرئيسية (${u}):*`,`• الواردات (المقبوضات): +${Math.round(l.totalIncome).toLocaleString()} ${m} (${l.incomeCount} قيد)`,`• المنصرفات (المصروفات): -${Math.round(l.totalExpense).toLocaleString()} ${m} (${l.expenseCount+l.transferCount} قيد)`,`• صافي الفائض / العجز: ${b}${Math.round(l.netSavings).toLocaleString()} ${m} (${l.savingsRatePercent}% ادخار)`,`• الرصيد الختامي: ${Math.round(l.closingBalance).toLocaleString()} ${m}`];return i.length>0&&(r.push("━━━━━━━━━━━━━━━━━━━━"),r.push("🏦 *تفصيل أرصدة وحركة المحافظ:*"),i.forEach(d=>{const D=d.metadata?.symbol||d.currencyCode;r.push(`• *${d.walletName}* (${d.currencyCode}): افتتاحي ${Math.round(d.openingBalance).toLocaleString()} | وارد +${Math.round(d.totalIncome).toLocaleString()} | منصرف -${Math.round(d.totalExpense).toLocaleString()} | *الختامي: ${Math.round(d.closingBalance).toLocaleString()} ${D}*`)})),s.length>1&&(r.push("━━━━━━━━━━━━━━━━━━━━"),r.push("💱 *تفصيل العملات المتعددة:*"),s.forEach(d=>{r.push(`• ${d.code} (${d.metadata.nameAr}): صافي ${d.net>=0?"+":""}${Math.round(d.net).toLocaleString()} ${d.metadata.symbol} | ختامي: ${Math.round(d.closingBalance).toLocaleString()} ${d.metadata.symbol}`)})),g.length>0&&(r.push("━━━━━━━━━━━━━━━━━━━━"),r.push("🏷️ *أبرز بنود الإنفاق:*"),g.slice(0,4).forEach(d=>{r.push(`• ${d.name}: ${Math.round(d.totalAmount).toLocaleString()} ${m} (${Math.round(d.percentageOfTotal)}%)`)})),r.push("━━━━━━━━━━━━━━━━━━━━"),r.push(`📅 تاريخ الإصدار: ${a.generatedAtFormattedAr}`),r.push("📱 مستخرج عبر تطبيق ثـري للإدارة المالية الذكية"),r.join(`
`)}export{gt as buildExcelReportCSV,pt as buildExcelReportHTML,ot as buildModernExcelWorkbook,et as buildPrintableReportHTML,mt as buildReportTextSummary,ft as exportAndShareNativeFile,at as exportAndSharePdfFile,rt as exportAndShareXlsxFile,nt as generatePdfBlobFromModel,tt as printHtmlViaIframe,ut as printOrShareFinancialReport};
