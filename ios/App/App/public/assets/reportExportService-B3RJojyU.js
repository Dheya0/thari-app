const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/vendor-exports-BDRW9Zr1.js","assets/vendor-capacitor-B0bPhXMw.js"])))=>i.map(i=>d[i]);
import{_ as Q,C as Z,F as et,E as dt,D as nt,c as ot}from"./vendor-capacitor-B0bPhXMw.js";import{f as st}from"./index-ggPxclrR.js";import"./vendor-motion-BNfEWppE.js";import"./vendor-charts-Gv66CMf-.js";import"./vendor-icons-CCGCjBug.js";function c(u){return u==null?"":String(u).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function m(u){return u==null||isNaN(u)?"0":Math.round(u).toLocaleString("en-US")}function at(u){const{metadata:h,reportType:n,account:x,scope:o,kpis:i,currencyBreakdown:g=[],expenseCategories:f=[],walletSummaries:w=[],walletLedgers:$=[],transactions:B=[],budgets:E=[],debts:M,goals:T}=u,t=o.baseCurrency?.symbol||"SAR",p=o.baseCurrency?.code||"SAR",D={summary:"الملخص المالي التنفيذي الشامل",detailed:"كشف حساب العمليات والقيود التفصيلي (مقسم حسب المحافظ)",category:"تقرير الميزانية ومطابقة الإنفاق الفعلي",wealth:"تقرير صافي الثروة وتوزيع المحافظ والعملات",debts:"كشف الديون والالتزامات المالية",savings_goals:"تقرير الأهداف المالية ومتابعة المدخرات"},V=D[n]||D.summary,e=o.periodLabelAr||(o.startDate&&o.endDate?`من ${o.startDate} إلى ${o.endDate}`:"كافة الفترات المسجلة"),s=o.selectedWallets&&o.selectedWallets.length>0?o.isAllWallets?`كافة المحافظ المالية (${o.selectedWallets.length} محافظ)`:o.selectedWallets.map(d=>d.name).join(" ، "):o.walletNameAr||"كافة المحافظ المالية",C=o.currenciesInScope&&o.currenciesInScope.length>0?o.currenciesInScope.map(d=>`${d.nameAr} (${d.code})`).join(" ، "):p,k=(d,r)=>`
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
                    صفحة ${d} من ${r}
                  </div>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </div>
  `,H=(d,r)=>`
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
              الحساب: ${c(x.name)} • صفحة ${d} من ${r}
            </div>
          </td>
        </tr>
      </table>
    </div>
  `,_=()=>`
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
            ${B.length} عملية مسجلة
          </div>
        </td>
      </tr>
    </table>
  `,l=()=>`
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 14px; table-layout: fixed;">
      <tr>
        <td style="width: 25%; padding: 0 0 0 6px;">
          <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-top: 3px solid #d97706; padding: 8px 10px; text-align: right;">
            <div style="font-size: 9.5px; font-weight: 700; color: #475569; line-height: 15px; margin-bottom: 3px;">
              الرصيد الافتتاحي العام
            </div>
            <div style="font-size: 13px; font-weight: 800; color: #0f172a; line-height: 19px;">
              ${m(i.openingBalance)} ${c(t)}
            </div>
          </div>
        </td>
        <td style="width: 25%; padding: 0 3px;">
          <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-top: 3px solid #16a34a; padding: 8px 10px; text-align: right;">
            <div style="font-size: 9.5px; font-weight: 700; color: #166534; line-height: 15px; margin-bottom: 3px;">
              إجمالي المقبوضات (الوارد)
            </div>
            <div style="font-size: 13px; font-weight: 800; color: #15803d; line-height: 19px;">
              +${m(i.totalIncome)} ${c(t)}
            </div>
          </div>
        </td>
        <td style="width: 25%; padding: 0 3px;">
          <div style="background: #fff1f2; border: 1px solid #fecdd3; border-top: 3px solid #e11d48; padding: 8px 10px; text-align: right;">
            <div style="font-size: 9.5px; font-weight: 700; color: #9f1239; line-height: 15px; margin-bottom: 3px;">
              إجمالي المنصرفات (الصادر)
            </div>
            <div style="font-size: 13px; font-weight: 800; color: #be123c; line-height: 19px;">
              -${m(i.totalExpense)} ${c(t)}
            </div>
          </div>
        </td>
        <td style="width: 25%; padding: 0 6px 0 0;">
          <div style="background: #0f172a; border: 1px solid #0f172a; border-top: 3px solid #fbbf24; padding: 8px 10px; text-align: right;">
            <div style="font-size: 9.5px; font-weight: 700; color: #cbd5e1; line-height: 15px; margin-bottom: 3px;">
              الرصيد الختامي الموحد
            </div>
            <div style="font-size: 13px; font-weight: 800; color: #fbbf24; line-height: 19px;">
              ${m(i.closingBalance)} ${c(t)}
            </div>
          </div>
        </td>
      </tr>
    </table>
  `,z=d=>!d||d.length===0?"":`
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
            ${d.map(r=>{const y=r.metadata?.symbol||r.currencyCode;return`
                <tr>
                  <td style="text-align: right; font-weight: 800; color: #0f172a;">${c(r.walletName)}</td>
                  <td style="text-align: center; font-weight: 700; color: #475569;">${c(r.currencyCode)}</td>
                  <td style="text-align: right; font-weight: 700; color: #334155;">${m(r.openingBalance)} ${c(y)}</td>
                  <td style="text-align: right; font-weight: 800; color: #15803d;">+${m(r.totalIncome)} ${c(y)}</td>
                  <td style="text-align: right; font-weight: 800; color: #be123c;">-${m(r.totalExpense)} ${c(y)}</td>
                  <td style="text-align: right; font-weight: 800; color: #0f172a; background: #fffbeb;">${m(r.closingBalance)} ${c(y)}</td>
                  <td style="text-align: center; font-weight: 700; color: #475569;">${r.transactions.length}</td>
                </tr>
              `}).join("")}
          </tbody>
        </table>
      </div>
    `,a=(d,r)=>`
    <table style="width: 100%; border-collapse: collapse; border-top: 1px solid #cbd5e1; padding-top: 6px; margin-top: 8px; table-layout: fixed;">
      <tr>
        <td style="text-align: right; vertical-align: middle; font-size: 9.5px; font-weight: 700; color: #64748b; line-height: 16px; width: 70%;">
          تطبيق ثـري للإدارة المالية الذكية • ${c(V)}
        </td>
        <td style="text-align: left; vertical-align: middle; font-size: 9.5px; font-weight: 800; color: #0f172a; line-height: 16px; width: 30%;">
          صفحة ${d} من ${r}
        </td>
      </tr>
    </table>
  `,F=d=>`
    <thead>
      <tr style="border-bottom: 2px solid #d97706;">
        <th style="width: 6%; text-align: center; background: #0f172a; color: #ffffff; padding: 9px 6px; font-size: 11px;">م</th>
        <th style="width: 14%; text-align: center; background: #0f172a; color: #ffffff; padding: 9px 6px; font-size: 11px;">التاريخ</th>
        <th style="width: 34%; text-align: right; background: #0f172a; color: #ffffff; padding: 9px 10px; font-size: 11px;">البيان وتفاصيل العملية</th>
        <th style="width: 14%; text-align: right; background: #0f172a; color: #ffffff; padding: 9px 8px; font-size: 11px;">التصنيف</th>
        <th style="width: 10%; text-align: right; background: #0f172a; color: #fca5a5; padding: 9px 8px; font-size: 11px;">منصرف (-)</th>
        <th style="width: 10%; text-align: right; background: #0f172a; color: #86efac; padding: 9px 8px; font-size: 11px;">وارد (+)</th>
        <th style="width: 12%; text-align: right; background: #0f172a; color: #fde68a; padding: 9px 8px; font-size: 11px;">الرصيد (${c(d)})</th>
      </tr>
    </thead>
  `,j=(d,r)=>{const y=d.walletEntryDirection?d.walletEntryDirection==="inflow":d.type==="income",W=!y,v=d.walletRunningBalance!==void 0?d.walletRunningBalance:d.currencyRunningBalance!==void 0?d.currencyRunningBalance:d.runningBalance;return`
      <tr>
        <td style="text-align: center; color: #475569; font-size: 10.5px; padding: 8px 6px; font-weight: 700;">
          ${r+1}
        </td>
        <td style="text-align: center; font-size: 10.5px; color: #1e293b; white-space: nowrap; padding: 8px 6px; font-weight: 700;">
          ${c(d.date)}
        </td>
        <td style="text-align: right; color: #0f172a; padding: 8px 10px;">
          <div style="font-size: 11px; line-height: 18px; font-weight: 700; color: #0f172a;">
            ${c(d.note||d.categoryName)}
          </div>
          ${d.conversionNote?`
            <div style="font-size: 9.5px; color: #b45309; line-height: 15px; margin-top: 2px; font-weight: 600;">
              ${c(d.conversionNote)}
            </div>
          `:""}
        </td>
        <td style="text-align: right; font-weight: 700; color: #334155; font-size: 10.5px; padding: 8px 8px;">
          ${c(d.categoryName)}
        </td>
        <td style="text-align: right; font-weight: 800; color: #be123c; white-space: nowrap; font-size: 11px; padding: 8px 8px;">
          ${W?`-${m(d.originalAmount)}`:"-"}
        </td>
        <td style="text-align: right; font-weight: 800; color: #15803d; white-space: nowrap; font-size: 11px; padding: 8px 8px;">
          ${y?`+${m(d.originalAmount)}`:"-"}
        </td>
        <td style="text-align: right; font-weight: 800; color: #0f172a; white-space: nowrap; font-size: 11px; background: #fffbeb; padding: 8px 8px;">
          ${v!==void 0?m(v):"-"}
        </td>
      </tr>
    `},S=[];if(n==="detailed"){const d=$&&$.length>0?$:[{walletId:"all",walletName:o.walletNameAr||"كافة المحافظ",walletColor:"#d97706",currencyCode:p,metadata:o.baseCurrency,openingBalance:i.openingBalance,totalIncome:i.totalIncome,totalExpense:i.totalExpense,netAmount:i.netSavings,closingBalance:i.closingBalance,convertedClosingToBase:i.closingBalance,transactions:B}],r=[];let y=[],v=d.length>1?d.length+2:0;const O=11,I=14;d.forEach(L=>{const P=L.transactions||[],U=L.metadata?.symbol||L.currencyCode;let A=0;if(P.length===0){const q=r.length===0?O:I;v+3>q&&y.length>0&&(r.push(y),y=[],v=0),y.push({walletId:L.walletId,walletName:L.walletName,currencyCode:L.currencyCode,sym:U,openingBal:L.openingBalance,income:L.totalIncome,expense:L.totalExpense,closingBal:L.closingBalance,totalWalletTxs:0,isContinuation:!1,chunk:[],startIndex:0}),v+=3;return}let K=!0;for(;A<P.length;){(r.length===0?O:I)-v<4&&y.length>0&&(r.push(y),y=[],v=0);const Y=r.length===0?O:I,R=Y-v,G=Math.min(Math.max(2,R-2),P.length-A),J=P.slice(A,A+G);y.push({walletId:L.walletId,walletName:L.walletName,currencyCode:L.currencyCode,sym:U,openingBal:L.openingBalance,income:L.totalIncome,expense:L.totalExpense,closingBal:L.closingBalance,totalWalletTxs:P.length,isContinuation:!K,chunk:J,startIndex:A}),v+=J.length+2.5,A+=G,K=!1,v>=Y&&(r.push(y),y=[],v=0)}}),y.length>0&&r.push(y);const N=Math.max(1,r.length);r.forEach((L,P)=>{const U=P+1,A=U===1,K=A?k(U,N):H(U,N),q=A?`
          ${_()}
          ${l()}
          ${d.length>1?z(d):""}
        `:"",X=L.map(R=>{const J=`
          <table style="width: 100%; border-collapse: collapse; background: #f1f5f9; border: 1.5px solid #94a3b8; margin: 10px 0 4px 0; table-layout: fixed;">
            <tr>
              <td style="width: 32%; padding: 7px 10px; text-align: right; vertical-align: middle; border-left: 1px solid #cbd5e1; background: #e2e8f0;">
                <div style="font-size: 9px; font-weight: 700; color: #475569; line-height: 14px;">اسم المحفظة والعملة</div>
                <div style="font-size: 11.5px; font-weight: 800; color: #0f172a; line-height: 18px;">${R.isContinuation?`محفظة: ${c(R.walletName)} (${c(R.currencyCode)}) - تابع كشف المحفظة`:`كشف حساب محفظة: ${c(R.walletName)} (${c(R.currencyCode)}) • ${R.totalWalletTxs} عملية`}</div>
              </td>
              <td style="width: 17%; padding: 7px 8px; text-align: right; vertical-align: middle; border-left: 1px solid #cbd5e1;">
                <div style="font-size: 9px; font-weight: 700; color: #64748b; line-height: 14px;">الرصيد الافتتاحي</div>
                <div style="font-size: 11px; font-weight: 800; color: #0f172a; line-height: 17px;">${m(R.openingBal)} ${c(R.sym)}</div>
              </td>
              <td style="width: 17%; padding: 7px 8px; text-align: right; vertical-align: middle; border-left: 1px solid #cbd5e1;">
                <div style="font-size: 9px; font-weight: 700; color: #166534; line-height: 14px;">إجمالي الوارد (+)</div>
                <div style="font-size: 11px; font-weight: 800; color: #15803d; line-height: 17px;">+${m(R.income)} ${c(R.sym)}</div>
              </td>
              <td style="width: 17%; padding: 7px 8px; text-align: right; vertical-align: middle; border-left: 1px solid #cbd5e1;">
                <div style="font-size: 9px; font-weight: 700; color: #9f1239; line-height: 14px;">إجمالي المنصرف (-)</div>
                <div style="font-size: 11px; font-weight: 800; color: #be123c; line-height: 17px;">-${m(R.expense)} ${c(R.sym)}</div>
              </td>
              <td style="width: 17%; padding: 7px 8px; text-align: right; vertical-align: middle; background: #fffbeb;">
                <div style="font-size: 9px; font-weight: 700; color: #92400e; line-height: 14px;">الرصيد الختامي (=)</div>
                <div style="font-size: 11.5px; font-weight: 800; color: #0f172a; line-height: 17px;">${m(R.closingBal)} ${c(R.sym)}</div>
              </td>
            </tr>
          </table>
        `,it=R.chunk.map((rt,lt)=>j(rt,R.startIndex+lt)).join("");return`
          <div style="margin-bottom: 12px;">
            ${J}
            <table class="report-table">
              ${F(R.sym)}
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
            ${a(U,N)}
          </div>
        </div>
      `;S.push(Y)})}else if(n==="category"){const d=E||[],r=d.reduce((N,L)=>N+(L.budgetAmount||0),0),y=d.reduce((N,L)=>N+(L.remainingAmount||0),0),W=r>0?i.totalExpense/r*100:0,v=14,O=[];if(d.length<=v)O.push(d);else for(let N=0;N<d.length;N+=v)O.push(d.slice(N,N+v));const I=Math.max(1,O.length);O.forEach((N,L)=>{const P=L+1,U=P===1,A=U?k(P,I):H(P,I),K=U?`
        ${_()}
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 12px; table-layout: fixed;">
          <tr>
            <td style="width: 25%; padding: 0 0 0 6px;">
              <div style="background: #f8fafc; border: 1px solid #cbd5e1; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #475569; line-height: 15px;">الميزانية المعتمدة</div>
                <div style="font-size: 13px; font-weight: 800; color: #0f172a; line-height: 19px; margin-top: 2px;">${m(r)} ${c(t)}</div>
              </div>
            </td>
            <td style="width: 25%; padding: 0 3px;">
              <div style="background: #fff1f2; border: 1px solid #fecdd3; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #9f1239; line-height: 15px;">الإنفاق الفعلي</div>
                <div style="font-size: 13px; font-weight: 800; color: #be123c; line-height: 19px; margin-top: 2px;">-${m(i.totalExpense)} ${c(t)}</div>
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
                <div style="font-size: 13px; font-weight: 800; color: #fbbf24; line-height: 19px; margin-top: 2px;">${W.toFixed(1)}%</div>
              </div>
            </td>
          </tr>
        </table>
      `:"",q=N.map(X=>`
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
            ${A}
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
            ${a(P,I)}
          </div>
        </div>
      `)})}else if(n==="debts"){const d=M?.items||[],r=14,y=[];if(d.length<=r)y.push(d);else for(let v=0;v<d.length;v+=r)y.push(d.slice(v,v+r));const W=Math.max(1,y.length);y.forEach((v,O)=>{const I=O+1,N=I===1,L=N?k(I,W):H(I,W),P=N?`
        ${_()}
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 12px; table-layout: fixed;">
          <tr>
            <td style="width: 33.33%; padding: 0 0 0 6px;">
              <div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #166534; line-height: 15px;">مستحقات لك (ديون لي)</div>
                <div style="font-size: 13px; font-weight: 800; color: #15803d; line-height: 19px; margin-top: 2px;">+${m(M?.totalReceivable)} ${c(t)}</div>
              </div>
            </td>
            <td style="width: 33.33%; padding: 0 3px;">
              <div style="background: #fff1f2; border: 1px solid #fecdd3; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #9f1239; line-height: 15px;">التزامات عليك (ديون علي)</div>
                <div style="font-size: 13px; font-weight: 800; color: #be123c; line-height: 19px; margin-top: 2px;">-${m(M?.totalPayable)} ${c(t)}</div>
              </div>
            </td>
            <td style="width: 33.33%; padding: 0 6px 0 0;">
              <div style="background: #0f172a; border: 1px solid #0f172a; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #cbd5e1; line-height: 15px;">صافي موقف الديون</div>
                <div style="font-size: 13px; font-weight: 800; color: #fbbf24; line-height: 19px; margin-top: 2px;">${m(M?.netDebtPosition)} ${c(t)}</div>
              </div>
            </td>
          </tr>
        </table>
      `:"",U=v.map(A=>`
        <tr>
          <td style="text-align: right; font-weight: 800; color: #0f172a;">${c(A.personName)}</td>
          <td style="text-align: center; font-weight: 700; color: ${A.type==="to_me"?"#15803d":"#be123c"};">${c(A.typeLabelAr)}</td>
          <td style="text-align: right; font-weight: 700;">${m(A.originalAmount)} ${c(A.currency)}</td>
          <td style="text-align: right; font-weight: 700; color: #15803d;">${m(A.paidAmount)} ${c(A.currency)}</td>
          <td style="text-align: right; font-weight: 800; color: #be123c;">${m(A.remainingAmount)} ${c(A.currency)}</td>
          <td style="text-align: center; font-size: 10px;">${c(A.dueDate||"-")}</td>
          <td style="text-align: center; font-weight: 700;">${c(A.statusLabelAr)}</td>
        </tr>
      `).join("");S.push(`
        <div class="report-page">
          <div style="width: 100%;">
            ${L}
            ${P}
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
            ${a(I,W)}
          </div>
        </div>
      `)})}else if(n==="savings_goals"){const d=T?.items||[],r=14,y=[];if(d.length<=r)y.push(d);else for(let v=0;v<d.length;v+=r)y.push(d.slice(v,v+r));const W=Math.max(1,y.length);y.forEach((v,O)=>{const I=O+1,N=I===1,L=N?k(I,W):H(I,W),P=N?`
        ${_()}
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 12px; table-layout: fixed;">
          <tr>
            <td style="width: 33.33%; padding: 0 0 0 6px;">
              <div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #166534; line-height: 15px;">إجمالي المدخر الفعلي</div>
                <div style="font-size: 13px; font-weight: 800; color: #15803d; line-height: 19px; margin-top: 2px;">${m(T?.totalSavedAmount)} ${c(t)}</div>
              </div>
            </td>
            <td style="width: 33.33%; padding: 0 3px;">
              <div style="background: #f8fafc; border: 1px solid #cbd5e1; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #475569; line-height: 15px;">إجمالي المستهدف المالي</div>
                <div style="font-size: 13px; font-weight: 800; color: #0f172a; line-height: 19px; margin-top: 2px;">${m(T?.totalTargetAmount)} ${c(t)}</div>
              </div>
            </td>
            <td style="width: 33.33%; padding: 0 6px 0 0;">
              <div style="background: #0f172a; border: 1px solid #0f172a; padding: 8px 10px; text-align: right;">
                <div style="font-size: 9.5px; font-weight: 700; color: #cbd5e1; line-height: 15px;">نسبة الإنجاز العامة</div>
                <div style="font-size: 13px; font-weight: 800; color: #fbbf24; line-height: 19px; margin-top: 2px;">${(T?.overallProgressPercent||0).toFixed(1)}%</div>
              </div>
            </td>
          </tr>
        </table>
      `:"",U=v.map(A=>`
        <tr>
          <td style="text-align: right; font-weight: 800; color: #0f172a;">${c(A.name)}</td>
          <td style="text-align: right; font-weight: 700;">${m(A.convertedTarget)} ${c(t)}</td>
          <td style="text-align: right; font-weight: 800; color: #15803d;">${m(A.convertedCurrent)} ${c(t)}</td>
          <td style="text-align: right; font-weight: 700;">${m(A.remainingAmount)} ${c(t)}</td>
          <td style="text-align: center; font-weight: 800;">${A.progressPercent.toFixed(1)}%</td>
          <td style="text-align: center; font-size: 10px;">${c(A.deadline||"-")}</td>
          <td style="text-align: center; font-weight: 700; color: ${A.isCompleted?"#15803d":"#b45309"};">${A.isCompleted?"مكتمل":"قيد الإنجاز"}</td>
        </tr>
      `).join("");S.push(`
        <div class="report-page">
          <div style="width: 100%;">
            ${L}
            ${P}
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
            ${a(I,W)}
          </div>
        </div>
      `)})}else if(n==="wealth")S.push(`
      <div class="report-page">
        <div style="width: 100%;">
          ${k(1,1)}
          ${_()}
          ${l()}
          ${z($)}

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
              ${g.map(d=>`
                <tr>
                  <td style="text-align: right; font-weight: 800;">${c(d.metadata?.nameAr||d.code)}</td>
                  <td style="text-align: center; font-weight: 700;">${c(d.code)}</td>
                  <td style="text-align: right; font-weight: 700;">${m(d.openingBalance)}</td>
                  <td style="text-align: right; font-weight: 800; color: #15803d;">+${m(d.income)}</td>
                  <td style="text-align: right; font-weight: 800; color: #be123c;">-${m(d.expense)}</td>
                  <td style="text-align: right; font-weight: 800; background: #fffbeb;">${m(d.closingBalance)}</td>
                  <td style="text-align: right; font-weight: 800; color: #b45309;">${m(d.convertedClosingToBase||d.convertedNetToBase)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
        <div class="page-footer-container">
          ${a(1,1)}
        </div>
      </div>
    `);else{const d=f.slice(0,6);S.push(`
      <div class="report-page">
        <div style="width: 100%;">
          ${k(1,1)}
          ${_()}
          ${l()}

          <!-- Wallet-by-Wallet Breakdown Table for Easy Review -->
          ${z($)}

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
                ${g.map(r=>`
                  <tr>
                    <td style="text-align: right; font-weight: 800;">${c(r.metadata?.nameAr||r.code)} (${c(r.code)})</td>
                    <td style="text-align: right; font-weight: 700;">${m(r.openingBalance)} ${c(r.metadata?.symbol||"")}</td>
                    <td style="text-align: right; font-weight: 800; color: #15803d;">+${m(r.income)} ${c(r.metadata?.symbol||"")}</td>
                    <td style="text-align: right; font-weight: 800; color: #be123c;">-${m(r.expense)} ${c(r.metadata?.symbol||"")}</td>
                    <td style="text-align: right; font-weight: 800;">${r.net>=0?"+":""}${m(r.net)} ${c(r.metadata?.symbol||"")}</td>
                    <td style="text-align: right; font-weight: 800; background: #fffbeb;">${m(r.closingBalance)} ${c(r.metadata?.symbol||"")}</td>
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
              ${d.map(r=>`
                <tr>
                  <td style="text-align: right; font-weight: 800;">${c(r.name)}</td>
                  <td style="text-align: center; font-weight: 700;">${r.transactionCount}</td>
                  <td style="text-align: right; font-weight: 800; color: #be123c;">${m(r.totalAmount)} ${c(t)}</td>
                  <td style="text-align: center; font-weight: 700;">${Math.round(r.percentageOfTotal||0)}%</td>
                </tr>
              `).join("")}
              ${d.length===0?'<tr><td colspan="4" style="text-align: center; color: #64748b; padding: 12px;">لا توجد مصروفات مسجلة</td></tr>':""}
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
</html>`}function ct(u){return new Promise(h=>{try{const n=document.createElement("iframe");n.style.position="fixed",n.style.right="0",n.style.bottom="0",n.style.width="794px",n.style.height="1122px",n.style.border="none",n.style.visibility="hidden",n.style.pointerEvents="none",document.body.appendChild(n);const x=n.contentWindow?.document;if(!x){n.parentNode&&n.parentNode.removeChild(n),h(!1);return}x.open(),x.write(u),x.close();const o=()=>{setTimeout(()=>{try{n.contentWindow?.focus(),n.contentWindow?.print()}catch{}setTimeout(()=>{n.parentNode&&n.parentNode.removeChild(n),h(!0)},1200)},350)};n.contentWindow?.document.readyState==="complete"?o():n.onload=o}catch{h(!1)}})}async function ht(u){const h=at(u),n=document.createElement("iframe");n.id="thari-pdf-iframe-"+Date.now(),n.style.position="fixed",n.style.top="0",n.style.left="-9999px",n.style.width="794px",n.style.height="1122px",n.style.border="none",n.style.backgroundColor="#ffffff",n.style.zIndex="-9999",n.style.pointerEvents="none",document.body.appendChild(n);try{const x=n.contentWindow?.document;if(!x)throw new Error("Could not initialize PDF rendering frame");if(x.open(),x.write(h),x.close(),document.fonts&&document.fonts.ready)try{await document.fonts.ready}catch{}if(x.fonts&&x.fonts.ready)try{await x.fonts.ready}catch{}await new Promise(E=>setTimeout(E,350));const o=Array.from(x.querySelectorAll(".report-page")),i=(await Q(async()=>{const{default:E}=await import("./vendor-exports-BDRW9Zr1.js").then(M=>M.a);return{default:E}},__vite__mapDeps([0,1]))).default,{jsPDF:g}=await Q(async()=>{const{jsPDF:E}=await import("./vendor-exports-BDRW9Zr1.js").then(M=>M.j);return{jsPDF:E}},__vite__mapDeps([0,1])),f=new g({orientation:"portrait",unit:"mm",format:"a4",compress:!0}),w=210,$=297,B=o.length>0?o:[x.body];for(let E=0;E<B.length;E++){const M=B[E],T=await i(M,{scale:2,useCORS:!0,logging:!1,width:794,height:1122,windowWidth:794,windowHeight:1122,backgroundColor:"#ffffff",scrollX:0,scrollY:0}),t=T.toDataURL("image/jpeg",.96);E>0&&f.addPage("a4","portrait"),f.addImage(t,"JPEG",0,0,w,$,void 0,"FAST"),T.width=0,T.height=0}return f.output("blob")}finally{n.parentNode&&n.parentNode.removeChild(n)}}function b(u){const h=String(u??"");return h.includes(",")||h.includes('"')||h.includes(`
`)||h.includes("\r")?`"${h.replace(/"/g,'""')}"`:h}function $t(u){const{metadata:h,reportType:n,account:x,scope:o,kpis:i,currencyBreakdown:g,expenseCategories:f,incomeCategories:w,walletSummaries:$,transactions:B,budgets:E=[],debts:M,goals:T}=u,t=[],p=o.baseCurrency.symbol,D=n==="summary",e={summary:"الملخص المالي التنفيذي العام",detailed:"كشف حساب العمليات والقيود التفصيلي",category:"تقرير تحليل الميزانية ومطابقة الإنفاق الفعلي",wealth:"تقرير صافي الثروة وتوزيع المحافظ والعملات",debts:"كشف الذمم والديون والالتزامات المالية",savings_goals:"تقرير الأهداف المالية ومتابعة المدخرات"}[n]||"تقرير ثري المالي";if(t.push("========================================================================================================"),t.push(`تطبيق ثـري المالي - ${e} | THARI Financial Report`),t.push("========================================================================================================"),t.push(`معرف التقرير (Report ID),${b(h.reportId)},البصمة الرقمية (Fingerprint),${b(h.fingerprint)}`),t.push(`صاحب الحساب,${b(x.name)},نوع الحساب,${b(x.accountTypeAr)},تاريخ وتوقيت الإصدار,${b(`${h.generatedAtFormattedAr} - ${h.generatedTimeFormattedAr}`)}`),t.push(`نطاق التقرير,${b(o.walletNameAr)},العملة المحددة,${b(o.currencyFilter?`${o.currencyMetadata?.nameAr} (${o.currencyMetadata?.code})`:`متعدد العملات (تقييم بـ ${o.baseCurrency.code})`)},الفترة الزمنية,${b(o.periodLabelAr)}`),t.push("--------------------------------------------------------------------------------------------------------"),t.push("المؤشرات المالية الرئيسية:"),t.push(`الرصيد الافتتاحي للفترة,${Math.round(i.openingBalance).toLocaleString()} ${p}`),t.push(`إجمالي الواردات (المقبوضات),+${Math.round(i.totalIncome).toLocaleString()} ${p},عدد عمليات الدخل,${i.incomeCount} حركة`),t.push(`إجمالي المنصرفات (المصروفات),-${Math.round(i.totalExpense).toLocaleString()} ${p},عدد عمليات الصرف,${i.expenseCount+i.transferCount} حركة`),t.push(`صافي الفائض / العجز المالي,${Math.round(i.netSavings).toLocaleString()} ${p},معدل الادخار,${i.savingsRatePercent}%`),t.push(`الرصيد الختامي للفترة,${Math.round(i.closingBalance).toLocaleString()} ${p},إجمالي عدد الحركات,${i.totalTransactions} حركة`),t.push("--------------------------------------------------------------------------------------------------------"),(n==="category"||E.length>0)&&E.length>0&&(t.push("جدول متابعة الميزانيات المحددة والإنفاق الفعلي:"),t.push(`التصنيف,الميزانية المعتمدة (${p}),الإنفاق الفعلي (${p}),المتبقي (${p}),نسبة الاستهلاك,الحالة`),E.forEach(s=>{t.push(`${b(s.categoryName)},${Math.round(s.budgetAmount).toLocaleString()},${Math.round(s.spentAmount).toLocaleString()},${Math.round(s.remainingAmount).toLocaleString()},${s.percentageUsed.toFixed(1)}%,${b(s.statusLabelAr)}`)}),t.push("--------------------------------------------------------------------------------------------------------")),(n==="debts"||M&&M.items.length>0)&&M&&(t.push("ملخص الذمم والديون:"),t.push(`إجمالي ديون لي (مستحقات),+${Math.round(M.totalReceivable).toLocaleString()} ${p},إجمالي ديون علي (التزامات),-${Math.round(M.totalPayable).toLocaleString()} ${p},صافي الموقف,${Math.round(M.netDebtPosition).toLocaleString()} ${p}`),t.push("كشف القيود والذمم:"),t.push(`الطرف / الاسم,النوع,المبلغ الأصلي,المدفوع / المسدد,المتبقي بالعملة,المعادل بـ (${p}),تاريخ الإنشاء,تاريخ الاستحقاق,الحالة,ملاحظات`),M.items.forEach(s=>{t.push(`${b(s.personName)},${b(s.typeLabelAr)},${Math.round(s.originalAmount).toLocaleString()} ${s.currency},${Math.round(s.paidAmount).toLocaleString()} ${s.currency},${Math.round(s.remainingAmount).toLocaleString()} ${s.currency},${Math.round(s.convertedRemaining).toLocaleString()} ${p},${b(s.createdAt||"-")},${b(s.dueDate||"-")},${b(s.statusLabelAr)},${b(s.note||"-")}`)}),t.push("--------------------------------------------------------------------------------------------------------")),(n==="savings_goals"||T&&T.items.length>0)&&T&&(t.push("ملخص الأهداف والمدخرات:"),t.push(`إجمالي المستهدف,+${Math.round(T.totalTargetAmount).toLocaleString()} ${p},إجمالي المجموع الفعلي,${Math.round(T.totalSavedAmount).toLocaleString()} ${p},نسبة الإنجاز العامة,${T.overallProgressPercent.toFixed(1)}%`),t.push("تفاصيل الأهداف المالية:"),t.push(`اسم الهدف,المبلغ المستهدف (${p}),المدخر الحالي (${p}),المتبقي للهدف (${p}),نسبة الإنجاز,تاريخ الهدف,الحالة`),T.items.forEach(s=>{t.push(`${b(s.name)},${Math.round(s.convertedTarget).toLocaleString()},${Math.round(s.convertedCurrent).toLocaleString()},${Math.round(s.remainingAmount).toLocaleString()},${s.progressPercent.toFixed(1)}%,${b(s.deadline||"-")},${s.isCompleted?"مكتمل":"قيد التجميع"}`)}),t.push("--------------------------------------------------------------------------------------------------------")),g.length>0&&(t.push("تحليل وتوزيع العملات (Multi-Currency Breakdown):"),t.push(`رمز العملة,اسم العملة,الرمز,عدد الحركات,الرصيد الافتتاحي,إجمالي المقبوضات,إجمالي المنصرفات,الصافي بالعملة,الرصيد الختامي,المعادل بـ (${o.baseCurrency.code})`),g.forEach(s=>{t.push(`${b(s.code)},${b(s.metadata.nameAr)},${b(s.metadata.symbol)},${s.transactionCount},${Math.round(s.openingBalance).toLocaleString()} ${s.metadata.symbol},+${Math.round(s.income).toLocaleString()} ${s.metadata.symbol},-${Math.round(s.expense).toLocaleString()} ${s.metadata.symbol},${Math.round(s.net).toLocaleString()} ${s.metadata.symbol},${Math.round(s.closingBalance).toLocaleString()} ${s.metadata.symbol},${Math.round(s.convertedClosingToBase||s.convertedNetToBase).toLocaleString()} ${p}`)}),t.push("--------------------------------------------------------------------------------------------------------")),$.length>0&&(t.push("توزيع أرصدة المحافظ المالية:"),t.push(`اسم المحفظة,العملة الأساسية,الرصيد الفعلي,الرصيد المعادل (${o.baseCurrency.code}),الحصة من إجمالي الثروة`),$.forEach(s=>{t.push(`${b(s.name)},${b(s.currencyCode)},${Math.round(s.rawBalance).toLocaleString()} ${s.currencyCode},${Math.round(s.convertedBalance).toLocaleString()} ${p},${s.percentageOfTotalWealth.toFixed(1)}%`)}),t.push("--------------------------------------------------------------------------------------------------------")),f.length>0&&(t.push("تحليل المصروفات حسب التصنيف:"),t.push(`اسم التصنيف,المبلغ المعادل (${o.baseCurrency.code}),النسبة من إجمالي المصروفات,عدد العمليات`),f.forEach(s=>{t.push(`${b(s.name)},${Math.round(s.totalAmount).toLocaleString()} ${p},${s.percentageOfTotal.toFixed(1)}%,${s.transactionCount}`)}),t.push("--------------------------------------------------------------------------------------------------------")),w.length>0&&(t.push("تحليل مصادر الدخل:"),t.push(`اسم المصدر / التصنيف,المبلغ المعادل (${o.baseCurrency.code}),النسبة من إجمالي الدخل,عدد العمليات`),w.forEach(s=>{t.push(`${b(s.name)},${Math.round(s.totalAmount).toLocaleString()} ${p},${s.percentageOfTotal.toFixed(1)}%,${s.transactionCount}`)}),t.push("--------------------------------------------------------------------------------------------------------")),n==="detailed"||n==="summary"){const s=D?B.slice(0,15):B;t.push(`جدول القيود المحاسبية والمعاملات المسجلة (${s.length} حركة معروضة):`),t.push(`رقم القيد,التاريخ,البيان / تفاصيل القيد,التصنيف,المحفظة,مدين (-),دائن (+),العملة الأصلية,المقيد/المخصوم بالمحفظة,الرصيد التراكمي للعملة,المعادل بـ (${o.baseCurrency.code}),الرصيد التراكمي الموحد`),s.forEach(C=>{const k=C.type==="income",_=C.type==="expense"||C.type==="transfer"?`-${C.originalAmount.toLocaleString()}`:"",l=k?`+${C.originalAmount.toLocaleString()}`:"",z=k?"+":"-",a=C.isCrossCurrencyWithWallet&&C.walletDeductionAmount!==void 0?`${z}${C.walletDeductionAmount.toLocaleString()} ${C.walletCurrencyCode}`:`${z}${C.originalAmount.toLocaleString()} ${C.currencyCode}`,F=C.currencyRunningBalance!==void 0?`${Math.round(C.currencyRunningBalance).toLocaleString()} ${C.currencyCode}`:"-";t.push(`${C.index},${b(C.date)},${b(C.note||C.categoryName)},${b(C.categoryName)},${b(C.walletName)},${b(_)},${b(l)},${b(C.currencyCode)},${b(a)},${b(F)},${Math.round(C.convertedAmount).toLocaleString()} ${p},${C.runningBalance!==void 0?Math.round(C.runningBalance).toLocaleString()+" "+p:"-"}`)}),t.push("--------------------------------------------------------------------------------------------------------")}return t.push("تنويه تقني,تم استخراج هذا التقرير المالي آلياً عبر تطبيق ثـري. البيانات محفوظة محلياً ومشفرة بالكامل على جهاز المستخدم."),t.push(`رمز التحقق,${b(h.fingerprint)} | QR-ENCODED`),t.push("========================================================================================================"),"\uFEFF"+t.join(`
`)}async function gt(u){const h=await Q(()=>import("./vendor-exports-BDRW9Zr1.js").then(l=>l.x),__vite__mapDeps([0,1])),n=h.utils.book_new(),{metadata:x,reportType:o,account:i,scope:g,kpis:f,currencyBreakdown:w,expenseCategories:$,incomeCategories:B,walletSummaries:E,transactions:M,budgets:T=[],debts:t,goals:p}=u,D=g.baseCurrency.symbol,e={summary:"الملخص المالي التنفيذي العام",detailed:"كشف القيود والمعاملات المحاسبي التفصيلي",category:"تقرير تحليل الميزانية ومطابقة الإنفاق الفعلي",wealth:"تقرير صافي الثروة وتوزيع المحافظ والعملات",debts:"كشف الذمم والديون والالتزامات المالية",savings_goals:"تقرير الأهداف المالية ومتابعة المدخرات"}[o]||"تقرير ثري المالي",s=g.selectedWallets&&g.selectedWallets.length>0?g.selectedWallets.map(l=>`${l.name} (${l.currencyCode})`).join("، "):g.walletNameAr||"كافة المحافظ المالية",C=g.currenciesInScope&&g.currenciesInScope.length>0?g.currenciesInScope.map(l=>`${l.code} (${l.symbol})`).join("، "):g.currencyFilter||"كافة العملات",k=[["تطبيق ثـري للإدارة المالية الذكية - "+e],[],["صاحب الحساب",`${i.name}`,"تاريخ الإصدار",`${x.generatedAtFormattedAr}`],["نطاق المحافظ المحددة",s,"العملات قيد التقرير",C],["فترة التقرير",g.periodLabelAr,"عملة التقييم الموحدة",`${g.baseCurrency.code} (${g.baseCurrency.symbol})`],[],["المؤشرات المالية الرئيسية (تقييم موحد)","القيمة","العملة / تفاصيل"],["الرصيد الافتتاحي للفترة",Math.round(f.openingBalance),D],["إجمالي الواردات (المقبوضات)",Math.round(f.totalIncome),`${D} (${f.incomeCount} حركة)`],["إجمالي المنصرفات (المصروفات)",Math.round(f.totalExpense),`${D} (${f.expenseCount} حركة)`],["صافي الفائض / العجز المالي",Math.round(f.netSavings),D],["معدل الادخار",`${f.savingsRatePercent}%`,""],["الرصيد الختامي للفترة",Math.round(f.closingBalance),D],["إجمالي عدد الحركات المسجلة",f.totalTransactions,"حركة"]];u.walletLedgers&&u.walletLedgers.length>0&&(k.push([]),k.push(["تفصيل أرصدة وحركة المحافظ المالية (مراجعة كل محفظة على حدة)","العملة","الرصيد الافتتاحي","إجمالي الوارد (+)","إجمالي المنصرف (-)","صافي الحركة","الرصيد الختامي (=)","عدد العمليات"]),u.walletLedgers.forEach(l=>{k.push([l.walletName,l.currencyCode,Math.round(l.openingBalance),Math.round(l.totalIncome),Math.round(l.totalExpense),Math.round(l.netAmount),Math.round(l.closingBalance),`${l.transactions.length} حركة`])})),w&&w.length>0&&(k.push([]),k.push(["مصفوفة العملات والأرصدة","الافتتاحي","الوارد (+)","المنصرف (-)","الصافي بالعملة","الختامي بالعملة","المعادل بالأساسية ("+g.baseCurrency.code+")","عدد العمليات"]),w.forEach(l=>{k.push([l.metadata?.nameAr||l.code,Math.round(l.openingBalance),Math.round(l.income),Math.round(l.expense),Math.round(l.net),Math.round(l.closingBalance),Math.round(l.convertedClosingToBase||l.convertedNetToBase),`${l.transactionCount} حركة`])}));const H=h.utils.aoa_to_sheet(k);if(H["!cols"]=[{wch:32},{wch:18},{wch:20},{wch:20},{wch:20},{wch:20},{wch:22},{wch:16}],H["!views"]=[{RTL:!0}],h.utils.book_append_sheet(n,H,"الملخص التنفيذي"),u.walletLedgers&&u.walletLedgers.length>0&&u.walletLedgers.forEach((l,z)=>{const a=l.metadata?.symbol||l.currencyCode,F=[[`كشف حساب المحفظة: ${l.walletName} (${l.currencyCode})`],[],["الرصيد الافتتاحي",Math.round(l.openingBalance),a,"إجمالي الوارد (+)",Math.round(l.totalIncome),a],["إجمالي المنصرف (-)",Math.round(l.totalExpense),a,"الرصيد الختامي (=)",Math.round(l.closingBalance),a],["صافي حركة المحفظة",Math.round(l.netAmount),a,"عدد العمليات",l.transactions.length,"عملية"],[],["م","التاريخ","البيان وتفاصيل العملية","التصنيف","منصرف / مدين (-)","وارد / دائن (+)",`رصيد المحفظة (${a})`,"ملاحظات إضافية"]];l.transactions.forEach((r,y)=>{const W=r.walletEntryDirection?r.walletEntryDirection==="inflow":r.type==="income",v=!W,O=r.walletRunningBalance!==void 0?Math.round(r.walletRunningBalance):"";F.push([y+1,r.date,r.note||r.categoryName,r.categoryName,v?Math.round(r.originalAmount):"",W?Math.round(r.originalAmount):"",O,r.conversionNote||""])});const j=h.utils.aoa_to_sheet(F);j["!cols"]=[{wch:8},{wch:14},{wch:38},{wch:18},{wch:18},{wch:18},{wch:20},{wch:26}],j["!views"]=[{RTL:!0}];const S=l.walletName.replace(/[\\/?*:[\]]/g,"").slice(0,20).trim(),d=`محفظة ${z+1} - ${S}`.slice(0,31);h.utils.book_append_sheet(n,j,d)}),M&&M.length>0){const l=[["رقم القيد","التاريخ","الوقت","البيان وتفاصيل القيد","التصنيف","المحفظة","مدين (-)","دائن (+)","العملة الأصلية","المقيد بالمحفظة","الرصيد التراكمي للعملة","المعادل بالأساسية ("+g.baseCurrency.code+")","الرصيد التراكمي الموحد","توثيق الصرف"]];M.forEach(a=>{const F=a.type==="income",S=a.type==="expense"||a.type==="transfer"?a.originalAmount:"",d=F?a.originalAmount:"",r=F?"+":"-",y=a.isCrossCurrencyWithWallet&&a.walletDeductionAmount!==void 0?`${r}${a.walletDeductionAmount.toLocaleString()} ${a.walletCurrencyCode}`:`${r}${a.originalAmount.toLocaleString()} ${a.currencyCode}`;l.push([a.index,a.date,a.time||"",a.note||a.categoryName,a.categoryName,a.walletName,S,d,a.currencyCode,y,a.currencyRunningBalance!==void 0?Math.round(a.currencyRunningBalance):"",Math.round(a.convertedAmount),a.runningBalance!==void 0?Math.round(a.runningBalance):"",a.conversionNote||""])});const z=h.utils.aoa_to_sheet(l);z["!cols"]=[{wch:10},{wch:14},{wch:10},{wch:38},{wch:18},{wch:18},{wch:16},{wch:16},{wch:14},{wch:22},{wch:20},{wch:22},{wch:20},{wch:25}],z["!views"]=[{RTL:!0}],h.utils.book_append_sheet(n,z,"كشف الحساب العام"),u.currencyLedgers&&u.currencyLedgers.length>1&&u.currencyLedgers.forEach(a=>{const F=[[`كشف حساب المعاملات المحاسبية - عملة ${a.metadata?.nameAr||a.currencyCode} (${a.currencyCode})`],[],["الرصيد الافتتاحي",Math.round(a.openingBalance),a.metadata?.symbol||a.currencyCode,"إجمالي الإيداعات (+)",Math.round(a.totalIncome),a.metadata?.symbol||a.currencyCode],["إجمالي المسحوبات (-)",Math.round(a.totalExpense),a.metadata?.symbol||a.currencyCode,"الرصيد الختامي (=)",Math.round(a.closingBalance),a.metadata?.symbol||a.currencyCode],["صافي حركة الفترة",Math.round(a.netAmount),a.metadata?.symbol||a.currencyCode,"إجمالي عدد العمليات",a.transactions.length,"حركة"],[],["#","التاريخ","الوقت","البيان وتفاصيل القيد","التصنيف","المحفظة","مدين (-)","دائن (+)","الرصيد التراكمي للعملة","توثيق الصرف"]];a.transactions.forEach((S,d)=>{const r=S.type==="income",y=S.type==="expense"||S.type==="transfer";F.push([d+1,S.date,S.time||"",S.note||S.categoryName,S.categoryName,S.walletName,y?S.originalAmount:"",r?S.originalAmount:"",S.currencyRunningBalance!==void 0?Math.round(S.currencyRunningBalance):"",S.conversionNote||""])});const j=h.utils.aoa_to_sheet(F);j["!cols"]=[{wch:8},{wch:14},{wch:10},{wch:38},{wch:18},{wch:18},{wch:16},{wch:16},{wch:22},{wch:25}],j["!views"]=[{RTL:!0}],h.utils.book_append_sheet(n,j,`كشف (${a.currencyCode})`)})}const _=[];if($&&$.length>0&&(_.push(["تحليل مصروفات التصنيفات","المبلغ المعادل ("+g.baseCurrency.code+")","النسبة من الإجمالي","عدد العمليات"]),$.forEach(l=>{_.push([l.name,Math.round(l.totalAmount),`${l.percentageOfTotal.toFixed(1)}%`,l.transactionCount])}),_.push([])),B&&B.length>0&&(_.push(["تحليل مصادر الدخل","المبلغ المعادل ("+g.baseCurrency.code+")","النسبة من الإجمالي","عدد العمليات"]),B.forEach(l=>{_.push([l.name,Math.round(l.totalAmount),`${l.percentageOfTotal.toFixed(1)}%`,l.transactionCount])}),_.push([])),T&&T.length>0&&(_.push(["جدول متابعة الميزانيات المعتمدة","الميزانية المحددة","المنصرف الفعلي","المتبقي","نسبة الاستهلاك","الحالة"]),T.forEach(l=>{_.push([l.categoryName,Math.round(l.budgetAmount),Math.round(l.spentAmount),Math.round(l.remainingAmount),`${l.percentageUsed.toFixed(1)}%`,l.statusLabelAr])})),_.length>0){const l=h.utils.aoa_to_sheet(_);l["!cols"]=[{wch:28},{wch:22},{wch:18},{wch:16},{wch:18},{wch:16}],l["!views"]=[{RTL:!0}],h.utils.book_append_sheet(n,l,"التصنيفات والميزانيات")}if(t&&t.items&&t.items.length>0){const l=[["ملخص الذمم والديون"],["إجمالي مستحقات لي",Math.round(t.totalReceivable),D],["إجمالي التزامات علي",Math.round(t.totalPayable),D],["صافي الموقف المالي للديون",Math.round(t.netDebtPosition),D],[],["الطرف / الاسم","النوع","المبلغ الأصلي","العملة","المسدد","المتبقي","المعادل بـ "+g.baseCurrency.code,"تاريخ الإنشاء","تاريخ الاستحقاق","الحالة","ملاحظات"]];t.items.forEach(a=>{l.push([a.personName,a.typeLabelAr,a.originalAmount,a.currency,a.paidAmount,a.remainingAmount,Math.round(a.convertedRemaining),a.createdAt||"",a.dueDate||"",a.statusLabelAr,a.note||""])});const z=h.utils.aoa_to_sheet(l);z["!cols"]=[{wch:22},{wch:16},{wch:16},{wch:10},{wch:16},{wch:16},{wch:20},{wch:14},{wch:14},{wch:14},{wch:30}],z["!views"]=[{RTL:!0}],h.utils.book_append_sheet(n,z,"كشف الديون والذمم")}if(p?.items&&p.items.length>0){const l=[["اسم الهدف المالي","المبلغ المستهدف","المبلغ المحقق","المتبقي","نسبة الإنجاز","الحالة"]];p.items.forEach(a=>{const F=a.targetAmount||0,j=a.currentAmount||0,S=a.progressPercent??(F>0?j/F*100:0);l.push([a.name,F,j,Math.max(0,F-j),`${S.toFixed(1)}%`,a.isCompleted||S>=100?"مكتمل":"قيد الإنجاز"])});const z=h.utils.aoa_to_sheet(l);z["!cols"]=[{wch:26},{wch:18},{wch:18},{wch:18},{wch:16},{wch:16}],z["!views"]=[{RTL:!0}],h.utils.book_append_sheet(n,z,"الأهداف المالية")}return n}function wt(u){const{metadata:h,reportType:n,account:x,scope:o,kpis:i,currencyBreakdown:g,expenseCategories:f,incomeCategories:w,walletSummaries:$,transactions:B,budgets:E=[],debts:M,goals:T}=u,t=o.baseCurrency.symbol,p=n==="summary",V={summary:"الملخص المالي التنفيذي العام",detailed:"كشف القيود والمعاملات المحاسبي التفصيلي",category:"تقرير تحليل الميزانية ومطابقة الإنفاق الفعلي",wealth:"تقرير صافي الثروة وتوزيع المحافظ والعملات",debts:"كشف الذمم والديون والالتزامات المالية",savings_goals:"تقرير الأهداف المالية ومتابعة المدخرات"}[n]||"تقرير ثري المالي";return`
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
      <td class="val">${o.selectedWallets&&o.selectedWallets.length>0?o.selectedWallets.map(e=>`${e.name} (${e.currencyCode})`).join("، "):o.walletNameAr||"كافة المحافظ"}</td>
      <td>العملات قيد التقرير:</td>
      <td class="val">${o.currenciesInScope&&o.currenciesInScope.length>0?o.currenciesInScope.map(e=>`${e.code} (${e.symbol})`).join("، "):o.currencyFilter||"كافة العملات"}</td>
    </tr>
    <tr>
      <td>عملة التقييم الموحدة:</td>
      <td class="val">${o.baseCurrency.code} (${o.baseCurrency.symbol})</td>
      <td>فترة التقرير:</td>
      <td class="val">${o.periodLabelAr}</td>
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
      <td>${Math.round(i.openingBalance).toLocaleString()} ${t}</td>
      <td>بداية الفترة الزمنية المحددة</td>
      <td>-</td>
    </tr>
    <tr>
      <td><b>إجمالي الواردات (المقبوضات)</b></td>
      <td style="color: #047857; font-weight: bold;">+${Math.round(i.totalIncome).toLocaleString()} ${t}</td>
      <td>إجمالي المقبوضات المحققة</td>
      <td>${i.incomeCount} حركة</td>
    </tr>
    <tr>
      <td><b>إجمالي المنصرفات (المصروفات)</b></td>
      <td style="color: #be123c; font-weight: bold;">-${Math.round(i.totalExpense).toLocaleString()} ${t}</td>
      <td>إجمالي المصروفات والتحويلات</td>
      <td>${i.expenseCount+i.transferCount} حركة</td>
    </tr>
    <tr>
      <td><b>صافي الفائض / العجز المالي</b></td>
      <td style="font-weight: bold; color: ${i.netSavings>=0?"#047857":"#be123c"};">${Math.round(i.netSavings).toLocaleString()} ${t}</td>
      <td>معدل الادخار: ${i.savingsRatePercent}%</td>
      <td>-</td>
    </tr>
    <tr>
      <td><b>الرصيد الختامي للفترة</b></td>
      <td style="font-weight: bold;">${Math.round(i.closingBalance).toLocaleString()} ${t}</td>
      <td>إجمالي الحركات في التقرير</td>
      <td>${i.totalTransactions} حركة</td>
    </tr>
  </table>

  ${E.length>0?`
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
    ${E.map(e=>`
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

  ${M&&M.items.length>0?`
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
    ${M.items.map(e=>`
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

  ${T&&T.items.length>0?`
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
    ${T.items.map(e=>`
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
      <th>المعادل بـ (${o.baseCurrency.code})</th>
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
      <td>1 ${e.code} = ${e.exchangeRateToBase.toFixed(4)} ${o.baseCurrency.code}</td>
    </tr>
    `).join("")}
  </table>
  `:""}

  ${$.length>0?`
  <h2>توزيع أرصدة المحافظ المالية</h2>
  <table>
    <tr>
      <th>اسم المحفظة</th>
      <th>العملة الأساسية</th>
      <th>الرصيد الفعلي</th>
      <th>الرصيد المعادل بـ (${o.baseCurrency.code})</th>
      <th>الحصة من إجمالي الثروة</th>
    </tr>
    ${$.map(e=>`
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
      <th>المبلغ المعادل بـ (${o.baseCurrency.code})</th>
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

  ${w.length>0?`
  <h2>تحليل مصادر الدخل</h2>
  <table>
    <tr>
      <th>اسم المصدر / التصنيف</th>
      <th>المبلغ المعادل بـ (${o.baseCurrency.code})</th>
      <th>النسبة من إجمالي الدخل</th>
      <th>عدد العمليات</th>
    </tr>
    ${w.map(e=>`
    <tr>
      <td><b>${e.name}</b></td>
      <td>${Math.round(e.totalAmount).toLocaleString()} ${t}</td>
      <td>${e.percentageOfTotal.toFixed(1)}%</td>
      <td>${e.transactionCount}</td>
    </tr>
    `).join("")}
  </table>
  `:""}

  ${(n==="detailed"||n==="summary")&&B.length>0?`
  <h2>كشف حساب القيود والمعاملات المسجلة (${(p?B.slice(0,15):B).length} حركة)</h2>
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
      <th>المعادل بـ (${o.baseCurrency.code})</th>
      <th>الرصيد التراكمي</th>
    </tr>
    ${(p?B.slice(0,15):B).map(e=>{const s=e.type==="income",C=e.type==="expense"||e.type==="transfer",k=s?"+":"-",H=e.isCrossCurrencyWithWallet&&e.walletDeductionAmount!==void 0?`${k}${e.walletDeductionAmount.toLocaleString()} ${e.walletCurrencyCode}`:`${k}${e.originalAmount.toLocaleString()} ${e.currencyCode}`;return`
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
  `}let tt=!1;async function vt(u,h="pdf"){if(!tt){tt=!0;try{const n=st(new Date),x=u.reportType||"summary";if(h==="excel"){const w=await gt(u),$=`THARI_${x.toUpperCase()}_${n}.xlsx`;await ut(w,$,"تقرير ثري المالي (Excel XLSX)");return}if(h==="print"&&!Z.isNativePlatform()){const w=at(u);if(await ct(w))return}const o=await ht(u),i=`THARI_Report_${x.toUpperCase()}_${n}.pdf`;await pt(o,i,h==="share"?"مشاركة التقرير المالي (PDF)":"تنزيل وحفظ التقرير المالي (PDF)",h==="pdf"||h==="print")}catch(n){const x=n?.name,o=n?.message||"";if(x==="AbortError"||o.includes("cancel")||o.includes("abort"))return}finally{tt=!1}}}async function pt(u,h,n,x=!1){const o="application/pdf";if(Z.isNativePlatform())try{const i=await new Promise((f,w)=>{const $=new FileReader;$.onloadend=()=>{const B=$.result,E=B.includes(",")?B.split(",")[1]:B;f(E)},$.onerror=w,$.readAsDataURL(u)}),g=await et.writeFile({path:h,data:i,directory:nt.Documents});await ot.share({title:n,url:g.uri,dialogTitle:n});return}catch(i){const g=i.name,f=i.message||"";if(g==="AbortError"||f.includes("cancel")||f.includes("abort"))return}if(!x&&navigator.share&&navigator.canShare)try{const i=new File([u],h,{type:o});if(navigator.canShare({files:[i]})){await navigator.share({title:n,text:n,files:[i]});return}}catch(i){if(i.name==="AbortError"||i.message?.includes("cancel"))return}try{const i=URL.createObjectURL(u),g=document.createElement("a");g.href=i,g.download=h,g.style.display="none",document.body.appendChild(g),g.click(),setTimeout(()=>{document.body.removeChild(g),URL.revokeObjectURL(i)},1e3)}catch{}}async function ut(u,h,n="تصدير كشف حساب Excel (XLSX)"){const x=await Q(()=>import("./vendor-exports-BDRW9Zr1.js").then(f=>f.x),__vite__mapDeps([0,1])),o="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";if(Z.isNativePlatform())try{const f=x.write(u,{bookType:"xlsx",type:"base64"}),w=await et.writeFile({path:h,data:f,directory:nt.Documents});await ot.share({title:n,url:w.uri,dialogTitle:n});return}catch(f){const w=f.name,$=f.message||"";if(w==="AbortError"||$.includes("cancel")||$.includes("abort"))return}const i=x.write(u,{bookType:"xlsx",type:"array"}),g=new Blob([i],{type:o});if(navigator.share&&navigator.canShare)try{const f=new File([g],h,{type:o});if(navigator.canShare({files:[f]})){await navigator.share({title:n,text:n,files:[f]});return}}catch(f){if(f.name==="AbortError"||f.message?.includes("cancel"))return}try{const f=URL.createObjectURL(g),w=document.createElement("a");w.href=f,w.download=h,w.style.display="none",document.body.appendChild(w),w.click(),setTimeout(()=>{document.body.removeChild(w),URL.revokeObjectURL(f)},1e3)}catch{}}async function At(u,h,n="application/json",x="تصدير ومشاركة ملف ثري"){if(Z.isNativePlatform())try{const o=await et.writeFile({path:h,data:u,directory:nt.Documents,encoding:dt.UTF8});await ot.share({title:x,url:o.uri,dialogTitle:x});return}catch(o){const i=o.name,g=o.message||"";if(i==="AbortError"||g.includes("cancel")||g.includes("abort"))return}if(navigator.share&&navigator.canShare)try{const o=new Blob([u],{type:n}),i=new File([o],h,{type:n});if(navigator.canShare({files:[i]})){await navigator.share({title:x,text:x,files:[i]});return}}catch(o){if(o.name==="AbortError"||o.message?.includes("cancel"))return}try{const o=new Blob([u],{type:n}),i=URL.createObjectURL(o),g=document.createElement("a");g.href=i,g.download=h,g.style.display="none",document.body.appendChild(g),g.click(),setTimeout(()=>{document.body.removeChild(g),URL.revokeObjectURL(i)},1e3)}catch{}}function Ct(u){const{metadata:h,reportType:n,account:x,scope:o,kpis:i,walletLedgers:g=[],currencyBreakdown:f=[],expenseCategories:w=[]}=u,$=o.baseCurrency?.symbol||"SAR",B=o.baseCurrency?.code||"SAR",M={summary:"الملخص المالي التنفيذي",detailed:"كشف القيود والمعاملات التفصيلي",category:"تقرير تحليل الميزانية والإنفاق",wealth:"تقرير صافي الثروة وتوزيع المحافظ",debts:"كشف الذمم والديون والالتزامات",savings_goals:"تقرير الأهداف المالية والمدخرات"}[n]||"التقرير المالي",T=i.netSavings>=0?"+":"",t=[`📊 *تطبيق ثـري المالي | ${M}*`,"━━━━━━━━━━━━━━━━━━━━",`👤 *الحساب:* ${x.name}`,`💼 *النطاق:* ${o.walletNameAr}`,`📅 *الفترة:* ${o.periodLabelAr}`,`🔢 *إجمالي العمليات:* ${i.totalTransactions} حركة`,"━━━━━━━━━━━━━━━━━━━━",`📈 *المؤشرات المالية الرئيسية (${B}):*`,`• الواردات (المقبوضات): +${Math.round(i.totalIncome).toLocaleString()} ${$} (${i.incomeCount} قيد)`,`• المنصرفات (المصروفات): -${Math.round(i.totalExpense).toLocaleString()} ${$} (${i.expenseCount+i.transferCount} قيد)`,`• صافي الفائض / العجز: ${T}${Math.round(i.netSavings).toLocaleString()} ${$} (${i.savingsRatePercent}% ادخار)`,`• الرصيد الختامي: ${Math.round(i.closingBalance).toLocaleString()} ${$}`];return g.length>0&&(t.push("━━━━━━━━━━━━━━━━━━━━"),t.push("🏦 *تفصيل أرصدة وحركة المحافظ:*"),g.forEach(p=>{const D=p.metadata?.symbol||p.currencyCode;t.push(`• *${p.walletName}* (${p.currencyCode}): افتتاحي ${Math.round(p.openingBalance).toLocaleString()} | وارد +${Math.round(p.totalIncome).toLocaleString()} | منصرف -${Math.round(p.totalExpense).toLocaleString()} | *الختامي: ${Math.round(p.closingBalance).toLocaleString()} ${D}*`)})),f.length>1&&(t.push("━━━━━━━━━━━━━━━━━━━━"),t.push("💱 *تفصيل العملات المتعددة:*"),f.forEach(p=>{t.push(`• ${p.code} (${p.metadata.nameAr}): صافي ${p.net>=0?"+":""}${Math.round(p.net).toLocaleString()} ${p.metadata.symbol} | ختامي: ${Math.round(p.closingBalance).toLocaleString()} ${p.metadata.symbol}`)})),w.length>0&&(t.push("━━━━━━━━━━━━━━━━━━━━"),t.push("🏷️ *أبرز بنود الإنفاق:*"),w.slice(0,4).forEach(p=>{t.push(`• ${p.name}: ${Math.round(p.totalAmount).toLocaleString()} ${$} (${Math.round(p.percentageOfTotal)}%)`)})),t.push("━━━━━━━━━━━━━━━━━━━━"),t.push(`📅 تاريخ الإصدار: ${h.generatedAtFormattedAr}`),t.push("📱 مستخرج عبر تطبيق ثـري للإدارة المالية الذكية"),t.join(`
`)}export{$t as buildExcelReportCSV,wt as buildExcelReportHTML,gt as buildModernExcelWorkbook,at as buildPrintableReportHTML,Ct as buildReportTextSummary,At as exportAndShareNativeFile,pt as exportAndSharePdfFile,ut as exportAndShareXlsxFile,ht as generatePdfBlobFromModel,ct as printHtmlViaIframe,vt as printOrShareFinancialReport};
