const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/vendor-exports-Cv5c0AKe.js","assets/vendor-motion-DfJECmyJ.js","assets/vendor-capacitor-CZRMFcIa.js","assets/excelCompat-CtUolTaj.js"])))=>i.map(i=>d[i]);
import{_ as Q,C as Z,F as et,E as dt,D as nt,c as ot}from"./vendor-capacitor-CZRMFcIa.js";import{f as st}from"./index-B5WpY9av.js";import"./vendor-motion-DfJECmyJ.js";import"./vendor-charts-CNmeCQJ6.js";import"./vendor-icons-DXZhvmkx.js";function c(u){return u==null?"":String(u).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function m(u){return u==null||isNaN(u)?"0":Math.round(u).toLocaleString("en-US")}function at(u){const{metadata:h,reportType:o,account:x,scope:n,kpis:r,currencyBreakdown:g=[],expenseCategories:f=[],walletSummaries:A=[],walletLedgers:w=[],transactions:M=[],budgets:T=[],debts:E,goals:B}=u,t=n.baseCurrency?.symbol||"SAR",p=n.baseCurrency?.code||"SAR",P={summary:"الملخص المالي التنفيذي الشامل",detailed:"كشف حساب العمليات والقيود التفصيلي (مقسم حسب المحافظ)",category:"تقرير الميزانية ومطابقة الإنفاق الفعلي",wealth:"تقرير صافي الثروة وتوزيع المحافظ والعملات",debts:"كشف الديون والالتزامات المالية",savings_goals:"تقرير الأهداف المالية ومتابعة المدخرات"},V=P[o]||P.summary,e=n.periodLabelAr||(n.startDate&&n.endDate?`من ${n.startDate} إلى ${n.endDate}`:"كافة الفترات المسجلة"),s=n.selectedWallets&&n.selectedWallets.length>0?n.isAllWallets?`كافة المحافظ المالية (${n.selectedWallets.length} محافظ)`:n.selectedWallets.map(l=>l.name).join(" ، "):n.walletNameAr||"كافة المحافظ المالية",C=n.currenciesInScope&&n.currenciesInScope.length>0?n.currenciesInScope.map(l=>`${l.nameAr} (${l.code})`).join(" ، "):p,k=(l,i)=>`
    <div style="margin-bottom: 14px;">
      <table style="width: 100%; border-collapse: collapse; border-bottom: 2px solid #0f172a; padding-bottom: 10px; table-layout: fixed;">
        <tr>
          <td style="width: 64%; text-align: right; vertical-align: middle; padding: 0 0 10px 10px;">
            <div style="font-size: 12px; font-weight: 700; color: #b45309; line-height: 18px; margin-bottom: 3px;">
              تطبيق ثَـــري للإدارة المالية الذكية
            </div>
            <div style="font-size: 18px; font-weight: 800; color: #0f172a; line-height: 26px;">
              ${c(V)}
            </div>
          </td>
          <td style="width: 36%; text-align: left; vertical-align: middle; padding: 0 0 10px 0;">
            <table style="width: 100%; border-collapse: collapse; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px;">
              <tr>
                <td style="padding: 8px 12px; text-align: right;">
                  <div style="font-size: 11px; font-weight: 700; color: #0f172a; line-height: 17px;">
                    الحساب: ${c(x.name)}
                  </div>
                  <div style="font-size: 10px; font-weight: 500; color: #475569; line-height: 16px; margin-top: 2px;">
                    تاريخ الإصدار: ${c(h.generatedAtFormattedAr)}
                  </div>
                  <div style="font-size: 10px; font-weight: 700; color: #b45309; line-height: 15px; margin-top: 2px;">
                    صفحة ${l} من ${i}
                  </div>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </div>
  `,H=(l,i)=>`
    <div style="margin-bottom: 12px;">
      <table style="width: 100%; border-collapse: collapse; border-bottom: 1.5px solid #cbd5e1; padding-bottom: 8px; table-layout: fixed;">
        <tr>
          <td style="width: 68%; text-align: right; vertical-align: middle; padding-bottom: 6px;">
            <div style="font-size: 13px; font-weight: 800; color: #0f172a; line-height: 20px;">
              ثَـــري • ${c(V)} (تابع)
            </div>
          </td>
          <td style="width: 32%; text-align: left; vertical-align: middle; padding-bottom: 6px;">
            <div style="font-size: 10.5px; font-weight: 700; color: #334155; line-height: 18px;">
              الحساب: ${c(x.name)} • صفحة ${l} من ${i}
            </div>
          </td>
        </tr>
      </table>
    </div>
  `,F=()=>`
    <table style="width: 100%; border-collapse: collapse; background: #f8fafc; border: 1px solid #cbd5e1; margin-bottom: 12px; table-layout: fixed;">
      <tr>
        <td style="width: 30%; padding: 8px 10px; text-align: right; vertical-align: top; border-left: 1px solid #cbd5e1;">
          <div style="font-size: 9.5px; font-weight: 700; color: #64748b; line-height: 15px; margin-bottom: 3px;">
            نطاق المحافظ المشمولة
          </div>
          <div style="font-size: 11px; font-weight: 700; color: #0f172a; line-height: 17px;">
            ${c(s)}
          </div>
        </td>
        <td style="width: 26%; padding: 8px 10px; text-align: right; vertical-align: top; border-left: 1px solid #cbd5e1;">
          <div style="font-size: 9.5px; font-weight: 700; color: #64748b; line-height: 15px; margin-bottom: 3px;">
            العملات المعتمدة
          </div>
          <div style="font-size: 10.5px; font-weight: 700; color: #065f46; line-height: 17px;">
            ${c(C)}
          </div>
        </td>
        <td style="width: 24%; padding: 8px 10px; text-align: right; vertical-align: top; border-left: 1px solid #cbd5e1;">
          <div style="font-size: 9.5px; font-weight: 700; color: #64748b; line-height: 15px; margin-bottom: 3px;">
            الفترة الزمنية
          </div>
          <div style="font-size: 10.5px; font-weight: 700; color: #0f172a; line-height: 17px;">
            ${c(e)}
          </div>
        </td>
        <td style="width: 20%; padding: 8px 10px; text-align: right; vertical-align: top;">
          <div style="font-size: 9.5px; font-weight: 700; color: #64748b; line-height: 15px; margin-bottom: 3px;">
            إجمالي العمليات
          </div>
          <div style="font-size: 11px; font-weight: 800; color: #0f172a; line-height: 17px;">
            ${M.length} عملية مسجلة
          </div>
        </td>
      </tr>
    </table>
  `,d=()=>`
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 14px; table-layout: fixed;">
      <tr>
        <td style="width: 25%; padding: 0 0 0 6px;">
          <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-top: 3px solid #d97706; padding: 8px 10px; text-align: right;">
            <div style="font-size: 9.5px; font-weight: 700; color: #475569; line-height: 15px; margin-bottom: 3px;">
              الرصيد الافتتاحي العام
            </div>
            <div style="font-size: 13px; font-weight: 800; color: #0f172a; line-height: 19px;">
              ${m(r.openingBalance)} ${c(t)}
            </div>
          </div>
        </td>
        <td style="width: 25%; padding: 0 3px;">
          <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-top: 3px solid #16a34a; padding: 8px 10px; text-align: right;">
            <div style="font-size: 9.5px; font-weight: 700; color: #166534; line-height: 15px; margin-bottom: 3px;">
              إجمالي المقبوضات (الوارد)
            </div>
            <div style="font-size: 13px; font-weight: 800; color: #15803d; line-height: 19px;">
              +${m(r.totalIncome)} ${c(t)}
            </div>
          </div>
        </td>
        <td style="width: 25%; padding: 0 3px;">
          <div style="background: #fff1f2; border: 1px solid #fecdd3; border-top: 3px solid #e11d48; padding: 8px 10px; text-align: right;">
            <div style="font-size: 9.5px; font-weight: 700; color: #9f1239; line-height: 15px; margin-bottom: 3px;">
              إجمالي المنصرفات (الصادر)
            </div>
            <div style="font-size: 13px; font-weight: 800; color: #be123c; line-height: 19px;">
              -${m(r.totalExpense)} ${c(t)}
            </div>
          </div>
        </td>
        <td style="width: 25%; padding: 0 6px 0 0;">
          <div style="background: #0f172a; border: 1px solid #0f172a; border-top: 3px solid #fbbf24; padding: 8px 10px; text-align: right;">
            <div style="font-size: 9.5px; font-weight: 700; color: #cbd5e1; line-height: 15px; margin-bottom: 3px;">
              الرصيد الختامي الموحد
            </div>
            <div style="font-size: 13px; font-weight: 800; color: #fbbf24; line-height: 19px;">
              ${m(r.closingBalance)} ${c(t)}
            </div>
          </div>
        </td>
      </tr>
    </table>
  `,z=l=>!l||l.length===0?"":`
      <div style="margin-bottom: 14px;">
        <div style="font-size: 12px; font-weight: 800; color: #0f172a; line-height: 20px; margin-bottom: 6px;">
          ملخص أرصدة وحركة المحافظ المالية (تفصيل كل محفظة على حدة لسهولة المراجعة)
        </div>
        <table class="report-table">
          <thead>
            <tr>
              <th style="width: 22%; text-align: right;">اسم المحفظة</th>
              <th style="width: 10%; text-align: center;">العملة</th>
              <th style="width: 15%; text-align: right;">الرصيد الافتتاحي</th>
              <th style="width: 15%; text-align: right; color: #86efac;">إجمالي الوارد (+)</th>
              <th style="width: 15%; text-align: right; color: #fca5a5;">إجمالي المنصرف (-)</th>
              <th style="width: 15%; text-align: right; color: #fde68a;">الرصيد الختامي (=)</th>
              <th style="width: 8%; text-align: center;">العمليات</th>
            </tr>
          </thead>
          <tbody>
            ${l.map(i=>{const y=i.metadata?.symbol||i.currencyCode;return`
                <tr>
                  <td style="text-align: right; font-weight: 800; color: #0f172a;">${c(i.walletName)}</td>
                  <td style="text-align: center; font-weight: 700; color: #475569;">${c(i.currencyCode)}</td>
                  <td style="text-align: right; font-weight: 700; color: #334155;">${m(i.openingBalance)} ${c(y)}</td>
                  <td style="text-align: right; font-weight: 800; color: #15803d;">+${m(i.totalIncome)} ${c(y)}</td>
                  <td style="text-align: right; font-weight: 800; color: #be123c;">-${m(i.totalExpense)} ${c(y)}</td>
                  <td style="text-align: right; font-weight: 800; color: #0f172a; background: #fffbeb;">${m(i.closingBalance)} ${c(y)}</td>
                  <td style="text-align: center; font-weight: 700; color: #475569;">${i.transactions.length}</td>
                </tr>
              `}).join("")}
          </tbody>
        </table>
      </div>
    `,a=(l,i)=>`
    <table style="width: 100%; border-collapse: collapse; border-top: 1px solid #cbd5e1; padding-top: 6px; margin-top: 8px; table-layout: fixed;">
      <tr>
        <td style="text-align: right; vertical-align: middle; font-size: 9.5px; font-weight: 700; color: #64748b; line-height: 16px; width: 70%;">
          تطبيق ثـري للإدارة المالية الذكية • ${c(V)}
        </td>
        <td style="text-align: left; vertical-align: middle; font-size: 9.5px; font-weight: 800; color: #0f172a; line-height: 16px; width: 30%;">
          صفحة ${l} من ${i}
        </td>
      </tr>
    </table>
  `,N=l=>`
    <thead>
      <tr style="border-bottom: 2px solid #d97706;">
        <th style="width: 6%; text-align: center; background: #0f172a; color: #ffffff; padding: 9px 6px; font-size: 11px;">م</th>
        <th style="width: 14%; text-align: center; background: #0f172a; color: #ffffff; padding: 9px 6px; font-size: 11px;">التاريخ</th>
        <th style="width: 34%; text-align: right; background: #0f172a; color: #ffffff; padding: 9px 10px; font-size: 11px;">البيان وتفاصيل العملية</th>
        <th style="width: 14%; text-align: right; background: #0f172a; color: #ffffff; padding: 9px 8px; font-size: 11px;">التصنيف</th>
        <th style="width: 10%; text-align: right; background: #0f172a; color: #fca5a5; padding: 9px 8px; font-size: 11px;">منصرف (-)</th>
        <th style="width: 10%; text-align: right; background: #0f172a; color: #86efac; padding: 9px 8px; font-size: 11px;">وارد (+)</th>
        <th style="width: 12%; text-align: right; background: #0f172a; color: #fde68a; padding: 9px 8px; font-size: 11px;">الرصيد (${c(l)})</th>
      </tr>
    </thead>
  `,W=(l,i)=>{const y=l.walletEntryDirection?l.walletEntryDirection==="inflow":l.type==="income",_=!y,$=l.walletRunningBalance!==void 0?l.walletRunningBalance:l.currencyRunningBalance!==void 0?l.currencyRunningBalance:l.runningBalance;return`
      <tr>
        <td style="text-align: center; color: #475569; font-size: 10.5px; padding: 8px 6px; font-weight: 700;">
          ${i+1}
        </td>
        <td style="text-align: center; font-size: 10.5px; color: #1e293b; white-space: nowrap; padding: 8px 6px; font-weight: 700;">
          ${c(l.date)}
        </td>
        <td style="text-align: right; color: #0f172a; padding: 8px 10px;">
          <div style="font-size: 11px; line-height: 18px; font-weight: 700; color: #0f172a;">
            ${c(l.note||l.categoryName)}
          </div>
          ${l.conversionNote?`
            <div style="font-size: 9.5px; color: #b45309; line-height: 15px; margin-top: 2px; font-weight: 600;">
              ${c(l.conversionNote)}
            </div>
          `:""}
        </td>
        <td style="text-align: right; font-weight: 700; color: #334155; font-size: 10.5px; padding: 8px 8px;">
          ${c(l.categoryName)}
        </td>
        <td style="text-align: right; font-weight: 800; color: #be123c; white-space: nowrap; font-size: 11px; padding: 8px 8px;">
          ${_?`-${m(l.originalAmount)}`:"-"}
        </td>
        <td style="text-align: right; font-weight: 800; color: #15803d; white-space: nowrap; font-size: 11px; padding: 8px 8px;">
          ${y?`+${m(l.originalAmount)}`:"-"}
        </td>
        <td style="text-align: right; font-weight: 800; color: #0f172a; white-space: nowrap; font-size: 11px; background: #fffbeb; padding: 8px 8px;">
          ${$!==void 0?m($):"-"}
        </td>
      </tr>
    `},S=[];if(o==="detailed"){const l=w&&w.length>0?w:[{walletId:"all",walletName:n.walletNameAr||"كافة المحافظ",walletColor:"#d97706",currencyCode:p,metadata:n.baseCurrency,openingBalance:r.openingBalance,totalIncome:r.totalIncome,totalExpense:r.totalExpense,netAmount:r.netSavings,closingBalance:r.closingBalance,convertedClosingToBase:r.closingBalance,transactions:M}],i=[];let y=[],$=l.length>1?l.length+2:0;const O=11,D=14;l.forEach(L=>{const j=L.transactions||[],U=L.metadata?.symbol||L.currencyCode;let v=0;if(j.length===0){const q=i.length===0?O:D;$+3>q&&y.length>0&&(i.push(y),y=[],$=0),y.push({walletId:L.walletId,walletName:L.walletName,currencyCode:L.currencyCode,sym:U,openingBal:L.openingBalance,income:L.totalIncome,expense:L.totalExpense,closingBal:L.closingBalance,totalWalletTxs:0,isContinuation:!1,chunk:[],startIndex:0}),$+=3;return}let K=!0;for(;v<j.length;){(i.length===0?O:D)-$<4&&y.length>0&&(i.push(y),y=[],$=0);const Y=i.length===0?O:D,I=Y-$,G=Math.min(Math.max(2,I-2),j.length-v),J=j.slice(v,v+G);y.push({walletId:L.walletId,walletName:L.walletName,currencyCode:L.currencyCode,sym:U,openingBal:L.openingBalance,income:L.totalIncome,expense:L.totalExpense,closingBal:L.closingBalance,totalWalletTxs:j.length,isContinuation:!K,chunk:J,startIndex:v}),$+=J.length+2.5,v+=G,K=!1,$>=Y&&(i.push(y),y=[],$=0)}}),y.length>0&&i.push(y);const R=Math.max(1,i.length);i.forEach((L,j)=>{const U=j+1,v=U===1,K=v?k(U,R):H(U,R),q=v?`
          ${F()}
          ${d()}
          ${l.length>1?z(l):""}
        `:"",X=L.map(I=>{const J=`
          <table style="width: 100%; border-collapse: collapse; background: #f1f5f9; border: 1.5px solid #94a3b8; margin: 10px 0 4px 0; table-layout: fixed;">
            <tr>
              <td style="width: 32%; padding: 7px 10px; text-align: right; vertical-align: middle; border-left: 1px solid #cbd5e1; background: #e2e8f0;">
                <div style="font-size: 9px; font-weight: 700; color: #475569; line-height: 14px;">اسم المحفظة والعملة</div>
                <div style="font-size: 11.5px; font-weight: 800; color: #0f172a; line-height: 18px;">${I.isContinuation?`محفظة: ${c(I.walletName)} (${c(I.currencyCode)}) - تابع كشف المحفظة`:`كشف حساب محفظة: ${c(I.walletName)} (${c(I.currencyCode)}) • ${I.totalWalletTxs} عملية`}</div>
              </td>
              <td style="width: 17%; padding: 7px 8px; text-align: right; vertical-align: middle; border-left: 1px solid #cbd5e1;">
                <div style="font-size: 9px; font-weight: 700; color: #64748b; line-height: 14px;">الرصيد الافتتاحي</div>
                <div style="font-size: 11px; font-weight: 800; color: #0f172a; line-height: 17px;">${m(I.openingBal)} ${c(I.sym)}</div>
              </td>
              <td style="width: 17%; padding: 7px 8px; text-align: right; vertical-align: middle; border-left: 1px solid #cbd5e1;">
                <div style="font-size: 9px; font-weight: 700; color: #166534; line-height: 14px;">إجمالي الوارد (+)</div>
                <div style="font-size: 11px; font-weight: 800; color: #15803d; line-height: 17px;">+${m(I.income)} ${c(I.sym)}</div>
              </td>
              <td style="width: 17%; padding: 7px 8px; text-align: right; vertical-align: middle; border-left: 1px solid #cbd5e1;">
                <div style="font-size: 9px; font-weight: 700; color: #9f1239; line-height: 14px;">إجمالي المنصرف (-)</div>
                <div style="font-size: 11px; font-weight: 800; color: #be123c; line-height: 17px;">-${m(I.expense)} ${c(I.sym)}</div>
              </td>
              <td style="width: 17%; padding: 7px 8px; text-align: right; vertical-align: middle; background: #fffbeb;">
                <div style="font-size: 9px; font-weight: 700; color: #92400e; line-height: 14px;">الرصيد الختامي (=)</div>
                <div style="font-size: 11.5px; font-weight: 800; color: #0f172a; line-height: 17px;">${m(I.closingBal)} ${c(I.sym)}</div>
              </td>
            </tr>
          </table>
        `,it=I.chunk.map((rt,lt)=>W(rt,I.startIndex+lt)).join("");return`
          <div style="margin-bottom: 12px;">
            ${J}
            <table class="report-table">
              ${N(I.sym)}
              <tbody>
                ${it||'<tr><td colspan="7" style="text-align: center; padding: 14px; color: #64748b; font-weight: 700;">لا توجد عمليات مسجلة في هذه المحفظة خلال الفترة المحددة</td></tr>'}
              </tbody>
            </table>
          </div>
        `}).join(""),Y=`
        <div class="report-page">
          <div style="width: 100%;">
            ${K}
            ${q}
            ${X}
          </div>
          <div class="page-footer-container">
            ${a(U,R)}
          </div>
        </div>
      `;S.push(Y)})}else if(o==="category"){const l=T||[],i=l.reduce((R,L)=>R+(L.budgetAmount||0),0),y=l.reduce((R,L)=>R+(L.remainingAmount||0),0),_=i>0?r.totalExpense/i*100:0,$=14,O=[];if(l.length<=$)O.push(l);else for(let R=0;R<l.length;R+=$)O.push(l.slice(R,R+$));const D=Math.max(1,O.length);O.forEach((R,L)=>{const j=L+1,U=j===1,v=U?k(j,D):H(j,D),K=U?`
        ${F()}
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 12px; table-layout: fixed;">
          <tr>
            <td style="width: 25%; padding: 0 0 0 6px;">
              <div style="background: #f8fafc; border: 1px solid #cbd5e1; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #475569; line-height: 15px;">الميزانية المعتمدة</div>
                <div style="font-size: 13px; font-weight: 800; color: #0f172a; line-height: 19px; margin-top: 2px;">${m(i)} ${c(t)}</div>
              </div>
            </td>
            <td style="width: 25%; padding: 0 3px;">
              <div style="background: #fff1f2; border: 1px solid #fecdd3; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #9f1239; line-height: 15px;">الإنفاق الفعلي</div>
                <div style="font-size: 13px; font-weight: 800; color: #be123c; line-height: 19px; margin-top: 2px;">-${m(r.totalExpense)} ${c(t)}</div>
              </div>
            </td>
            <td style="width: 25%; padding: 0 3px;">
              <div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #166534; line-height: 15px;">المتبقي من الميزانية</div>
                <div style="font-size: 13px; font-weight: 800; color: #15803d; line-height: 19px; margin-top: 2px;">${m(y)} ${c(t)}</div>
              </div>
            </td>
            <td style="width: 25%; padding: 0 6px 0 0;">
              <div style="background: #0f172a; border: 1px solid #0f172a; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #cbd5e1; line-height: 15px;">نسبة الاستهلاك</div>
                <div style="font-size: 13px; font-weight: 800; color: #fbbf24; line-height: 19px; margin-top: 2px;">${_.toFixed(1)}%</div>
              </div>
            </td>
          </tr>
        </table>
      `:"",q=R.map(X=>`
        <tr>
          <td style="text-align: right; font-weight: 800; color: #0f172a;">${c(X.categoryName)}</td>
          <td style="text-align: right; font-weight: 700;">${m(X.budgetAmount)} ${c(t)}</td>
          <td style="text-align: right; font-weight: 800; color: #be123c;">${m(X.spentAmount)} ${c(t)}</td>
          <td style="text-align: right; font-weight: 800; color: ${X.remainingAmount<0?"#be123c":"#15803d"};">${m(X.remainingAmount)} ${c(t)}</td>
          <td style="text-align: center; font-weight: 800;">${X.percentageUsed.toFixed(1)}%</td>
          <td style="text-align: center; font-weight: 700; color: ${X.isOverBudget?"#be123c":"#15803d"};">${c(X.statusLabelAr)}</td>
        </tr>
      `).join("");S.push(`
        <div class="report-page">
          <div style="width: 100%;">
            ${v}
            ${K}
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
                ${q||'<tr><td colspan="6" style="text-align: center; padding: 16px; color: #64748b;">لا توجد ميزانيات مسجلة</td></tr>'}
              </tbody>
            </table>
          </div>
          <div class="page-footer-container">
            ${a(j,D)}
          </div>
        </div>
      `)})}else if(o==="debts"){const l=E?.items||[],i=14,y=[];if(l.length<=i)y.push(l);else for(let $=0;$<l.length;$+=i)y.push(l.slice($,$+i));const _=Math.max(1,y.length);y.forEach(($,O)=>{const D=O+1,R=D===1,L=R?k(D,_):H(D,_),j=R?`
        ${F()}
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 12px; table-layout: fixed;">
          <tr>
            <td style="width: 33.33%; padding: 0 0 0 6px;">
              <div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #166534; line-height: 15px;">مستحقات لك (ديون لي)</div>
                <div style="font-size: 13px; font-weight: 800; color: #15803d; line-height: 19px; margin-top: 2px;">+${m(E?.totalReceivable)} ${c(t)}</div>
              </div>
            </td>
            <td style="width: 33.33%; padding: 0 3px;">
              <div style="background: #fff1f2; border: 1px solid #fecdd3; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #9f1239; line-height: 15px;">التزامات عليك (ديون علي)</div>
                <div style="font-size: 13px; font-weight: 800; color: #be123c; line-height: 19px; margin-top: 2px;">-${m(E?.totalPayable)} ${c(t)}</div>
              </div>
            </td>
            <td style="width: 33.33%; padding: 0 6px 0 0;">
              <div style="background: #0f172a; border: 1px solid #0f172a; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #cbd5e1; line-height: 15px;">صافي موقف الديون</div>
                <div style="font-size: 13px; font-weight: 800; color: #fbbf24; line-height: 19px; margin-top: 2px;">${m(E?.netDebtPosition)} ${c(t)}</div>
              </div>
            </td>
          </tr>
        </table>
      `:"",U=$.map(v=>`
        <tr>
          <td style="text-align: right; font-weight: 800; color: #0f172a;">${c(v.personName)}</td>
          <td style="text-align: center; font-weight: 700; color: ${v.type==="to_me"?"#15803d":"#be123c"};">${c(v.typeLabelAr)}</td>
          <td style="text-align: right; font-weight: 700;">${m(v.originalAmount)} ${c(v.currency)}</td>
          <td style="text-align: right; font-weight: 700; color: #15803d;">${m(v.paidAmount)} ${c(v.currency)}</td>
          <td style="text-align: right; font-weight: 800; color: #be123c;">${m(v.remainingAmount)} ${c(v.currency)}</td>
          <td style="text-align: center; font-size: 10px;">${c(v.dueDate||"-")}</td>
          <td style="text-align: center; font-weight: 700;">${c(v.statusLabelAr)}</td>
        </tr>
      `).join("");S.push(`
        <div class="report-page">
          <div style="width: 100%;">
            ${L}
            ${j}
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
                ${U||'<tr><td colspan="7" style="text-align: center; padding: 16px; color: #64748b;">لا توجد ديون مسجلة</td></tr>'}
              </tbody>
            </table>
          </div>
          <div class="page-footer-container">
            ${a(D,_)}
          </div>
        </div>
      `)})}else if(o==="savings_goals"){const l=B?.items||[],i=14,y=[];if(l.length<=i)y.push(l);else for(let $=0;$<l.length;$+=i)y.push(l.slice($,$+i));const _=Math.max(1,y.length);y.forEach(($,O)=>{const D=O+1,R=D===1,L=R?k(D,_):H(D,_),j=R?`
        ${F()}
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 12px; table-layout: fixed;">
          <tr>
            <td style="width: 33.33%; padding: 0 0 0 6px;">
              <div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #166534; line-height: 15px;">إجمالي المدخر الفعلي</div>
                <div style="font-size: 13px; font-weight: 800; color: #15803d; line-height: 19px; margin-top: 2px;">${m(B?.totalSavedAmount)} ${c(t)}</div>
              </div>
            </td>
            <td style="width: 33.33%; padding: 0 3px;">
              <div style="background: #f8fafc; border: 1px solid #cbd5e1; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #475569; line-height: 15px;">إجمالي المستهدف المالي</div>
                <div style="font-size: 13px; font-weight: 800; color: #0f172a; line-height: 19px; margin-top: 2px;">${m(B?.totalTargetAmount)} ${c(t)}</div>
              </div>
            </td>
            <td style="width: 33.33%; padding: 0 6px 0 0;">
              <div style="background: #0f172a; border: 1px solid #0f172a; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #cbd5e1; line-height: 15px;">نسبة الإنجاز العامة</div>
                <div style="font-size: 13px; font-weight: 800; color: #fbbf24; line-height: 19px; margin-top: 2px;">${(B?.overallProgressPercent||0).toFixed(1)}%</div>
              </div>
            </td>
          </tr>
        </table>
      `:"",U=$.map(v=>`
        <tr>
          <td style="text-align: right; font-weight: 800; color: #0f172a;">${c(v.name)}</td>
          <td style="text-align: right; font-weight: 700;">${m(v.convertedTarget)} ${c(t)}</td>
          <td style="text-align: right; font-weight: 800; color: #15803d;">${m(v.convertedCurrent)} ${c(t)}</td>
          <td style="text-align: right; font-weight: 700;">${m(v.remainingAmount)} ${c(t)}</td>
          <td style="text-align: center; font-weight: 800;">${v.progressPercent.toFixed(1)}%</td>
          <td style="text-align: center; font-size: 10px;">${c(v.deadline||"-")}</td>
          <td style="text-align: center; font-weight: 700; color: ${v.isCompleted?"#15803d":"#b45309"};">${v.isCompleted?"مكتمل":"قيد الإنجاز"}</td>
        </tr>
      `).join("");S.push(`
        <div class="report-page">
          <div style="width: 100%;">
            ${L}
            ${j}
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
                ${U||'<tr><td colspan="7" style="text-align: center; padding: 16px; color: #64748b;">لا توجد أهداف مسجلة</td></tr>'}
              </tbody>
            </table>
          </div>
          <div class="page-footer-container">
            ${a(D,_)}
          </div>
        </div>
      `)})}else if(o==="wealth")S.push(`
      <div class="report-page">
        <div style="width: 100%;">
          ${k(1,1)}
          ${F()}
          ${d()}
          ${z(w)}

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
                <th style="width: 12%; text-align: right;">المعادل (${c(t)})</th>
              </tr>
            </thead>
            <tbody>
              ${g.map(l=>`
                <tr>
                  <td style="text-align: right; font-weight: 800;">${c(l.metadata?.nameAr||l.code)}</td>
                  <td style="text-align: center; font-weight: 700;">${c(l.code)}</td>
                  <td style="text-align: right; font-weight: 700;">${m(l.openingBalance)}</td>
                  <td style="text-align: right; font-weight: 800; color: #15803d;">+${m(l.income)}</td>
                  <td style="text-align: right; font-weight: 800; color: #be123c;">-${m(l.expense)}</td>
                  <td style="text-align: right; font-weight: 800; background: #fffbeb;">${m(l.closingBalance)}</td>
                  <td style="text-align: right; font-weight: 800; color: #b45309;">${m(l.convertedClosingToBase||l.convertedNetToBase)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
        <div class="page-footer-container">
          ${a(1,1)}
        </div>
      </div>
    `);else{const l=f.slice(0,6);S.push(`
      <div class="report-page">
        <div style="width: 100%;">
          ${k(1,1)}
          ${F()}
          ${d()}

          <!-- Wallet-by-Wallet Breakdown Table for Easy Review -->
          ${z(w)}

          <!-- Multi-Currency Matrix -->
          ${g.length>0?`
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
                ${g.map(i=>`
                  <tr>
                    <td style="text-align: right; font-weight: 800;">${c(i.metadata?.nameAr||i.code)} (${c(i.code)})</td>
                    <td style="text-align: right; font-weight: 700;">${m(i.openingBalance)} ${c(i.metadata?.symbol||"")}</td>
                    <td style="text-align: right; font-weight: 800; color: #15803d;">+${m(i.income)} ${c(i.metadata?.symbol||"")}</td>
                    <td style="text-align: right; font-weight: 800; color: #be123c;">-${m(i.expense)} ${c(i.metadata?.symbol||"")}</td>
                    <td style="text-align: right; font-weight: 800;">${i.net>=0?"+":""}${m(i.net)} ${c(i.metadata?.symbol||"")}</td>
                    <td style="text-align: right; font-weight: 800; background: #fffbeb;">${m(i.closingBalance)} ${c(i.metadata?.symbol||"")}</td>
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
              ${l.map(i=>`
                <tr>
                  <td style="text-align: right; font-weight: 800;">${c(i.name)}</td>
                  <td style="text-align: center; font-weight: 700;">${i.transactionCount}</td>
                  <td style="text-align: right; font-weight: 800; color: #be123c;">${m(i.totalAmount)} ${c(t)}</td>
                  <td style="text-align: center; font-weight: 700;">${Math.round(i.percentageOfTotal||0)}%</td>
                </tr>
              `).join("")}
              ${l.length===0?'<tr><td colspan="4" style="text-align: center; color: #64748b; padding: 12px;">لا توجد مصروفات مسجلة</td></tr>':""}
            </tbody>
          </table>
        </div>

        <div class="page-footer-container">
          ${a(1,1)}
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
  ${S.join(`
`)}
</body>
</html>`}function ct(u){return new Promise(h=>{try{const o=document.createElement("iframe");o.style.position="fixed",o.style.right="0",o.style.bottom="0",o.style.width="794px",o.style.height="1122px",o.style.border="none",o.style.visibility="hidden",o.style.pointerEvents="none",document.body.appendChild(o);const x=o.contentWindow?.document;if(!x){o.parentNode&&o.parentNode.removeChild(o),h(!1);return}x.open(),x.write(u),x.close();const n=()=>{setTimeout(()=>{try{o.contentWindow?.focus(),o.contentWindow?.print()}catch{}setTimeout(()=>{o.parentNode&&o.parentNode.removeChild(o),h(!0)},1200)},350)};o.contentWindow?.document.readyState==="complete"?n():o.onload=n}catch{h(!1)}})}async function ht(u){const h=at(u),o=document.createElement("iframe");o.id="thari-pdf-iframe-"+Date.now(),o.style.position="fixed",o.style.top="0",o.style.left="-9999px",o.style.width="794px",o.style.height="1122px",o.style.border="none",o.style.backgroundColor="#ffffff",o.style.zIndex="-9999",o.style.pointerEvents="none",document.body.appendChild(o);try{const x=o.contentWindow?.document;if(!x)throw new Error("Could not initialize PDF rendering frame");if(x.open(),x.write(h),x.close(),document.fonts&&document.fonts.ready)try{await document.fonts.ready}catch{}if(x.fonts&&x.fonts.ready)try{await x.fonts.ready}catch{}await new Promise(T=>setTimeout(T,350));const n=Array.from(x.querySelectorAll(".report-page")),r=(await Q(async()=>{const{default:T}=await import("./vendor-exports-Cv5c0AKe.js").then(E=>E.a);return{default:T}},__vite__mapDeps([0,1,2]))).default,{jsPDF:g}=await Q(async()=>{const{jsPDF:T}=await import("./vendor-exports-Cv5c0AKe.js").then(E=>E.j);return{jsPDF:T}},__vite__mapDeps([0,1,2])),f=new g({orientation:"portrait",unit:"mm",format:"a4",compress:!0}),A=210,w=297,M=n.length>0?n:[x.body];for(let T=0;T<M.length;T++){const E=M[T],B=await r(E,{scale:2,useCORS:!0,logging:!1,width:794,height:1122,windowWidth:794,windowHeight:1122,backgroundColor:"#ffffff",scrollX:0,scrollY:0}),t=B.toDataURL("image/jpeg",.96);T>0&&f.addPage("a4","portrait"),f.addImage(t,"JPEG",0,0,A,w,void 0,"FAST"),B.width=0,B.height=0}return f.output("blob")}finally{o.parentNode&&o.parentNode.removeChild(o)}}function b(u){const h=String(u??"");return h.includes(",")||h.includes('"')||h.includes(`
`)||h.includes("\r")?`"${h.replace(/"/g,'""')}"`:h}function bt(u){const{metadata:h,reportType:o,account:x,scope:n,kpis:r,currencyBreakdown:g,expenseCategories:f,incomeCategories:A,walletSummaries:w,transactions:M,budgets:T=[],debts:E,goals:B}=u,t=[],p=n.baseCurrency.symbol,P=o==="summary",e={summary:"الملخص المالي التنفيذي العام",detailed:"كشف حساب العمليات والقيود التفصيلي",category:"تقرير تحليل الميزانية ومطابقة الإنفاق الفعلي",wealth:"تقرير صافي الثروة وتوزيع المحافظ والعملات",debts:"كشف الذمم والديون والالتزامات المالية",savings_goals:"تقرير الأهداف المالية ومتابعة المدخرات"}[o]||"تقرير ثري المالي";if(t.push("========================================================================================================"),t.push(`تطبيق ثـري المالي - ${e} | THARI Financial Report`),t.push("========================================================================================================"),t.push(`معرف التقرير (Report ID),${b(h.reportId)},البصمة الرقمية (Fingerprint),${b(h.fingerprint)}`),t.push(`صاحب الحساب,${b(x.name)},نوع الحساب,${b(x.accountTypeAr)},تاريخ وتوقيت الإصدار,${b(`${h.generatedAtFormattedAr} - ${h.generatedTimeFormattedAr}`)}`),t.push(`نطاق التقرير,${b(n.walletNameAr)},العملة المحددة,${b(n.currencyFilter?`${n.currencyMetadata?.nameAr} (${n.currencyMetadata?.code})`:`متعدد العملات (تقييم بـ ${n.baseCurrency.code})`)},الفترة الزمنية,${b(n.periodLabelAr)}`),t.push("--------------------------------------------------------------------------------------------------------"),t.push("المؤشرات المالية الرئيسية:"),t.push(`الرصيد الافتتاحي للفترة,${Math.round(r.openingBalance).toLocaleString()} ${p}`),t.push(`إجمالي الواردات (المقبوضات),+${Math.round(r.totalIncome).toLocaleString()} ${p},عدد عمليات الدخل,${r.incomeCount} حركة`),t.push(`إجمالي المنصرفات (المصروفات),-${Math.round(r.totalExpense).toLocaleString()} ${p},عدد عمليات الصرف,${r.expenseCount+r.transferCount} حركة`),t.push(`صافي الفائض / العجز المالي,${Math.round(r.netSavings).toLocaleString()} ${p},معدل الادخار,${r.savingsRatePercent}%`),t.push(`الرصيد الختامي للفترة,${Math.round(r.closingBalance).toLocaleString()} ${p},إجمالي عدد الحركات,${r.totalTransactions} حركة`),t.push("--------------------------------------------------------------------------------------------------------"),(o==="category"||T.length>0)&&T.length>0&&(t.push("جدول متابعة الميزانيات المحددة والإنفاق الفعلي:"),t.push(`التصنيف,الميزانية المعتمدة (${p}),الإنفاق الفعلي (${p}),المتبقي (${p}),نسبة الاستهلاك,الحالة`),T.forEach(s=>{t.push(`${b(s.categoryName)},${Math.round(s.budgetAmount).toLocaleString()},${Math.round(s.spentAmount).toLocaleString()},${Math.round(s.remainingAmount).toLocaleString()},${s.percentageUsed.toFixed(1)}%,${b(s.statusLabelAr)}`)}),t.push("--------------------------------------------------------------------------------------------------------")),(o==="debts"||E&&E.items.length>0)&&E&&(t.push("ملخص الذمم والديون:"),t.push(`إجمالي ديون لي (مستحقات),+${Math.round(E.totalReceivable).toLocaleString()} ${p},إجمالي ديون علي (التزامات),-${Math.round(E.totalPayable).toLocaleString()} ${p},صافي الموقف,${Math.round(E.netDebtPosition).toLocaleString()} ${p}`),t.push("كشف القيود والذمم:"),t.push(`الطرف / الاسم,النوع,المبلغ الأصلي,المدفوع / المسدد,المتبقي بالعملة,المعادل بـ (${p}),تاريخ الإنشاء,تاريخ الاستحقاق,الحالة,ملاحظات`),E.items.forEach(s=>{t.push(`${b(s.personName)},${b(s.typeLabelAr)},${Math.round(s.originalAmount).toLocaleString()} ${s.currency},${Math.round(s.paidAmount).toLocaleString()} ${s.currency},${Math.round(s.remainingAmount).toLocaleString()} ${s.currency},${Math.round(s.convertedRemaining).toLocaleString()} ${p},${b(s.createdAt||"-")},${b(s.dueDate||"-")},${b(s.statusLabelAr)},${b(s.note||"-")}`)}),t.push("--------------------------------------------------------------------------------------------------------")),(o==="savings_goals"||B&&B.items.length>0)&&B&&(t.push("ملخص الأهداف والمدخرات:"),t.push(`إجمالي المستهدف,+${Math.round(B.totalTargetAmount).toLocaleString()} ${p},إجمالي المجموع الفعلي,${Math.round(B.totalSavedAmount).toLocaleString()} ${p},نسبة الإنجاز العامة,${B.overallProgressPercent.toFixed(1)}%`),t.push("تفاصيل الأهداف المالية:"),t.push(`اسم الهدف,المبلغ المستهدف (${p}),المدخر الحالي (${p}),المتبقي للهدف (${p}),نسبة الإنجاز,تاريخ الهدف,الحالة`),B.items.forEach(s=>{t.push(`${b(s.name)},${Math.round(s.convertedTarget).toLocaleString()},${Math.round(s.convertedCurrent).toLocaleString()},${Math.round(s.remainingAmount).toLocaleString()},${s.progressPercent.toFixed(1)}%,${b(s.deadline||"-")},${s.isCompleted?"مكتمل":"قيد التجميع"}`)}),t.push("--------------------------------------------------------------------------------------------------------")),g.length>0&&(t.push("تحليل وتوزيع العملات (Multi-Currency Breakdown):"),t.push(`رمز العملة,اسم العملة,الرمز,عدد الحركات,الرصيد الافتتاحي,إجمالي المقبوضات,إجمالي المنصرفات,الصافي بالعملة,الرصيد الختامي,المعادل بـ (${n.baseCurrency.code})`),g.forEach(s=>{t.push(`${b(s.code)},${b(s.metadata.nameAr)},${b(s.metadata.symbol)},${s.transactionCount},${Math.round(s.openingBalance).toLocaleString()} ${s.metadata.symbol},+${Math.round(s.income).toLocaleString()} ${s.metadata.symbol},-${Math.round(s.expense).toLocaleString()} ${s.metadata.symbol},${Math.round(s.net).toLocaleString()} ${s.metadata.symbol},${Math.round(s.closingBalance).toLocaleString()} ${s.metadata.symbol},${Math.round(s.convertedClosingToBase||s.convertedNetToBase).toLocaleString()} ${p}`)}),t.push("--------------------------------------------------------------------------------------------------------")),w.length>0&&(t.push("توزيع أرصدة المحافظ المالية:"),t.push(`اسم المحفظة,العملة الأساسية,الرصيد الفعلي,الرصيد المعادل (${n.baseCurrency.code}),الحصة من إجمالي الثروة`),w.forEach(s=>{t.push(`${b(s.name)},${b(s.currencyCode)},${Math.round(s.rawBalance).toLocaleString()} ${s.currencyCode},${Math.round(s.convertedBalance).toLocaleString()} ${p},${s.percentageOfTotalWealth.toFixed(1)}%`)}),t.push("--------------------------------------------------------------------------------------------------------")),f.length>0&&(t.push("تحليل المصروفات حسب التصنيف:"),t.push(`اسم التصنيف,المبلغ المعادل (${n.baseCurrency.code}),النسبة من إجمالي المصروفات,عدد العمليات`),f.forEach(s=>{t.push(`${b(s.name)},${Math.round(s.totalAmount).toLocaleString()} ${p},${s.percentageOfTotal.toFixed(1)}%,${s.transactionCount}`)}),t.push("--------------------------------------------------------------------------------------------------------")),A.length>0&&(t.push("تحليل مصادر الدخل:"),t.push(`اسم المصدر / التصنيف,المبلغ المعادل (${n.baseCurrency.code}),النسبة من إجمالي الدخل,عدد العمليات`),A.forEach(s=>{t.push(`${b(s.name)},${Math.round(s.totalAmount).toLocaleString()} ${p},${s.percentageOfTotal.toFixed(1)}%,${s.transactionCount}`)}),t.push("--------------------------------------------------------------------------------------------------------")),o==="detailed"||o==="summary"){const s=P?M.slice(0,15):M;t.push(`جدول القيود المحاسبية والمعاملات المسجلة (${s.length} حركة معروضة):`),t.push(`رقم القيد,التاريخ,البيان / تفاصيل القيد,التصنيف,المحفظة,مدين (-),دائن (+),العملة الأصلية,المقيد/المخصوم بالمحفظة,الرصيد التراكمي للعملة,المعادل بـ (${n.baseCurrency.code}),الرصيد التراكمي الموحد`),s.forEach(C=>{const k=C.type==="income",F=C.type==="expense"||C.type==="transfer"?`-${C.originalAmount.toLocaleString()}`:"",d=k?`+${C.originalAmount.toLocaleString()}`:"",z=k?"+":"-",a=C.isCrossCurrencyWithWallet&&C.walletDeductionAmount!==void 0?`${z}${C.walletDeductionAmount.toLocaleString()} ${C.walletCurrencyCode}`:`${z}${C.originalAmount.toLocaleString()} ${C.currencyCode}`,N=C.currencyRunningBalance!==void 0?`${Math.round(C.currencyRunningBalance).toLocaleString()} ${C.currencyCode}`:"-";t.push(`${C.index},${b(C.date)},${b(C.note||C.categoryName)},${b(C.categoryName)},${b(C.walletName)},${b(F)},${b(d)},${b(C.currencyCode)},${b(a)},${b(N)},${Math.round(C.convertedAmount).toLocaleString()} ${p},${C.runningBalance!==void 0?Math.round(C.runningBalance).toLocaleString()+" "+p:"-"}`)}),t.push("--------------------------------------------------------------------------------------------------------")}return t.push("تنويه تقني,تم استخراج هذا التقرير المالي آلياً عبر تطبيق ثـري. البيانات محفوظة محلياً ومشفرة بالكامل على جهاز المستخدم."),t.push(`رمز التحقق,${b(h.fingerprint)} | QR-ENCODED`),t.push("========================================================================================================"),"\uFEFF"+t.join(`
`)}async function gt(u){const h=await Q(()=>import("./excelCompat-CtUolTaj.js"),__vite__mapDeps([3,0,1,2])),o=h.utils.book_new(),{metadata:x,reportType:n,account:r,scope:g,kpis:f,currencyBreakdown:A,expenseCategories:w,incomeCategories:M,walletSummaries:T,transactions:E,budgets:B=[],debts:t,goals:p}=u,P=g.baseCurrency.symbol,e={summary:"الملخص المالي التنفيذي العام",detailed:"كشف القيود والمعاملات المحاسبي التفصيلي",category:"تقرير تحليل الميزانية ومطابقة الإنفاق الفعلي",wealth:"تقرير صافي الثروة وتوزيع المحافظ والعملات",debts:"كشف الذمم والديون والالتزامات المالية",savings_goals:"تقرير الأهداف المالية ومتابعة المدخرات"}[n]||"تقرير ثري المالي",s=g.selectedWallets&&g.selectedWallets.length>0?g.selectedWallets.map(d=>`${d.name} (${d.currencyCode})`).join("، "):g.walletNameAr||"كافة المحافظ المالية",C=g.currenciesInScope&&g.currenciesInScope.length>0?g.currenciesInScope.map(d=>`${d.code} (${d.symbol})`).join("، "):g.currencyFilter||"كافة العملات",k=[["تطبيق ثـري للإدارة المالية الذكية - "+e],[],["صاحب الحساب",`${r.name}`,"تاريخ الإصدار",`${x.generatedAtFormattedAr}`],["نطاق المحافظ المحددة",s,"العملات قيد التقرير",C],["فترة التقرير",g.periodLabelAr,"عملة التقييم الموحدة",`${g.baseCurrency.code} (${g.baseCurrency.symbol})`],[],["المؤشرات المالية الرئيسية (تقييم موحد)","القيمة","العملة / تفاصيل"],["الرصيد الافتتاحي للفترة",Math.round(f.openingBalance),P],["إجمالي الواردات (المقبوضات)",Math.round(f.totalIncome),`${P} (${f.incomeCount} حركة)`],["إجمالي المنصرفات (المصروفات)",Math.round(f.totalExpense),`${P} (${f.expenseCount} حركة)`],["صافي الفائض / العجز المالي",Math.round(f.netSavings),P],["معدل الادخار",`${f.savingsRatePercent}%`,""],["الرصيد الختامي للفترة",Math.round(f.closingBalance),P],["إجمالي عدد الحركات المسجلة",f.totalTransactions,"حركة"]];u.walletLedgers&&u.walletLedgers.length>0&&(k.push([]),k.push(["تفصيل أرصدة وحركة المحافظ المالية (مراجعة كل محفظة على حدة)","العملة","الرصيد الافتتاحي","إجمالي الوارد (+)","إجمالي المنصرف (-)","صافي الحركة","الرصيد الختامي (=)","عدد العمليات"]),u.walletLedgers.forEach(d=>{k.push([d.walletName,d.currencyCode,Math.round(d.openingBalance),Math.round(d.totalIncome),Math.round(d.totalExpense),Math.round(d.netAmount),Math.round(d.closingBalance),`${d.transactions.length} حركة`])})),A&&A.length>0&&(k.push([]),k.push(["مصفوفة العملات والأرصدة","الافتتاحي","الوارد (+)","المنصرف (-)","الصافي بالعملة","الختامي بالعملة","المعادل بالأساسية ("+g.baseCurrency.code+")","عدد العمليات"]),A.forEach(d=>{k.push([d.metadata?.nameAr||d.code,Math.round(d.openingBalance),Math.round(d.income),Math.round(d.expense),Math.round(d.net),Math.round(d.closingBalance),Math.round(d.convertedClosingToBase||d.convertedNetToBase),`${d.transactionCount} حركة`])}));const H=h.utils.aoa_to_sheet(k);if(H["!cols"]=[{wch:32},{wch:18},{wch:20},{wch:20},{wch:20},{wch:20},{wch:22},{wch:16}],H["!views"]=[{RTL:!0}],h.utils.book_append_sheet(o,H,"الملخص التنفيذي"),u.walletLedgers&&u.walletLedgers.length>0&&u.walletLedgers.forEach((d,z)=>{const a=d.metadata?.symbol||d.currencyCode,N=[[`كشف حساب المحفظة: ${d.walletName} (${d.currencyCode})`],[],["الرصيد الافتتاحي",Math.round(d.openingBalance),a,"إجمالي الوارد (+)",Math.round(d.totalIncome),a],["إجمالي المنصرف (-)",Math.round(d.totalExpense),a,"الرصيد الختامي (=)",Math.round(d.closingBalance),a],["صافي حركة المحفظة",Math.round(d.netAmount),a,"عدد العمليات",d.transactions.length,"عملية"],[],["م","التاريخ","البيان وتفاصيل العملية","التصنيف","منصرف / مدين (-)","وارد / دائن (+)",`رصيد المحفظة (${a})`,"ملاحظات إضافية"]];d.transactions.forEach((i,y)=>{const _=i.walletEntryDirection?i.walletEntryDirection==="inflow":i.type==="income",$=!_,O=i.walletRunningBalance!==void 0?Math.round(i.walletRunningBalance):"";N.push([y+1,i.date,i.note||i.categoryName,i.categoryName,$?Math.round(i.originalAmount):"",_?Math.round(i.originalAmount):"",O,i.conversionNote||""])});const W=h.utils.aoa_to_sheet(N);W["!cols"]=[{wch:8},{wch:14},{wch:38},{wch:18},{wch:18},{wch:18},{wch:20},{wch:26}],W["!views"]=[{RTL:!0}];const S=d.walletName.replace(/[\\/?*:[\]]/g,"").slice(0,20).trim(),l=`محفظة ${z+1} - ${S}`.slice(0,31);h.utils.book_append_sheet(o,W,l)}),E&&E.length>0){const d=[["رقم القيد","التاريخ","الوقت","البيان وتفاصيل القيد","التصنيف","المحفظة","مدين (-)","دائن (+)","العملة الأصلية","المقيد بالمحفظة","الرصيد التراكمي للعملة","المعادل بالأساسية ("+g.baseCurrency.code+")","الرصيد التراكمي الموحد","توثيق الصرف"]];E.forEach(a=>{const N=a.unifiedEntryDirection,W=N?N==="inflow":a.type==="income",S=N?N==="outflow":a.type==="expense"||a.type==="transfer",l=N==="internal",i=S&&!l?a.originalAmount:"",y=W&&!l?a.originalAmount:"",_=l?"":W?"+":"-",$=l?`تحويل داخلي (${a.originalAmount.toLocaleString()} ${a.currencyCode})`:a.isCrossCurrencyWithWallet&&a.walletDeductionAmount!==void 0?`${_}${a.walletDeductionAmount.toLocaleString()} ${a.walletCurrencyCode}`:`${_}${a.originalAmount.toLocaleString()} ${a.currencyCode}`;d.push([a.index,a.date,a.time||"",a.note||a.categoryName,a.categoryName,a.walletName,i,y,a.currencyCode,$,a.currencyRunningBalance!==void 0?Math.round(a.currencyRunningBalance):"",Math.round(a.convertedAmount),a.runningBalance!==void 0?Math.round(a.runningBalance):"",a.conversionNote||""])});const z=h.utils.aoa_to_sheet(d);z["!cols"]=[{wch:10},{wch:14},{wch:10},{wch:38},{wch:18},{wch:18},{wch:16},{wch:16},{wch:14},{wch:22},{wch:20},{wch:22},{wch:20},{wch:25}],z["!views"]=[{RTL:!0}],h.utils.book_append_sheet(o,z,"كشف الحساب العام"),u.currencyLedgers&&u.currencyLedgers.length>1&&u.currencyLedgers.forEach(a=>{const N=[[`كشف حساب المعاملات المحاسبية - عملة ${a.metadata?.nameAr||a.currencyCode} (${a.currencyCode})`],[],["الرصيد الافتتاحي",Math.round(a.openingBalance),a.metadata?.symbol||a.currencyCode,"إجمالي الإيداعات (+)",Math.round(a.totalIncome),a.metadata?.symbol||a.currencyCode],["إجمالي المسحوبات (-)",Math.round(a.totalExpense),a.metadata?.symbol||a.currencyCode,"الرصيد الختامي (=)",Math.round(a.closingBalance),a.metadata?.symbol||a.currencyCode],["صافي حركة الفترة",Math.round(a.netAmount),a.metadata?.symbol||a.currencyCode,"إجمالي عدد العمليات",a.transactions.length,"حركة"],[],["#","التاريخ","الوقت","البيان وتفاصيل القيد","التصنيف","المحفظة","مدين (-)","دائن (+)","الرصيد التراكمي للعملة","توثيق الصرف"]];a.transactions.forEach((S,l)=>{const i=S.unifiedEntryDirection,y=i?i==="inflow":S.type==="income",_=i?i==="outflow":S.type==="expense"||S.type==="transfer",$=i==="internal";N.push([l+1,S.date,S.time||"",S.note||S.categoryName,S.categoryName,S.walletName,_&&!$?S.originalAmount:"",y&&!$?S.originalAmount:"",S.currencyRunningBalance!==void 0?Math.round(S.currencyRunningBalance):"",S.conversionNote||""])});const W=h.utils.aoa_to_sheet(N);W["!cols"]=[{wch:8},{wch:14},{wch:10},{wch:38},{wch:18},{wch:18},{wch:16},{wch:16},{wch:22},{wch:25}],W["!views"]=[{RTL:!0}],h.utils.book_append_sheet(o,W,`كشف (${a.currencyCode})`)})}const F=[];if(w&&w.length>0&&(F.push(["تحليل مصروفات التصنيفات","المبلغ المعادل ("+g.baseCurrency.code+")","النسبة من الإجمالي","عدد العمليات"]),w.forEach(d=>{F.push([d.name,Math.round(d.totalAmount),`${d.percentageOfTotal.toFixed(1)}%`,d.transactionCount])}),F.push([])),M&&M.length>0&&(F.push(["تحليل مصادر الدخل","المبلغ المعادل ("+g.baseCurrency.code+")","النسبة من الإجمالي","عدد العمليات"]),M.forEach(d=>{F.push([d.name,Math.round(d.totalAmount),`${d.percentageOfTotal.toFixed(1)}%`,d.transactionCount])}),F.push([])),B&&B.length>0&&(F.push(["جدول متابعة الميزانيات المعتمدة","الميزانية المحددة","المنصرف الفعلي","المتبقي","نسبة الاستهلاك","الحالة"]),B.forEach(d=>{F.push([d.categoryName,Math.round(d.budgetAmount),Math.round(d.spentAmount),Math.round(d.remainingAmount),`${d.percentageUsed.toFixed(1)}%`,d.statusLabelAr])})),F.length>0){const d=h.utils.aoa_to_sheet(F);d["!cols"]=[{wch:28},{wch:22},{wch:18},{wch:16},{wch:18},{wch:16}],d["!views"]=[{RTL:!0}],h.utils.book_append_sheet(o,d,"التصنيفات والميزانيات")}if(t&&t.items&&t.items.length>0){const d=[["ملخص الذمم والديون"],["إجمالي مستحقات لي",Math.round(t.totalReceivable),P],["إجمالي التزامات علي",Math.round(t.totalPayable),P],["صافي الموقف المالي للديون",Math.round(t.netDebtPosition),P],[],["الطرف / الاسم","النوع","المبلغ الأصلي","العملة","المسدد","المتبقي","المعادل بـ "+g.baseCurrency.code,"تاريخ الإنشاء","تاريخ الاستحقاق","الحالة","ملاحظات"]];t.items.forEach(a=>{d.push([a.personName,a.typeLabelAr,a.originalAmount,a.currency,a.paidAmount,a.remainingAmount,Math.round(a.convertedRemaining),a.createdAt||"",a.dueDate||"",a.statusLabelAr,a.note||""])});const z=h.utils.aoa_to_sheet(d);z["!cols"]=[{wch:22},{wch:16},{wch:16},{wch:10},{wch:16},{wch:16},{wch:20},{wch:14},{wch:14},{wch:14},{wch:30}],z["!views"]=[{RTL:!0}],h.utils.book_append_sheet(o,z,"كشف الديون والذمم")}if(p?.items&&p.items.length>0){const d=[["اسم الهدف المالي","المبلغ المستهدف","المبلغ المحقق","المتبقي","نسبة الإنجاز","الحالة"]];p.items.forEach(a=>{const N=a.targetAmount||0,W=a.currentAmount||0,S=a.progressPercent??(N>0?W/N*100:0);d.push([a.name,N,W,Math.max(0,N-W),`${S.toFixed(1)}%`,a.isCompleted||S>=100?"مكتمل":"قيد الإنجاز"])});const z=h.utils.aoa_to_sheet(d);z["!cols"]=[{wch:26},{wch:18},{wch:18},{wch:18},{wch:16},{wch:16}],z["!views"]=[{RTL:!0}],h.utils.book_append_sheet(o,z,"الأهداف المالية")}return o}function wt(u){const{metadata:h,reportType:o,account:x,scope:n,kpis:r,currencyBreakdown:g,expenseCategories:f,incomeCategories:A,walletSummaries:w,transactions:M,budgets:T=[],debts:E,goals:B}=u,t=n.baseCurrency.symbol,p=o==="summary",V={summary:"الملخص المالي التنفيذي العام",detailed:"كشف القيود والمعاملات المحاسبي التفصيلي",category:"تقرير تحليل الميزانية ومطابقة الإنفاق الفعلي",wealth:"تقرير صافي الثروة وتوزيع المحافظ والعملات",debts:"كشف الذمم والديون والالتزامات المالية",savings_goals:"تقرير الأهداف المالية ومتابعة المدخرات"}[o]||"تقرير ثري المالي";return`
<html dir="rtl" lang="ar">
<head>
<meta charset="UTF-8">
<title>تقرير ثري المالي - ${h.reportId}</title>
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
  <h1>تطبيق ثـري المالي - ${V}</h1>
  
  <table class="meta-table">
    <tr>
      <td>معرف التقرير:</td>
      <td class="val">${h.reportId}</td>
      <td>البصمة الرقمية:</td>
      <td class="val">${h.fingerprint}</td>
    </tr>
    <tr>
      <td>صاحب الحساب:</td>
      <td class="val">${x.name} (${x.accountTypeAr})</td>
      <td>تاريخ الإصدار:</td>
      <td class="val">${h.generatedAtFormattedAr} - ${h.generatedTimeFormattedAr}</td>
    </tr>
    <tr>
      <td>نطاق المحافظ المحددة:</td>
      <td class="val">${n.selectedWallets&&n.selectedWallets.length>0?n.selectedWallets.map(e=>`${e.name} (${e.currencyCode})`).join("، "):n.walletNameAr||"كافة المحافظ"}</td>
      <td>العملات قيد التقرير:</td>
      <td class="val">${n.currenciesInScope&&n.currenciesInScope.length>0?n.currenciesInScope.map(e=>`${e.code} (${e.symbol})`).join("، "):n.currencyFilter||"كافة العملات"}</td>
    </tr>
    <tr>
      <td>عملة التقييم الموحدة:</td>
      <td class="val">${n.baseCurrency.code} (${n.baseCurrency.symbol})</td>
      <td>فترة التقرير:</td>
      <td class="val">${n.periodLabelAr}</td>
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
      <td>${Math.round(r.openingBalance).toLocaleString()} ${t}</td>
      <td>بداية الفترة الزمنية المحددة</td>
      <td>-</td>
    </tr>
    <tr>
      <td><b>إجمالي الواردات (المقبوضات)</b></td>
      <td style="color: #047857; font-weight: bold;">+${Math.round(r.totalIncome).toLocaleString()} ${t}</td>
      <td>إجمالي المقبوضات المحققة</td>
      <td>${r.incomeCount} حركة</td>
    </tr>
    <tr>
      <td><b>إجمالي المنصرفات (المصروفات)</b></td>
      <td style="color: #be123c; font-weight: bold;">-${Math.round(r.totalExpense).toLocaleString()} ${t}</td>
      <td>إجمالي المصروفات والتحويلات</td>
      <td>${r.expenseCount+r.transferCount} حركة</td>
    </tr>
    <tr>
      <td><b>صافي الفائض / العجز المالي</b></td>
      <td style="font-weight: bold; color: ${r.netSavings>=0?"#047857":"#be123c"};">${Math.round(r.netSavings).toLocaleString()} ${t}</td>
      <td>معدل الادخار: ${r.savingsRatePercent}%</td>
      <td>-</td>
    </tr>
    <tr>
      <td><b>الرصيد الختامي للفترة</b></td>
      <td style="font-weight: bold;">${Math.round(r.closingBalance).toLocaleString()} ${t}</td>
      <td>إجمالي الحركات في التقرير</td>
      <td>${r.totalTransactions} حركة</td>
    </tr>
  </table>

  ${T.length>0?`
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
    ${T.map(e=>`
    <tr>
      <td><b>${e.categoryName}</b></td>
      <td>${Math.round(e.budgetAmount).toLocaleString()} ${t}</td>
      <td style="color: ${e.isOverBudget?"#be123c":"#0f172a"}; font-weight: bold;">${Math.round(e.spentAmount).toLocaleString()} ${t}</td>
      <td style="color: ${e.remainingAmount<0?"#be123c":"#047857"}; font-weight: bold;">${Math.round(e.remainingAmount).toLocaleString()} ${t}</td>
      <td>${e.percentageUsed.toFixed(1)}%</td>
      <td>${e.statusLabelAr}</td>
    </tr>
    `).join("")}
  </table>
  `:""}

  ${E&&E.items.length>0?`
  <h2>كشف الذمم والديون والالتزامات المالية</h2>
  <table>
    <tr>
      <th>الطرف / الشخص</th>
      <th>نوع الذمة</th>
      <th>المبلغ الأصلي</th>
      <th>المسدد</th>
      <th>المتبقي بالعملة</th>
      <th>المعادل (${t})</th>
      <th>تاريخ الاستحقاق</th>
      <th>الحالة</th>
    </tr>
    ${E.items.map(e=>`
    <tr>
      <td><b>${e.personName}</b></td>
      <td style="color: ${e.type==="to_me"?"#047857":"#be123c"}; font-weight: bold;">${e.typeLabelAr}</td>
      <td>${Math.round(e.originalAmount).toLocaleString()} ${e.currency}</td>
      <td>${Math.round(e.paidAmount).toLocaleString()} ${e.currency}</td>
      <td style="font-weight: bold;">${Math.round(e.remainingAmount).toLocaleString()} ${e.currency}</td>
      <td><b>${Math.round(e.convertedRemaining).toLocaleString()} ${t}</b></td>
      <td>${e.dueDate||"-"}</td>
      <td>${e.statusLabelAr}</td>
    </tr>
    `).join("")}
  </table>
  `:""}

  ${B&&B.items.length>0?`
  <h2>تقرير الأهداف المالية ومتابعة المدخرات</h2>
  <table>
    <tr>
      <th>اسم الهدف</th>
      <th>المستهدف (${t})</th>
      <th>المدخر الفعلي (${t})</th>
      <th>المتبقي للهدف (${t})</th>
      <th>نسبة الإنجاز</th>
      <th>تاريخ الهدف</th>
      <th>الحالة</th>
    </tr>
    ${B.items.map(e=>`
    <tr>
      <td><b>${e.name}</b></td>
      <td>${Math.round(e.convertedTarget).toLocaleString()} ${t}</td>
      <td style="color: #047857; font-weight: bold;">${Math.round(e.convertedCurrent).toLocaleString()} ${t}</td>
      <td>${Math.round(e.remainingAmount).toLocaleString()} ${t}</td>
      <td><b>${e.progressPercent.toFixed(1)}%</b></td>
      <td>${e.deadline||"-"}</td>
      <td>${e.isCompleted?"مكتمل":"قيد التجميع"}</td>
    </tr>
    `).join("")}
  </table>
  `:""}

  ${g.length>0?`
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
      <th>المعادل بـ (${n.baseCurrency.code})</th>
      <th>سعر الصرف التقديري</th>
    </tr>
    ${g.map(e=>`
    <tr>
      <td><b>${e.code}</b></td>
      <td>${e.metadata.nameAr}</td>
      <td>${e.metadata.symbol}</td>
      <td>${e.transactionCount}</td>
      <td style="color: #047857;">+${Math.round(e.income).toLocaleString()}</td>
      <td style="color: #be123c;">-${Math.round(e.expense).toLocaleString()}</td>
      <td>${Math.round(e.net).toLocaleString()} ${e.metadata.symbol}</td>
      <td><b>${Math.round(e.convertedNetToBase).toLocaleString()} ${t}</b></td>
      <td>1 ${e.code} = ${e.exchangeRateToBase.toFixed(4)} ${n.baseCurrency.code}</td>
    </tr>
    `).join("")}
  </table>
  `:""}

  ${w.length>0?`
  <h2>توزيع أرصدة المحافظ المالية</h2>
  <table>
    <tr>
      <th>اسم المحفظة</th>
      <th>العملة الأساسية</th>
      <th>الرصيد الفعلي</th>
      <th>الرصيد المعادل بـ (${n.baseCurrency.code})</th>
      <th>الحصة من إجمالي الثروة</th>
    </tr>
    ${w.map(e=>`
    <tr>
      <td><b>${e.name}</b></td>
      <td>${e.currencyCode}</td>
      <td>${Math.round(e.rawBalance).toLocaleString()} ${e.currencyCode}</td>
      <td><b>${Math.round(e.convertedBalance).toLocaleString()} ${t}</b></td>
      <td>${e.percentageOfTotalWealth.toFixed(1)}%</td>
    </tr>
    `).join("")}
  </table>
  `:""}

  ${f.length>0?`
  <h2>تحليل المصروفات حسب التصنيف</h2>
  <table>
    <tr>
      <th>اسم التصنيف</th>
      <th>المبلغ المعادل بـ (${n.baseCurrency.code})</th>
      <th>النسبة من إجمالي المصروفات</th>
      <th>عدد العمليات</th>
    </tr>
    ${f.map(e=>`
    <tr>
      <td><b>${e.name}</b></td>
      <td>${Math.round(e.totalAmount).toLocaleString()} ${t}</td>
      <td>${e.percentageOfTotal.toFixed(1)}%</td>
      <td>${e.transactionCount}</td>
    </tr>
    `).join("")}
  </table>
  `:""}

  ${A.length>0?`
  <h2>تحليل مصادر الدخل</h2>
  <table>
    <tr>
      <th>اسم المصدر / التصنيف</th>
      <th>المبلغ المعادل بـ (${n.baseCurrency.code})</th>
      <th>النسبة من إجمالي الدخل</th>
      <th>عدد العمليات</th>
    </tr>
    ${A.map(e=>`
    <tr>
      <td><b>${e.name}</b></td>
      <td>${Math.round(e.totalAmount).toLocaleString()} ${t}</td>
      <td>${e.percentageOfTotal.toFixed(1)}%</td>
      <td>${e.transactionCount}</td>
    </tr>
    `).join("")}
  </table>
  `:""}

  ${(o==="detailed"||o==="summary")&&M.length>0?`
  <h2>كشف حساب القيود والمعاملات المسجلة (${(p?M.slice(0,15):M).length} حركة)</h2>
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
      <th>المعادل بـ (${n.baseCurrency.code})</th>
      <th>الرصيد التراكمي</th>
    </tr>
    ${(p?M.slice(0,15):M).map(e=>{const s=e.type==="income",C=e.type==="expense"||e.type==="transfer",k=s?"+":"-",H=e.isCrossCurrencyWithWallet&&e.walletDeductionAmount!==void 0?`${k}${e.walletDeductionAmount.toLocaleString()} ${e.walletCurrencyCode}`:`${k}${e.originalAmount.toLocaleString()} ${e.currencyCode}`;return`
      <tr>
        <td>${e.index}</td>
        <td>${e.date}</td>
        <td><b>${e.note||e.categoryName}</b></td>
        <td>${e.categoryName}</td>
        <td>${e.walletName}</td>
        <td style="color: #be123c; font-weight: bold; text-align: left; direction: ltr;">${C?`-${e.originalAmount.toLocaleString()}`:"-"}</td>
        <td style="color: #047857; font-weight: bold; text-align: left; direction: ltr;">${s?`+${e.originalAmount.toLocaleString()}`:"-"}</td>
        <td>${e.currencyCode}</td>
        <td>${H}</td>
        <td><b>${Math.round(e.convertedAmount).toLocaleString()} ${t}</b></td>
        <td style="font-weight: bold; text-align: left; direction: ltr;">${e.runningBalance!==void 0?Math.round(e.runningBalance).toLocaleString()+" "+t:"-"}</td>
      </tr>
      `}).join("")}
  </table>
  `:""}

  <br>
  <p style="font-size: 9pt; color: #64748b; text-align: center;">
    تنويه: تم تصدير هذا التقرير المالي آلياً بصيغة Excel المتكاملة من تطبيق ثـري المالي. جميع البيانات مشفرة ومحفوظة محلياً على جهازك. | بصمة التحقق: ${h.fingerprint}
  </p>
</body>
</html>
  `}let tt=!1;async function vt(u,h="pdf"){if(!tt){tt=!0;try{const o=st(new Date),x=u.reportType||"summary",n=u.scope?.selectedWallets||[],r=n.length===1?n[0].name.replace(/[\\/:*?"<>|\s]+/g,"-").replace(/^-+|-+$/g,"").slice(0,24)||"Wallet":n.length>1?`${n.length}Wallets`:"AllWallets";if(h==="excel"){const M=await gt(u),T=`THARI_${x.toUpperCase()}_${r}_${o}.xlsx`;await ut(M,T,"تقرير ثري المالي (Excel XLSX)");return}if(h==="print"&&!Z.isNativePlatform()){const M=at(u);if(await ct(M))return}const g=await ht(u),f=`THARI_${x.toUpperCase()}_${r}_${o}.pdf`;await pt(g,f,h==="share"?"مشاركة التقرير المالي (PDF)":"تنزيل وحفظ التقرير المالي (PDF)",h==="pdf"||h==="print")}catch(o){const x=o?.name,n=o?.message||"";if(x==="AbortError"||n.includes("cancel")||n.includes("abort"))return}finally{tt=!1}}}async function pt(u,h,o,x=!1){const n="application/pdf";if(Z.isNativePlatform())try{const r=await new Promise((f,A)=>{const w=new FileReader;w.onloadend=()=>{const M=w.result,T=M.includes(",")?M.split(",")[1]:M;f(T)},w.onerror=A,w.readAsDataURL(u)}),g=await et.writeFile({path:h,data:r,directory:nt.Documents});await ot.share({title:o,url:g.uri,dialogTitle:o});return}catch(r){const g=r.name,f=r.message||"";if(g==="AbortError"||f.includes("cancel")||f.includes("abort"))return}if(!x&&navigator.share&&navigator.canShare)try{const r=new File([u],h,{type:n});if(navigator.canShare({files:[r]})){await navigator.share({title:o,text:o,files:[r]});return}}catch(r){if(r.name==="AbortError"||r.message?.includes("cancel"))return}try{const r=URL.createObjectURL(u),g=document.createElement("a");g.href=r,g.download=h,g.style.display="none",document.body.appendChild(g),g.click(),setTimeout(()=>{document.body.removeChild(g),URL.revokeObjectURL(r)},1e3)}catch{}}async function ut(u,h,o="تصدير كشف حساب Excel (XLSX)"){const x=await Q(()=>import("./excelCompat-CtUolTaj.js"),__vite__mapDeps([3,0,1,2])),n="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";if(Z.isNativePlatform())try{const f=await x.write(u,{bookType:"xlsx",type:"base64"}),A=await et.writeFile({path:h,data:f,directory:nt.Documents});await ot.share({title:o,url:A.uri,dialogTitle:o});return}catch(f){const A=f.name,w=f.message||"";if(A==="AbortError"||w.includes("cancel")||w.includes("abort"))return}const r=await x.write(u,{bookType:"xlsx",type:"array"}),g=new Blob([r],{type:n});if(navigator.share&&navigator.canShare)try{const f=new File([g],h,{type:n});if(navigator.canShare({files:[f]})){await navigator.share({title:o,text:o,files:[f]});return}}catch(f){if(f.name==="AbortError"||f.message?.includes("cancel"))return}try{const f=URL.createObjectURL(g),A=document.createElement("a");A.href=f,A.download=h,A.style.display="none",document.body.appendChild(A),A.click(),setTimeout(()=>{document.body.removeChild(A),URL.revokeObjectURL(f)},1e3)}catch{}}async function At(u,h,o="application/json",x="تصدير ومشاركة ملف ثري"){if(Z.isNativePlatform())try{const n=await et.writeFile({path:h,data:u,directory:nt.Documents,encoding:dt.UTF8});await ot.share({title:x,url:n.uri,dialogTitle:x});return}catch(n){const r=n.name,g=n.message||"";if(r==="AbortError"||g.includes("cancel")||g.includes("abort"))return}if(navigator.share&&navigator.canShare)try{const n=new Blob([u],{type:o}),r=new File([n],h,{type:o});if(navigator.canShare({files:[r]})){await navigator.share({title:x,text:x,files:[r]});return}}catch(n){if(n.name==="AbortError"||n.message?.includes("cancel"))return}try{const n=new Blob([u],{type:o}),r=URL.createObjectURL(n),g=document.createElement("a");g.href=r,g.download=h,g.style.display="none",document.body.appendChild(g),g.click(),setTimeout(()=>{document.body.removeChild(g),URL.revokeObjectURL(r)},1e3)}catch{}}function Ct(u){const{metadata:h,reportType:o,account:x,scope:n,kpis:r,walletLedgers:g=[],currencyBreakdown:f=[],expenseCategories:A=[]}=u,w=n.baseCurrency?.symbol||"SAR",M=n.baseCurrency?.code||"SAR",E={summary:"الملخص المالي التنفيذي",detailed:"كشف القيود والمعاملات التفصيلي",category:"تقرير تحليل الميزانية والإنفاق",wealth:"تقرير صافي الثروة وتوزيع المحافظ",debts:"كشف الذمم والديون والالتزامات",savings_goals:"تقرير الأهداف المالية والمدخرات"}[o]||"التقرير المالي",B=r.netSavings>=0?"+":"",t=[`📊 *تطبيق ثـري المالي | ${E}*`,"━━━━━━━━━━━━━━━━━━━━",`👤 *الحساب:* ${x.name}`,`💼 *النطاق:* ${n.walletNameAr}`,`📅 *الفترة:* ${n.periodLabelAr}`,`🔢 *إجمالي العمليات:* ${r.totalTransactions} حركة`,"━━━━━━━━━━━━━━━━━━━━",`📈 *المؤشرات المالية الرئيسية (${M}):*`,`• الواردات (المقبوضات): +${Math.round(r.totalIncome).toLocaleString()} ${w} (${r.incomeCount} قيد)`,`• المنصرفات (المصروفات): -${Math.round(r.totalExpense).toLocaleString()} ${w} (${r.expenseCount+r.transferCount} قيد)`,`• صافي الفائض / العجز: ${B}${Math.round(r.netSavings).toLocaleString()} ${w} (${r.savingsRatePercent}% ادخار)`,`• الرصيد الختامي: ${Math.round(r.closingBalance).toLocaleString()} ${w}`];return g.length>0&&(t.push("━━━━━━━━━━━━━━━━━━━━"),t.push("🏦 *تفصيل أرصدة وحركة المحافظ:*"),g.forEach(p=>{const P=p.metadata?.symbol||p.currencyCode;t.push(`• *${p.walletName}* (${p.currencyCode}): افتتاحي ${Math.round(p.openingBalance).toLocaleString()} | وارد +${Math.round(p.totalIncome).toLocaleString()} | منصرف -${Math.round(p.totalExpense).toLocaleString()} | *الختامي: ${Math.round(p.closingBalance).toLocaleString()} ${P}*`)})),f.length>1&&(t.push("━━━━━━━━━━━━━━━━━━━━"),t.push("💱 *تفصيل العملات المتعددة:*"),f.forEach(p=>{t.push(`• ${p.code} (${p.metadata.nameAr}): صافي ${p.net>=0?"+":""}${Math.round(p.net).toLocaleString()} ${p.metadata.symbol} | ختامي: ${Math.round(p.closingBalance).toLocaleString()} ${p.metadata.symbol}`)})),A.length>0&&(t.push("━━━━━━━━━━━━━━━━━━━━"),t.push("🏷️ *أبرز بنود الإنفاق:*"),A.slice(0,4).forEach(p=>{t.push(`• ${p.name}: ${Math.round(p.totalAmount).toLocaleString()} ${w} (${Math.round(p.percentageOfTotal)}%)`)})),t.push("━━━━━━━━━━━━━━━━━━━━"),t.push(`📅 تاريخ الإصدار: ${h.generatedAtFormattedAr}`),t.push("📱 مستخرج عبر تطبيق ثـري للإدارة المالية الذكية"),t.join(`
`)}export{bt as buildExcelReportCSV,wt as buildExcelReportHTML,gt as buildModernExcelWorkbook,at as buildPrintableReportHTML,Ct as buildReportTextSummary,At as exportAndShareNativeFile,pt as exportAndSharePdfFile,ut as exportAndShareXlsxFile,ht as generatePdfBlobFromModel,ct as printHtmlViaIframe,vt as printOrShareFinancialReport};
