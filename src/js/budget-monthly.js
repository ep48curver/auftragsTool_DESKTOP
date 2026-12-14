/* Independent, read-only monthly budget. The original budget table is not modified. */
(function () {
  'use strict';
  const today = new Date();
  const firstMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const forecastMonths = 18; // current month + 17 subsequent months
  let selected = new Date(firstMonth);
  // Standardansicht: vom 01.01.2001 bis zum heutigen Kalendertag im Folgejahr.
  // Das Datum wird bei jedem Programmstart neu aus dem lokalen Systemdatum bestimmt.
  const nextYearToday = new Date(today.getFullYear()+1, today.getMonth(), today.getDate());
  let rangeMode = "custom", rangeStart = "2001-01-01", rangeEnd = isoSafe(nextYearToday);
  function isoSafe(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");}
  let rows = [], categories = [], available = false;
  let selectedAccounts = null; // null means all accounts, including newly discovered ones
  let balancesExpanded = false;
  // Sorted cumulative balances make each historical balance lookup O(log n).
  let balanceIndex = new Map();
  let loadedThrough = null;
  let dataFilter = null;
  let loaded = false;
  let bookingSearch = ""; // Only filters displayed/exported bookings, never balances or forecasts.
  let exportRows = [];
  const euro = n => new Intl.NumberFormat('de-AT', {style:'currency',currency:'EUR'}).format(n || 0);
  const monthTitle = d => d.toLocaleDateString('de-AT', {month:'long',year:'numeric'});
  const iso = d => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const key = d => iso(d).slice(0,7);
  const plusMonths = (d,n) => new Date(d.getFullYear(),d.getMonth()+n,1);
  const escapeHtml = value => String(value == null ? '' : value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // Format the appointment heading and each comma-separated relationship independently.
  // Escape every value before insertion; the database content is never modified.
  const formatRelationships = value => String(value == null ? '' : value)
    .split(/[,;\r\n]+/).map(part => part.trim()).filter(Boolean)
    .map(part => `<div class="bm-relation-line">${escapeHtml(part)}</div>`).join('');
  const val = n => Number(n) || 0;
  const cell = (s,cls='') => '<td class="'+cls+'">'+s+'</td>';
  const isSelected = id => selectedAccounts === null || selectedAccounts.has(String(id));
  const totalUntil = (date, category) => {
    const findBalance = id => {
      const index = balanceIndex.get(id);
      if (!index) return 0;
      let lo=0, hi=index.dates.length;
      while(lo<hi){const mid=(lo+hi)>>>1;if(index.dates[mid]<=date)lo=mid+1;else hi=mid;}
      return lo ? index.totals[lo-1] : 0;
    };
    if (category !== undefined && category !== null) return findBalance(String(category));
    let sum=0;
    for(const c of categories) if(isSelected(c.id)) sum+=findBalance(c.id);
    return sum;
  };
  const rebuildBalanceIndex = () => {
    balanceIndex = new Map();
    for (const r of rows) {
      let index=balanceIndex.get(r.category);
      if(!index){index={dates:[],totals:[]};balanceIndex.set(r.category,index);}
      index.dates.push(r.date);
      index.totals.push(r.amount+(index.totals.length?index.totals[index.totals.length-1]:0));
    }
  };
  const accountType = name => { const match = String(name).match(/^(Ka|Bk|Ub)/i); return match ? match[1].toLowerCase() : 'andere'; };
  const typeLabel = {ka:'Ka-Konten',bk:'Bk-Konten',ub:'Ub-Konten',andere:'Weitere Kontoarten'};
  const monthEnd = d => iso(new Date(d.getFullYear(),d.getMonth()+1,0));
  const dateFrom = d => iso(new Date(d.getFullYear(),d.getMonth(),1));
  const getRows = () => {
    // Query the same read-only view used by the existing Budget table.
    // Filtering is limited to currently checked Belegkreise, if selected.
    let filter = '';
    if (typeof getBudgetFilter === 'function') filter = getBudgetFilter() || '';
    const end = rangeMode === "month" ? monthEnd(plusMonths(firstMonth,forecastMonths-1)) : (rangeEnd > monthEnd(plusMonths(firstMonth,forecastMonths-1)) ? rangeEnd : monthEnd(plusMonths(firstMonth,forecastMonths-1)));
    const sql = `SELECT v.UID, v.KASSA_ART_UID, v.KASSA_ART, v.KASSA_REIHENFOLGE, v.FK_TERMIN_UID, v.TERMIN_AB, v.VORRAUS_TRANSAKTIONSDATUM, v.BETRAG, v.GRUND_TRANSAKTION, b.BEZIEHUNG_BEZEICHNUNG AS terminBezeichnung, b.TEXT_BEZIEHUNGEN AS textBeziehungen FROM v_termine_kassen v LEFT JOIN v_termine_budget b ON b.UID = v.FK_TERMIN_UID WHERE v.VORRAUS_TRANSAKTIONSDATUM <= '${end}' ${filter} ORDER BY v.VORRAUS_TRANSAKTIONSDATUM, v.FK_TERMIN_UID, v.KASSA_REIHENFOLGE, v.UID`;
    sqliteSYNC.connect(dbPath);
    try { return sqliteSYNC.run(sql); }
    finally { sqliteSYNC.close(); }
  };
  function refresh(force = true) {
    try {
      const currentFilter = typeof getBudgetFilter === 'function' ? (getBudgetFilter() || '') : '';
      const endNeeded = rangeMode === "month" ? monthEnd(plusMonths(firstMonth,forecastMonths-1)) : (rangeEnd > monthEnd(plusMonths(firstMonth,forecastMonths-1)) ? rangeEnd : monthEnd(plusMonths(firstMonth,forecastMonths-1)));
      if(!force && loaded && loadedThrough === endNeeded && dataFilter === currentFilter){render();return;}
      const raw = getRows();
      rows = raw.filter(r=>r.VORRAUS_TRANSAKTIONSDATUM).map(r=>({
        date:String(r.VORRAUS_TRANSAKTIONSDATUM).slice(0,10), category:String(r.KASSA_ART_UID),
        name:String(r.KASSA_ART||''), order:val(r.KASSA_REIHENFOLGE), amount:val(r.BETRAG),
        description:r.GRUND_TRANSAKTION, termin:r.terminBezeichnung, relation:r.textBeziehungen,
        appointment:r.TERMIN_AB, appointmentId:r.FK_TERMIN_UID, uid:r.UID
      }));
      const map = new Map();
      rows.forEach(r=>{if(!map.has(r.category))map.set(r.category,{id:r.category,name:r.name,order:r.order});});
      categories = [...map.values()].sort((a,b)=>a.order-b.order || a.name.localeCompare(b.name));
      rebuildBalanceIndex();
      loaded = true;
      loadedThrough = endNeeded;
      dataFilter = currentFilter;
      available = true;
      render();
    } catch (err) {
      available = false;
      $('#budgetMonthlyContent').html('<p class="bm-error">Die Monatsansicht konnte nicht geladen werden: '+escapeHtml(err.message)+'</p><button type="button" id="bmReload">Erneut laden</button>');
      console.error('Budget monatlich:',err);
    }
  }
  function render() {
    if(!available) return;
    const start=rangeMode === "month" ? dateFrom(selected) : rangeStart, end=rangeMode === "month" ? monthEnd(selected) : rangeEnd, previous=iso(new Date(new Date(start+"T12:00:00").getTime()-86400000));
    const selectedRows=rows.filter(r=>r.date>=start && r.date<=end && isSelected(r.category));
    const visibleCategories=categories.filter(c=>isSelected(c.id));
    const opening=totalUntil(previous), closing=totalUntil(end), movement=closing-opening;
    const last=plusMonths(firstMonth,forecastMonths-1);
    const options=Array.from({length:forecastMonths},(_,i)=>plusMonths(firstMonth,i));
    const nav=`<div class="bm-nav"><button type="button" id="bmPrev" aria-label="Vorheriger Monat">&#9664;</button><select id="bmMonth" aria-label="Monat wählen">${options.map(d=>`<option value="${key(d)}" ${key(d)===key(selected)?'selected':''}>${escapeHtml(monthTitle(d))}</option>`).join('')}${!options.some(d=>key(d)===key(selected))?`<option selected value="${key(selected)}">${escapeHtml(monthTitle(selected))}</option>`:''}</select><button type="button" id="bmNext" ${key(selected)>=key(last)?'disabled':''} aria-label="Nächster Monat">&#9654;</button><button type="button" id="bmCurrent">Aktueller Monat</button><button type="button" id="bmReload">Aktualisieren</button></div>`;
    const rangeTabs=`<div class="bm-range-toolbar" role="group" aria-label="Budgetzeitraum"><span class="bm-range-caption">Ansicht:</span>${[['month','Monat'],['quarter','Quartal'],['year','Jahr'],['custom','Zeitraum']].map(([mode,label])=>`<button type="button" class="bm-range-mode ${rangeMode===mode?'bm-range-active':''}" data-range-mode="${mode}" aria-pressed="${rangeMode===mode}">${label}</button>`).join('')}${rangeMode!=='month'?`<label>Von <input type="date" id="bmRangeStart" value="${rangeStart}"></label><label>Bis <input type="date" id="bmRangeEnd" value="${rangeEnd}"></label><button type="button" id="bmApplyRange">Anzeigen</button><span class="bm-range-summary">${escapeHtml(start)} – ${escapeHtml(end)}</span>`:''}</div>`;
    const accountFilter=`<section class="bm-account-filter"><div class="bm-filter-heading"><strong>Kontenfilter (Mehrfachauswahl)</strong><button type="button" id="bmSelectAll">Alle</button><button type="button" id="bmSelectNone">Keine</button><small>${visibleCategories.length} von ${categories.length} Konten ausgewählt</small></div><div class="bm-account-options">${categories.map(c=>`<label><input type="checkbox" class="bm-account-check" data-id="${escapeHtml(c.id)}" ${isSelected(c.id)?'checked':''}> ${escapeHtml(c.name)}</label>`).join('')}</div></section>`;
    const metrics=`<div class="bm-metrics"><div><small>Anfangssaldo</small><strong>${euro(opening)}</strong></div><div><small>${rangeMode==='month'?'Monatsbewegung':'Zeitraumbewegung'}</small><strong class="${movement<0?'bm-negative':'bm-positive'}">${euro(movement)}</strong></div><div><small>${rangeMode==='month'?'Gesamtsaldo Monatsende':'Gesamtsaldo Zeitraumende'}</small><strong class="${closing<0?'bm-negative':'bm-positive'}">${euro(closing)}</strong></div></div>`;
    const typeGroups = new Map();
    visibleCategories.forEach(c=>{const t=accountType(c.name);if(!typeGroups.has(t))typeGroups.set(t,[]);typeGroups.get(t).push(c);});
    const balances=`<div class="bm-balances">${visibleCategories.map(c=>{let n=totalUntil(end,c.id);return `<div><small>${escapeHtml(c.name)}</small><strong class="${n<0?'bm-negative':'bm-positive'}">${euro(n)}</strong></div>`;}).join('')}</div>`;
    const breakdown=`<section class="bm-balance-breakdown"><button type="button" id="bmToggleBalances" aria-expanded="${balancesExpanded}">${balancesExpanded?'▼':'▶'} Salden nach Kontoarten aufklappen</button><div class="bm-breakdown-details" ${balancesExpanded?'':'hidden'}>${[...typeGroups].map(([t,cs])=>`<div class="bm-type-group"><h4>${typeLabel[t]} – ${euro(cs.reduce((sum,c)=>sum+totalUntil(end,c.id),0))}</h4><div class="bm-balances">${cs.map(c=>{const n=totalUntil(end,c.id);return `<div><small>${escapeHtml(c.name)}</small><strong class="${n<0?'bm-negative':'bm-positive'}">${euro(n)}</strong></div>`;}).join('')}</div></div>`).join('')}</div></section>`;
    const running = Object.fromEntries(visibleCategories.map(c=>[c.id,totalUntil(previous,c.id)]));
    let currentTotal=opening;
    const groups=new Map();
    selectedRows.forEach(r=>{const id=r.date+'|'+r.appointmentId;if(!groups.has(id))groups.set(id,[]);groups.get(id).push(r);});
    const normalizedSearch = bookingSearch.trim().toLocaleLowerCase('de-AT');
    const shownGroups = [...groups.values()].filter(group => !normalizedSearch || group.some(r =>
      [r.date,r.appointment,r.termin,r.relation,r.description,r.name,r.amount,r.uid]
        .some(value => String(value == null ? '' : value).toLocaleLowerCase('de-AT').includes(normalizedSearch))));
    exportRows = shownGroups.flat();
    const body=shownGroups.map(group=>{
      const first=group[0];let cells='';
      const perCat=new Map();group.forEach(r=>{if(!perCat.has(r.category))perCat.set(r.category,[]);perCat.get(r.category).push(r);});
      visibleCategories.forEach(c=>{
        const entries=perCat.get(c.id)||[];
        if(!entries.length){cells+=cell('')+cell('')+cell('')+cell('');return;}
        let dates='', amounts='', desc='', saldos='';
        entries.forEach(r=>{running[c.id]+=r.amount;currentTotal+=r.amount;
          dates+=`<div>${escapeHtml(r.date)}</div>`;
          amounts+=`<div class="bm-edit-booking ${r.amount<0?'bm-negative':'bm-positive'}" data-booking-id="${escapeHtml(r.uid)}" title="Buchung bearbeiten" role="button" tabindex="0">${euro(r.amount)}</div>`;
          desc+=`<div class="bm-edit-booking" data-booking-id="${escapeHtml(r.uid)}" title="Buchung bearbeiten" role="button" tabindex="0">${escapeHtml(r.description)}</div>`;
          saldos+=`<div class="${running[c.id]<0?'bm-negative':'bm-positive'}">${euro(running[c.id])}</div>`;
        });
        cells+=cell(dates)+cell(amounts,'bm-amount')+cell(desc)+cell(saldos,'bm-amount');
      });
      const appointment=first.appointment ? escapeHtml(String(first.appointment).slice(0,10)) : '';
      return `<tr>${cell(appointment,'bm-pin-date')}${cell('<a href="#" class="bm-open-termin bm-mainuser" style="color:#ff9800 !important;font-weight:700 !important;" data-termin-id="'+escapeHtml(first.appointmentId)+'">'+escapeHtml(first.termin)+'</a>'+formatRelationships(first.relation),'bm-pin-name')}${cells}${cell(euro(currentTotal),'bm-amount bm-pin-total')}</tr>`;
    }).join('');
    const headers=visibleCategories.map(c=>`<th colspan="4">${escapeHtml(c.name)}</th>`).join('');
    const subheaders=visibleCategories.map(()=>'<th>Datum</th><th>Betrag</th><th>Text</th><th>Saldo</th>').join('');
    const footer=visibleCategories.map(c=>`<td colspan="4" class="${running[c.id]<0?'bm-footer-negative':'bm-footer-positive'}">${euro(totalUntil(end,c.id))}</td>`).join('');
    const searchToolbar=`<div class="bm-table-tools"><button type="button" id="bmExcelExport" title="Sichtbare Buchungen nach Excel exportieren">Excel</button><label class="bm-search-label">Suche <input type="search" id="bmBookingSearch" placeholder="Buchungen durchsuchen" value="${escapeHtml(bookingSearch)}" autocomplete="off" aria-label="Buchungen durchsuchen"></label><span class="bm-search-count">${shownGroups.length} von ${groups.size} Terminen</span></div>`;
    const table=`<div class="bm-scroll"><table class="bm-table"><thead><tr><th rowspan="2" class="bm-pin-date">Termin Datum</th><th rowspan="2" class="bm-pin-name">Terminbezeichnung</th>${headers}<th rowspan="2" class="bm-pin-total">Gesamt</th></tr><tr>${subheaders}</tr></thead><tbody>${body||`<tr><td colspan="${3+visibleCategories.length*4}">Keine Buchungen im gewählten Zeitraum.</td></tr>`}</tbody><tfoot><tr><td class="bm-pin-date"></td><td class="bm-pin-name">Gesamtsalden zum Zeitraumende</td>${footer}<td class="bm-pin-total">${euro(closing)}</td></tr></tfoot></table></div>`;
    const months=options.map(d=>({date:d,amount:totalUntil(monthEnd(d)),change:totalUntil(monthEnd(d))-totalUntil(iso(new Date(d.getFullYear(),d.getMonth(),0)))}));
    // Full-HD forecast: true booked month-end balances only; no invented future transactions.
    const rawMin=Math.min(0,...months.map(x=>x.amount)), rawMax=Math.max(0,...months.map(x=>x.amount));
    const zeroPadding=Math.max(1,(rawMax-rawMin)*0.06);
    const minValue=Math.min(rawMin,-zeroPadding), maxValue=Math.max(rawMax,zeroPadding);
    const range=Math.max(1,maxValue-minValue), W=900,H=350,left=86,right=22,top=39,bottom=63;
    const px=i=>left+i*(W-left-right)/Math.max(1,months.length-1);
    const py=v=>H-bottom-(v-minValue)/range*(H-top-bottom);
    const compactEuro=n=>new Intl.NumberFormat('de-AT',{maximumFractionDigits:0}).format(n)+' €';
    const signed=n=>(n>0?'+':'')+euro(n);
    const chartGrid=Array.from({length:5},(_,i)=>{
      const amount=minValue+(maxValue-minValue)*i/4, y=py(amount);
      return `<line x1="${left}" y1="${y}" x2="${W-right}" y2="${y}" stroke="#356280" stroke-dasharray="3 5"/><text x="${left-10}" y="${y+4}" text-anchor="end" fill="#bdd3e2" font-size="13">${escapeHtml(compactEuro(amount))}</text>`;
    }).join('');
    const poly=months.map((m,i)=>`${px(i)},${py(m.amount)}`).join(' ');
    const changePct=(current,prior)=>Math.abs(prior)>0.00001?((current-prior)/Math.abs(prior)*100):null;
    const firstBalance=months[0].amount,lastBalance=months[months.length-1].amount;
    const highest=months.reduce((a,b)=>b.amount>a.amount?b:a),lowest=months.reduce((a,b)=>b.amount<a.amount?b:a);
    const totalChange=lastBalance-firstBalance;
    const stats=`<div class="bm-chart-stats"><div><small>Aktueller Monatsendsaldo</small><strong>${euro(firstBalance)}</strong></div><div><small>Saldo am Prognoseende</small><strong class="${lastBalance<0?'bm-negative':'bm-positive'}">${euro(lastBalance)}</strong></div><div><small>Veränderung über 18 Monate</small><strong class="${totalChange<0?'bm-negative':'bm-positive'}">${signed(totalChange)}</strong></div></div>`;
    const chart=`<div class="bm-chart-wrap"><h4>Kontostand – 18 Monate</h4><p class="bm-chart-intro">Monatsendsaldo aus bereits erfassten Buchungen · alle Werte in EUR</p>${stats}<svg class="bm-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Kontostandsverlauf über 18 Monate mit Monatswerten und Gitternetz">${chartGrid}<rect x="${left}" y="${py(0)}" width="${W-left-right}" height="${Math.max(0,H-bottom-py(0))}" fill="#FF7180" fill-opacity="0.07"/><line x1="${left}" y1="${py(0)}" x2="${W-right}" y2="${py(0)}" stroke="#FF7180" stroke-width="2.5"/><text x="${left-9}" y="${py(0)-7}" text-anchor="end" fill="#FF7180" font-size="14" font-weight="bold">0 €</text><polyline points="${poly}" fill="none" stroke="#ffb000" stroke-width="3.5" stroke-linejoin="round"/>${months.map((m,i)=>{const x=px(i),y=py(m.amount),prev=i?months[i-1].amount:null;const percent=prev===null?null:changePct(m.amount,prev);return `<g><circle cx="${x}" cy="${y}" r="5" fill="${m.amount<0?'#f27891':'#79d7bb'}" stroke="#082d49" stroke-width="1.5"><title>${escapeHtml(monthTitle(m.date))} | Saldo: ${escapeHtml(euro(m.amount))} | Monatsbewegung: ${escapeHtml(signed(m.change))}${percent===null?'':` | Veränderung zum Vormonat: ${percent.toFixed(1)} %`}</title></circle>${i%3===0||i===months.length-1?`<text x="${x}" y="${H-35}" text-anchor="middle" fill="#d5e4ee" font-size="12">${escapeHtml(m.date.toLocaleDateString('de-AT',{month:'short',year:'2-digit'}))}</text>`:''}${i%3===0||i===months.length-1?`<text x="${x}" y="${Math.max(17,y-12)}" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="bold">${escapeHtml(new Intl.NumberFormat('de-AT',{maximumFractionDigits:0}).format(m.amount))}</text>`:''}</g>`;}).join('')}</svg><div class="bm-chart-foot"><div><small>Höchster Monatsendsaldo</small><b>${euro(highest.amount)}</b><span>${escapeHtml(monthTitle(highest.date))}</span></div><div><small>Niedrigster Monatsendsaldo</small><b>${euro(lowest.amount)}</b><span>${escapeHtml(monthTitle(lowest.date))}</span></div><div><small>Monate mit negativem Saldo</small><b>${months.filter(m=>m.amount<0).length} von ${months.length}</b></div></div><p class="bm-chart-hint">Punkte zeigen per Mauszeiger Saldo, Monatsbewegung und prozentuale Veränderung.</p></div>`;
    // V6: Account columns plus expandable per-account month details in the forecast table.
    const forecastAccountHeaders=visibleCategories.map(c=>`<th scope="col">${escapeHtml(c.name)}</th>`).join('');
    const forecastRows=months.map((m,i)=>{
      const previousMonth=iso(new Date(m.date.getFullYear(),m.date.getMonth(),0));
      const accountCells=visibleCategories.map(c=>{
        const amount=totalUntil(monthEnd(m.date),c.id);
        return `<td class="${amount<0?'bm-negative':'bm-positive'}">${euro(amount)}</td>`;
      }).join('');
      const details=visibleCategories.map(c=>{
        const balance=totalUntil(monthEnd(m.date),c.id);
        const movement=balance-totalUntil(previousMonth,c.id);
        return `<tr class="bm-forecast-detail" data-forecast-month="${i}" hidden><td class="bm-detail-account">${escapeHtml(c.name)}</td><td class="${movement<0?'bm-negative':'bm-positive'}">${euro(movement)}</td><td class="${balance<0?'bm-negative':'bm-positive'}">${euro(balance)}</td>${visibleCategories.map(()=>'<td class="bm-detail-empty">–</td>').join('')}</tr>`;
      }).join('');
      return `<tr class="bm-forecast-month ${key(m.date)===key(selected)?'bm-active':''}"><td><button type="button" class="bm-forecast-toggle" data-forecast-month="${i}" aria-expanded="false" aria-label="${escapeHtml(monthTitle(m.date))} aufklappen">&#9656;</button><button type="button" class="bm-go-month" data-month="${key(m.date)}">${escapeHtml(monthTitle(m.date))}</button></td><td>${euro(m.change)}</td><td class="${m.change<0?'bm-negative':'bm-positive'}">${i===0?'–':(changePct(m.amount,months[i-1].amount)===null?'–':changePct(m.amount,months[i-1].amount).toFixed(1).replace('.',',')+' %')}</td><td class="${m.amount<0?'bm-negative':'bm-positive'}">${euro(m.amount)}</td>${accountCells}</tr>${details}`;
    }).join('');
    const forecast=`<section class="bm-forecast"><h3>18-Monats-Prognose – Verlauf und Kennzahlen</h3><p>Monatsendsalden inklusive aller bis dahin erfassten Buchungen. Es werden keine zusätzlichen Einnahmen oder Ausgaben angenommen.</p><div class="bm-forecast-columns">${chart}<div class="bm-forecast-scroll"><div class="bm-forecast-toolbar"><span>Monatsübersicht – Gesamtsaldos nach Konten (entsprechend Kontofilter)</span><div><button type="button" id="bmExpandForecast">&#8964; Alle aufklappen</button><button type="button" id="bmCollapseForecast">&#8963; Alle zuklappen</button></div></div><table><thead><tr><th scope="col">Monat</th><th scope="col">Monatsbewegung</th><th scope="col">Änderung %</th><th scope="col">Gesamtsaldo Monatsende</th>${forecastAccountHeaders?`<th colspan="${visibleCategories.length}" scope="colgroup">Saldo je ausgewähltem Konto (Monatsende)</th>`:''}</tr>${forecastAccountHeaders?`<tr><th colspan="4"></th>${forecastAccountHeaders}</tr>`:''}</thead><tbody>${forecastRows}</tbody></table></div></div></section>`;
    $('#budgetMonthlyContent').html(`<div class="bm-page"><h2>Budget monatlich</h2>${nav}${rangeTabs}${accountFilter}${metrics}<div class="bm-compact-balances"><h3>Kontensalden zum ${escapeHtml(end)}</h3>${balances}</div>${breakdown}<div class="bm-bookings-header"><h3>Buchungen – ${rangeMode==='month'?escapeHtml(monthTitle(selected)):escapeHtml(start+' bis '+end)} <small>(${selectedRows.length} Buchungen)</small></h3>${searchToolbar}</div>${table}${forecast}</div>`);
  }
  // Reuse the original Budget navigation and editing form without changing its handlers.
  $(document).on('click', '#budgetMonthlyView .bm-open-termin', function(event) {
    event.preventDefault(); event.stopPropagation();
    const id=Number($(this).attr('data-termin-id'));
    if (!Number.isSafeInteger(id) || id<=0) return;
    const record=rows.find(r=>Number(r.appointmentId)===id);
    if (!record) return;
    let archived=false;
    sqliteSYNC.connect(dbPath);
    try {
      archived=sqliteSYNC.run('SELECT UID FROM termin WHERE termin_abgeschlossen = 1 AND UID = '+id).length>0;
    } finally { sqliteSYNC.close(); }
    // The Termin search expects JJMMTT (e.g. 271026),
    // not the ISO year/month prefix. Preserve this exact search/navigation format.
    const rawDate = String(record.appointment || '').trim();
    const match = rawDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
    const date = match ? match[1].slice(-2) + match[2] + match[3] :
      (/^\d{6}$/.test(rawDate) ? rawDate : '');
    ipcRenderer.send('show-termin',[archived?2:1,id,String(record.termin||''),date]);
  });
  function editMonthlyBooking(element) {
    const id=Number($(element).attr('data-booking-id'));
    if (!Number.isSafeInteger(id) || id<=0) return;
    const record=rows.find(r=>Number(r.uid)===id);
    if (!record || typeof changeBudget!=='function') return;
    $('.changeBudgetForm_terminDatum').text(record.appointment||'');
    $('.changeBudgetForm_terminBezeichnung').text(record.termin||'');
    $('.sideBar_changeBudget').css('display','flex');
    changeBudget(id);
  }
  $(document).on('click','#budgetMonthlyView .bm-edit-booking',function(event){
    event.stopPropagation(); editMonthlyBooking(this);
  });
  $(document).on('keydown','#budgetMonthlyView .bm-edit-booking',function(event){
    if(event.key==='Enter'||event.key===' '){event.preventDefault();editMonthlyBooking(this);}
  });
  // The original save routine emits this event only after the SQLite update
  // has completed. Reload monthly data without building the original Budget table.
  $(document).on('budgetMonthlyBookingSaved',function(){
    if($('#budgetMonthlyView').is(':visible')) {
      $('#budgetMonthlyContent').html('<div class="bm-page"><h2>Budget monatlich</h2><p>Monatsdaten werden aktualisiert ...</p></div>');
      setTimeout(function(){ refresh(true); },0);
    }
  });
  $(document).on('click','#budgetMonatlichTab',function(){
    $('#budgetOriginalView').hide();$('#budgetMonthlyView').show();refresh(false);
  });
  $(document).on('click','#budget #wrapperMenu #alle',function(){
    $('#budgetMonthlyView').hide();$('#budgetOriginalView').show();
    // Preserve the original Budget's existing table-building routine, but
    // invoke it only when the user actually requests that tab.
    $('.loadingOverlayText').html('Lade Budget...');
    $('.loadingOverlay').show();
    setTimeout(function(){
      try {
        Promise.resolve(getBudgetTable('budgetTable',budgetFilter_von,budgetFilter_bis))
          .catch(function(err){console.error('Budget:',err);$('.loadingOverlay').hide();});
      } catch(err){console.error('Budget:',err);$('.loadingOverlay').hide();}
    },0);
  });
  // Opening the Budget menu defaults to the monthly tab. Keep the original
  // Budget tab available and leave its existing loading/calculation code intact.
  $(document).on('click','.navEntry_budget',function(){
    // Allow the menu's own setup to complete and paint the monthly tab first.
    // Loading the database synchronously inside the click handler blocks paint.
    $('#budgetMonthlyContent').html('<div class="bm-page"><h2>Budget monatlich</h2><p>Monatsdaten werden geladen ...</p></div>');
    setTimeout(function(){
      if(!$('#budgetMonthlyView').is(':visible')) return;
      setTimeout(function(){refresh(false);},0);
    },15);
  });
  $(document).on('change','.bm-account-check',function(){
    if(selectedAccounts===null) selectedAccounts=new Set(categories.map(c=>c.id));
    const id=String($(this).attr('data-id'));
    if(this.checked)selectedAccounts.add(id);else selectedAccounts.delete(id);
    if(selectedAccounts.size===categories.length)selectedAccounts=null;
    render();
  });
  $(document).on('input','#bmBookingSearch',function(){
    const caret=this.selectionStart, next=this.value;
    bookingSearch=next;
    render();
    const input=document.getElementById('bmBookingSearch');
    if(input){input.focus();try{input.setSelectionRange(caret,caret);}catch(e){}}
  });
  $(document).on('click','#bmExcelExport',async function(){
    if(typeof ExcelJS==='undefined'){alert('Excel-Export ist nicht verfügbar.');return;}
    const button=this;button.disabled=true;
    try{
      const workbook=new ExcelJS.Workbook();
      const sheet=workbook.addWorksheet('Budget monatlich');
      sheet.columns=[
        {header:'Termin Datum',key:'terminDate',width:18},
        {header:'Terminbezeichnung',key:'termin',width:45},
        {header:'Beziehungen',key:'relation',width:55},
        {header:'Buchungsdatum',key:'date',width:18},
        {header:'Konto',key:'account',width:14},
        {header:'Betrag EUR',key:'amount',width:18},
        {header:'Text',key:'description',width:60}
      ];
      for(const r of exportRows){sheet.addRow({terminDate:r.appointment||'',termin:r.termin||'',relation:r.relation||'',date:r.date,account:r.name,amount:r.amount,description:r.description||''});}
      sheet.getRow(1).font={bold:true,color:{argb:'FFFFFFFF'}};
      sheet.getRow(1).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF003A60'}};
      sheet.getColumn('amount').numFmt='#,##0.00 "€"';
      sheet.autoFilter={from:'A1',to:'G'+Math.max(1,sheet.rowCount)};
      const bytes=await workbook.xlsx.writeBuffer();
      const blob=new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
      const url=URL.createObjectURL(blob),link=document.createElement('a');
      link.href=url;link.download='Budget_monatlich_'+rangeStart+'_bis_'+rangeEnd+'.xlsx';
      document.body.appendChild(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),10000);
    }catch(err){console.error('Budget monatlich Excel:',err);alert('Excel-Export fehlgeschlagen: '+err.message);}
    finally{button.disabled=false;}
  });
  $(document).on('click','#bmSelectAll',function(){selectedAccounts=null;render();});
  $(document).on('click','#bmSelectNone',function(){selectedAccounts=new Set();render();});
  $(document).on('click','#bmToggleBalances',function(){balancesExpanded=!balancesExpanded;render();});
  $(document).on('click','#bmPrev' ,function(){selected=plusMonths(selected,-1);rangeMode='month';refresh(false);});
  $(document).on('click','#bmNext',function(){if(key(selected)<key(plusMonths(firstMonth,forecastMonths-1))){selected=plusMonths(selected,1);rangeMode='month';refresh(false);}});
  $(document).on('click','#bmCurrent',function(){selected=new Date(firstMonth);rangeMode='month';refresh(false);});
  $(document).on('click','#bmReload',function(){refresh(true);});
  $(document).on('change','#bmMonth',function(){const [y,m]=this.value.split('-').map(Number);selected=new Date(y,m-1,1);rangeMode='month';refresh(false);});
  $(document).on('click','#budgetMonthlyView .bm-range-mode',function(){
    const mode=$(this).attr('data-range-mode');
    rangeMode=mode;
    if(mode==='quarter') {const q=Math.floor(selected.getMonth()/3)*3;rangeStart=iso(new Date(selected.getFullYear(),q,1));rangeEnd=iso(new Date(selected.getFullYear(),q+3,0));}
    else if(mode==='year') {rangeStart=iso(new Date(selected.getFullYear(),0,1));rangeEnd=iso(new Date(selected.getFullYear(),11,31));}
    else if(mode==='custom') {if(!rangeStart||!rangeEnd){rangeStart=dateFrom(selected);rangeEnd=monthEnd(selected);}}
    refresh(false);
  });
  $(document).on('click','#bmApplyRange',function(){
    const from=$('#bmRangeStart').val(),to=$('#bmRangeEnd').val();
    if(!/^\d{4}-\d{2}-\d{2}$/.test(from)||!/^\d{4}-\d{2}-\d{2}$/.test(to)||from>to){alert('Bitte einen gültigen Zeitraum wählen (Von darf nicht nach Bis liegen).');return;}
    rangeStart=from;rangeEnd=to;rangeMode='custom';refresh(false);
  });
  function toggleForecastMonth(index, expand) {
    const scope=$('#budgetMonthlyView .bm-forecast-scroll');
    const rows=scope.find('.bm-forecast-detail').filter(function(){return String($(this).attr('data-forecast-month'))===String(index);});
    rows.prop('hidden',!expand);
    const btn=scope.find('.bm-forecast-toggle').filter(function(){return String($(this).attr('data-forecast-month'))===String(index);});
    btn.attr('aria-expanded',String(expand)).html(expand?'&#9662;':'&#9656;');
  }
  $(document).on('click','.bm-forecast-toggle',function(){toggleForecastMonth($(this).attr('data-forecast-month'),$(this).attr('aria-expanded')!=='true');});
  $(document).on('click','#bmExpandForecast',function(){$('#budgetMonthlyView .bm-forecast-toggle').each(function(){toggleForecastMonth($(this).attr('data-forecast-month'),true);});});
  $(document).on('click','#bmCollapseForecast',function(){$('#budgetMonthlyView .bm-forecast-toggle').each(function(){toggleForecastMonth($(this).attr('data-forecast-month'),false);});});
  $(document).on('click','.bm-go-month',function(){const [y,m]=$(this).attr('data-month').split('-').map(Number);selected=new Date(y,m-1,1);rangeMode='month';refresh(false);$('#budgetMonthlyView')[0].scrollIntoView({behavior:'smooth',block:'start'});});
})();
