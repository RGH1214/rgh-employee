/* =====================================================================
   RGH Employee Management — app.js (frontend)
   All data comes from the Apps Script server. The server checks the login
   and the role for EVERY request; hiding buttons here is only for comfort.
   ===================================================================== */
'use strict';

const CFG = (self.RGH_CONFIG || window.RGH_CONFIG || {});
const API = CFG.API_URL || '';
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const pad = n => String(n).padStart(2,'0');
const localToday = () => { const d=new Date(); return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); };
const toMin = t => { const [h,m]=String(t).split(':').map(Number); return h*60+m; };
const nowHM = () => { const d=new Date(); return pad(d.getHours())+':'+pad(d.getMinutes()); };
const fmt12 = t => { if(!t) return '—'; let [h,m]=t.split(':').map(Number); const ap=h>=12?'PM':'AM'; h=h%12||12; return h+':'+pad(m)+' '+ap; };
const lkr = n => 'LKR ' + Math.round(Number(n)||0).toLocaleString('en-US');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const niceDate = s => s ? new Date(s+'T00:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'}) : '—';
const shortDate = s => new Date(s+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'});
const ymLabel = ym => MONTHS[Number(ym.slice(5))-1]+' '+ym.slice(0,4);
const prevYM = ym => { const y=+ym.slice(0,4), m=+ym.slice(5); return m===1 ? (y-1)+'-12' : y+'-'+pad(m-1); };
const curYM = () => localToday().slice(0,7);
const monthOptions = (sel,n=12) => { let ym=curYM(), o=''; for(let i=0;i<n;i++){ o+=`<option value="${ym}" ${ym===sel?'selected':''}>${ymLabel(ym)}</option>`; ym=prevYM(ym);} return o; };
const v = id => (document.getElementById(id)||{}).value;
const longToday = () => new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const greet = () => { const h=new Date().getHours(); return h<12?'Good morning':h<17?'Good afternoon':'Good evening'; };
const clockNow = () => new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',second:'2-digit'});

/* ---------------- icons ---------------- */
const ICONS = {
 home:'<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>',
 users:'<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6"/><path d="M16 4a4 4 0 0 1 0 8M22 21c0-3-2-5-4-5.5"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 calcheck:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4"/>',
 list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
 pie:'<path d="M21 12A9 9 0 1 1 12 3v9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',
 wallet:'<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/>',
 coins:'<circle cx="9" cy="9" r="6"/><path d="M15.5 9.5a6 6 0 1 1-6 6"/>',
 report:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 17v-3M12 17v-6M15 17v-4"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
 logout:'<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
 login:'<path d="M9 4H5v16h4M14 8l4 4-4 4M18 12H8"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
 key:'<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 check:'<path d="m5 12 5 5 9-10"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',
 alert:'<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 printer:'<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
 download:'<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
 edit:'<path d="M4 20h4L20 8l-4-4L4 16z"/>',
 bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
 more:'<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
 activity:'<path d="M3 12h4l3-8 4 16 3-8h4"/>',
 send:'<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
 refresh:'<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>',
 phone:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
 chat:'<path d="M4 5h16v11H9l-5 4z"/>',
 camera:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 whatsapp:'<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2z"/>',
 half:'<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"/>'
};
const ic = (n,s=20) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]||''}</svg>`;
const AV_COLORS = ['#1a37b8','#0d9488','#db2777','#d97706','#7c3aed','#2563eb','#16a34a','#dc2626'];
const avatar = (name,size) => { const ph=window.PHOTOS&&PHOTOS[String(name)]; if(ph) return `<img class="av avp" src="${ph}" alt="" style="${size?`width:${size}px;height:${size}px;`:''}">`; let h=0; for(const c of String(name)) h=(h*31+c.charCodeAt(0))%997; const st=size?`width:${size}px;height:${size}px;font-size:${Math.round(size*.4)}px;`:''; return `<span class="av" style="${st}background:${AV_COLORS[h%AV_COLORS.length]}">${esc(String(name)[0]||'?')}</span>`; };

const ST = {GRACE:['සහන කාලය','c-amber'],FULL:['Full Day','c-green'],HALF:['Late / Early','c-amber'],WORKING:['Checked In','c-blue'],INCOMPLETE:['Incomplete','c-red'],ABSENT:['Absent (Deduct)','c-red'],NONE:['Not Marked','c-slate'],
 PENDING:['Pending','c-amber'],APPROVED:['Approved','c-green'],REJECTED:['Rejected','c-red'],CONFIRMED:['Confirmed','c-teal'],AWAIT:['Awaiting Admin','c-amber'],
 OUTSTANDING:['Outstanding','c-amber'],DEDUCTED:['Deducted','c-green'],CANCELLED:['Cancelled','c-slate'],FINALIZED:['Finalized','c-green'],DRAFT:['Draft','c-violet'],REOPENED:['Reopened','c-violet'],
 ACTIVE:['Active','c-green'],INACTIVE:['Inactive','c-slate']};
const chip = k => { const [t,c]=ST[k]||[k,'c-slate']; return `<span class="chip ${c}">${esc(t)}</span>`; };
const statusOf = r => r ? r.status : 'NONE';
const stChip = r => chip(r && r.grace && r.status==='FULL' ? 'GRACE' : r ? r.status : 'NONE');
const confChip = r => (!r || (!r.in && r.type!=='ABSENT')) ? '' : chip(r.confirm==='CONFIRMED'?'CONFIRMED':'AWAIT');
const statCard = (icon,cls,val,label) => `<div class="card stat"><div class="bub ${cls}">${ic(icon,22)}</div><div style="min-width:0"><div class="v" style="${String(val).length>9?'font-size:16px':''}">${val}</div><div class="l">${label}</div></div></div>`;

/* ---------------- state ---------------- */
const store = { get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }, set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }, del(k){ try{ localStorage.removeItem(k); }catch(e){} } };
const S = {
 token: store.get('rgh_token') || '', user: (()=>{ try{ return JSON.parse(store.get('rgh_user')||'null'); }catch(e){ return null; } })(),
 page:'dashboard', sideOpen:false, d:null, seq:0, counts:{leaves:0,att:0,chat:0,adv:0}, notifUnread:0, installEvt:null, chatCh:'TEAM', advTab:'PENDING', calYM:localToday().slice(0,7), leavePrefill:'', empToday:null,
 attDate:localToday(), leaveTab:'PENDING', salEmp:'', salYM:curYM(), myYM:curYM(), myAttYM:curYM(), balYM:curYM(), repYM:curYM(), repEmp:'', loanEmp:''
};
function saveSession(token,user){ S.token=token; S.user=user; store.set('rgh_token',token); store.set('rgh_user',JSON.stringify(user)); }
function clearSession(){ PC={}; S.prefetched=false; S.token=''; S.user=null; S.d=null; store.del('rgh_token'); store.del('rgh_user'); }

/* ---------------- server calls ---------------- */
let loadCount = 0;
function busy(on){ loadCount += on?1:-1; document.getElementById('load').classList.toggle('show', loadCount>0); }
let PLD = {};   // page -> the one server read that fills it (so a change can bring the fresh page back in the same trip)
async function api(action, data={}, quiet=false, thenReq=null){
 if(S.thenRes && S.thenRes.action===action && S.thenRes.dj===JSON.stringify(data) && Date.now()-S.thenRes.at<8000){ const d=S.thenRes.d; S.thenRes=null; return d; }
 const recE = S.rec ? {action,data} : null; if(recE) S.rec.push(recE);
 if(!API || API.indexOf('PASTE_')===0) throw Object.assign(new Error('The app is not connected yet. Put the Web App URL in config.js.'),{code:'CONFIG'});
 if(!navigator.onLine) throw Object.assign(new Error('No internet connection. Please connect and try again.'),{code:'OFFLINE'});
 const q = quiet || S.quietLoad; if(!q) busy(true);
 let j;
 try{
  for(let tries=0;;tries++){
   const res = await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(thenReq?{action,token:S.token,data,then:thenReq}:{action,token:S.token,data}),redirect:'follow'});
   j = await res.json();
   // BUSY means nothing was saved, so check in / out can safely be sent again
   if(!(j && j.code==='BUSY' && (action==='emp.checkIn'||action==='emp.checkOut') && tries<3)) break;
   toast('පොඩ්ඩක් ඉන්න, ආයේ try කරනවා…');
   await new Promise(r=>setTimeout(r,4000));
  }
 }catch(e){ throw Object.assign(new Error('Could not reach the server. Check your internet and try again.'),{code:'NETWORK'}); }
 finally{ if(!q) busy(false); }
 if(!j.ok){
  if(j.code==='AUTH' && action!=='login'){ stopSync(); clearSession(); render(); toast(j.error,'err'); }
  if(j.code==='MUST_CHANGE' && S.user){ S.user.mustChange=true; saveSession(S.token,S.user); S.page='password'; render(); }
  throw Object.assign(new Error(j.error||'Something went wrong.'),{code:j.code});
 }
 if(thenReq && j.then!==undefined && j.then!==null) S.thenRes={action:thenReq.action,dj:JSON.stringify(thenReq.data||{}),d:j.then,at:Date.now()};
 if(recE && j.data && typeof j.data==='object') recE.keys=Object.keys(j.data).join();
 return j.data;
}
/** Run an action, show the error as a toast, return null on failure. */
async function run(action,data,okMsg){ try{ const pl=PLD[pageKey()]; const r=await api(action,data,false,pl?{action:pl.action,data:pl.data||{}}:null); PC={}; if(okMsg) toast(okMsg,'ok'); return r; }catch(e){ if(e.code!=='AUTH') toast(e.message,'err'); return null; } }

/* ---------------- UI helpers ---------------- */
function toast(msg, kind=''){ const t=document.createElement('div'); t.className='toast '+kind; t.innerHTML=(kind==='ok'?ic('check',18):kind==='err'?ic('alert',18):ic('info',18))+'<span>'+esc(msg)+'</span>'; document.getElementById('toast').appendChild(t); setTimeout(()=>t.remove(),kind==='err'?5000:3200); }
function modal(html){ document.getElementById('modal').innerHTML=`<div class="ov" onclick="if(event.target===this)closeModal()"><div class="dlg" role="dialog">${html}</div></div>`; }
function closeModal(){ document.getElementById('modal').innerHTML=''; }
let _cb=null;
function confirmDlg(title,msg,okText,cb,danger){ _cb=cb; modal(`<h3>${title}</h3><div class="muted">${msg}</div><div class="acts"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn ${danger?'btn-red solid':'btn-primary'}" onclick="const f=_cb;closeModal();f&&f()">${okText}</button></div>`); }
setInterval(()=>{ const c=document.getElementById('clk'); if(c) c.textContent=clockNow(); },1000);
function filterRows(q,id){ q=q.trim().toUpperCase(); document.querySelectorAll('#'+id+' tbody tr').forEach(tr=>tr.style.display=(tr.dataset.s||'').includes(q)?'':'none'); }
function loadScript(src,what){ return new Promise((ok,bad)=>{ if(document.querySelector('script[src="'+src+'"]')) return ok(); const s=document.createElement('script'); s.src=src; s.onload=ok; s.onerror=()=>bad(new Error('Could not load the '+(what||'Excel')+' tool. Check internet.')); document.head.appendChild(s); }); }
function printDoc(title, inner){
 document.getElementById('printArea').innerHTML = `<div class="pa-head"><img src="icons/icon-192.png" alt=""><div><b>R.G.H Online Shop — ${esc(title)}</b><span>RGH Employee Management · Printed ${new Date().toLocaleString('en-GB')}</span></div></div>${inner}`;
 document.body.classList.add('printing');
 const done=()=>{ document.body.classList.remove('printing'); window.removeEventListener('afterprint',done); };
 window.addEventListener('afterprint',done); window.print(); setTimeout(done,1500);
}
const tableHTML = (head,rows) => `<table><thead><tr>${head.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${head.length}">No records</td></tr>`}</tbody></table>`;
function dlCSV(name, head, rows){ const all=[head,...rows]; const csv=all.map(r=>r.map(c=>{c=String(c??''); if(/^[=+\-@]/.test(c)&&isNaN(Number(c))) c="'"+c; return /[",\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c;}).join(',')).join('\r\n');
 const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob(['﻿'+csv],{type:'text/csv'})); a.download=name+'.csv'; document.body.appendChild(a); a.click(); a.remove(); }
async function dlXLSX(name, title, head, rows){
 if(!window.XLSX){ busy(true); try{ await loadScript('https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js'); } finally{ busy(false); } }
 const ws=XLSX.utils.aoa_to_sheet([[ 'R.G.H Online Shop — '+title ],[],head,...rows]); ws['!cols']=head.map(h=>({wch:Math.max(12,String(h).length+2)}));
 const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'Report'); XLSX.writeFile(wb,name+'.xlsx');
}
const fileName = s => s.replace(/[^A-Za-z0-9 _-]/g,'').replace(/\s+/g,'_');

/** Phone GPS position (needs HTTPS + permission). */
function getLoc(){ return new Promise((ok,bad)=>{
 if(!navigator.geolocation) return bad(new Error('This phone/browser cannot share location.'));
 busy(true);
 navigator.geolocation.getCurrentPosition(
  p=>{ busy(false); ok({lat:p.coords.latitude,lng:p.coords.longitude,acc:Math.round(p.coords.accuracy)}); },
  e=>{ busy(false); bad(e.code===1?Object.assign(new Error('Location is blocked. Allow it: Chrome ⋮ → Settings → Site settings → Location → allow this app. Also turn on phone GPS.'),{blocked:true}):new Error(e.code===3?'Could not get your location in time. Turn on GPS and try again.':'Could not get your location. Turn on GPS and try again.')); },
  {enableHighAccuracy:true,timeout:20000,maximumAge:0});
}); }
const mapLink = (lat,lng) => `https://www.google.com/maps?q=${encodeURIComponent(lat)},${encodeURIComponent(lng)}`;

/* ---------------- pages ---------------- */
function pages(){
 if(S.user && S.user.role==='ADMIN') return {
  dashboard:{t:'Dashboard',i:'home',load:()=>api('adm.dashboard'),v:()=>AV.dashboard()},
  employees:{t:'Employees',i:'users',load:()=>api('adm.employees'),v:()=>AV.employees()},
  attendance:{t:'Attendance',i:'calcheck',load:()=>api('adm.attendanceDay',{date:S.attDate}),v:()=>AV.attendance()},
  leaves:{t:'Leave Requests',i:'calendar',load:()=>api('adm.leaves',{status:S.leaveTab}),v:()=>AV.leaves()},
  calendar:{t:'Leave Calendar',i:'calcheck',load:()=>api('leave.calendar',{ym:S.calYM}),v:()=>calendarView()},
  balances:{t:'Leave Balances',i:'pie',load:()=>api('adm.balances',{ym:S.balYM}),v:()=>AV.balances()},
  salary:{t:'Salary Management',i:'wallet',load:()=>api('adm.payroll',{ym:S.salYM,empId:S.salEmp}),v:()=>AV.salary()},
  loans:{t:'Loans / Other',i:'coins',load:()=>api('adm.loans',{empId:S.loanEmp}),v:()=>AV.loans()},
  advances:{t:'Advance Requests',i:'coins',load:()=>api('adm.advances',{status:S.advTab}),v:()=>advancesView()},
  chat:{t:'Chat',i:'chat',load:()=>loadChat(),v:()=>chatView()},
  reports:{t:'Reports',i:'report',load:()=>api('adm.employees'),v:()=>AV.reports()},
  settings:{t:'Settings',i:'settings',load:async()=>Object.assign(await api('adm.settings'),{me:await api('me')}),v:()=>AV.settings()},
  password:{t:'Change Password',i:'key',v:()=>EV.password()}
 };
 return {
  dashboard:{t:'Dashboard',i:'home',load:()=>api('emp.dashboard'),v:()=>EV.dashboard()},
  attendance:{t:'Mark Attendance',i:'clock',load:()=>api('emp.attendance',{ym:S.myAttYM}),v:()=>EV.attendance()},
  leave:{t:'Leave Request',i:'calendar',load:()=>api('emp.leaves'),v:()=>EV.leave()},
  history:{t:'My Leave History',i:'list',load:()=>api('emp.leaves'),v:()=>EV.history()},
  calendar:{t:'Leave Calendar',i:'calcheck',load:()=>api('leave.calendar',{ym:S.calYM}),v:()=>calendarView()},
  chat:{t:'Chat',i:'chat',load:()=>loadChat(),v:()=>chatView()},
  advance:{t:'Advance Request',i:'coins',load:()=>api('emp.advances'),v:()=>advanceView()},
  salary:{t:'My Salary',i:'wallet',load:()=>api('emp.salary',{ym:S.myYM}),v:()=>EV.salary()},
  profile:{t:'My Profile',i:'user',load:()=>api('me'),v:()=>EV.profile()},
  password:{t:'Change Password',i:'key',v:()=>EV.password()}
 };
}
const BOTTOM = { ADMIN:['dashboard','attendance','chat','salary'], EMPLOYEE:['dashboard','attendance','chat','leave'] };
const SHORT = { attendance:'Attendance', leaves:'Leave', leave:'Leave', salary:'Salary', dashboard:'Home', chat:'Chat' };

/* Page cache: a page opened before shows at once, then refreshes quietly in the background. */
let PC = {};
let pageKey = p => (p||S.page)+'|'+JSON.stringify([S.attDate,S.leaveTab,S.calYM,S.balYM,S.salYM,S.salEmp,S.loanEmp,S.advTab,S.myAttYM,S.myYM,S.repYM,S.repEmp]);
const NO_CACHE = { chat:1, password:1 };
async function go(p){ closeModal(); S.page=p; S.sideOpen=false; const c=!NO_CACHE[p]&&PC[pageKey()]; S.d=c?JSON.parse(c):null; render(); window.scrollTo(0,0); if(c && S.page==='chat') scrollMsgs(); await loadPage(!!c); }
function typing(){ const a=document.activeElement; return !!(document.getElementById('modal').innerHTML || (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName))); }
async function prefetch(list){ for(const p of list){ const P=pages()[p]; if(!P||!P.load||NO_CACHE[p]||PC[pageKey(p)]) continue; S.quietLoad=true; try{ PC[pageKey(p)]=JSON.stringify(await P.load()); }catch(e){} finally{ S.quietLoad=false; } } }
async function loadPage(bg){
 const P=pages()[S.page]; if(!P){ return go('dashboard'); }
 const my=++S.seq, key=pageKey();
 if(!P.load){ S.d={}; render(); return; }
 let same=false;
 if(bg) S.quietLoad=true;
 try{ S.rec=[]; let pr; try{ pr=P.load(); } finally{ var rec=S.rec; S.rec=null; } const d=await pr; if(rec.length===1 && d && typeof d==='object' && rec[0].keys===Object.keys(d).join()) PLD[key]=rec[0]; else delete PLD[key]; if(my!==S.seq) return; const js=JSON.stringify(d); same = bg && PC[key]===js; if(!NO_CACHE[S.page]) PC[key]=js; if(!same && bg && typing()) return; S.d=d; }
 catch(e){ if(my!==S.seq) return; if(e.code==='AUTH'||e.code==='MUST_CHANGE') return; if(bg) return; S.d={__error:e.message}; }
 finally{ if(bg) S.quietLoad=false; }
 if(S.user && S.user.role==='ADMIN' && S.d){
  if(S.page==='dashboard' && S.d.toConfirm!==undefined) Object.assign(S.counts,{att:S.d.toConfirm,leaves:S.d.pendingLeaveCount,adv:S.d.pendingAdvances});
  if(S.page==='advances' && S.d.pending!==undefined) S.counts.adv=S.d.pending;
  if(S.page==='leaves' && S.d.pending!==undefined) S.counts.leaves=S.d.pending;
 }
 if(S.user && S.user.role==='EMPLOYEE' && S.d && !S.d.__error && S.page==='dashboard'){
  S.empToday={date:localToday(),checked:!!(S.d.rec&&(S.d.rec.in||S.d.rec.type==='ABSENT')),leaveToday:S.d.leaveToday,alarmAt:S.d.alarmAt,alarmed:S.empToday&&S.empToday.date===localToday()&&S.empToday.alarmed};
 }
 if(!same){ render(); if(S.page==='chat') scrollMsgs(); }
 if(S.page==='dashboard' && S.user && !S.prefetched && !S.user.mustChange){ S.prefetched=true; setTimeout(()=>prefetch(S.user.role==='ADMIN'?['attendance','leaves','salary','employees','tasks','loans']:['attendance','leave','salary','mycal','tasks','history','calendar']),800); }
 if(S.page==='dashboard' && S.user && S.user.role==='EMPLOYEE' && S.d && S.d.autoOut && S.d.autoOut.length && !S.autoAsked){ S.autoAsked=true; const a=S.d.autoOut[0]; beep(); modal(`<h3>🕔 Automatic check-out</h3>${autoOutCards([a])}<div class="acts"><button class="btn btn-ghost" onclick="closeModal()">Later</button></div>`); }
 outReqPop();
 if(typeof ordPop==='function') ordPop();
 alarmCheck();
}
const reload = () => { delete PC[pageKey()]; return loadPage(); };
function toggleSide(o){ S.sideOpen=o; render(); }
function logout(){ confirmDlg('Log out?','You will need to sign in again.','Log out',async()=>{ stopSync(); try{ await api('logout'); }catch(e){} clearSession(); render(); }); }

function render(){
 const app=document.getElementById('app');
 if(!S.user || !S.token){ app.innerHTML=loginView(); festApply(); return; }
 const admin=S.user.role==='ADMIN';
 if(S.user.mustChange) S.page='password';
 const P=pages(), menu=Object.keys(P).filter(k=>!(S.user.mustChange && k!=='password'));
 const cur=P[S.page]||P.dashboard;
 let body;
 if(S.d===null && cur.load) body=`<div class="grid g2"><div class="skel"></div><div class="skel"></div></div><div class="skel mt"></div>`;
 else if(S.d && S.d.__error) body=`<div class="card center" style="padding:30px">${ic('alert',32)}<h3 class="mt">${esc(S.d.__error)}</h3><button class="btn btn-primary mt" onclick="reload()">${ic('refresh',18)} Try again</button></div>`;
 else body=cur.v();
 const bmap = {chat:'chat', leaves:'leaves', attendance:admin?'attendance':'', advances:'advances'};
 const cnt = k => ({chat:S.counts.chat, leaves:admin?S.counts.leaves:0, attendance:admin?S.counts.att:0, advances:S.counts.adv})[k]||0;
 const badge = k => bmap[k] ? `<span class="bdg" data-badge="${bmap[k]}" style="${cnt(k)?'':'display:none'}">${cnt(k)||''}</span>` : '';
 const bottom = S.user.mustChange ? [] : BOTTOM[S.user.role];
 app.innerHTML = `
 <aside class="side ${S.sideOpen?'open':''}">
  <div class="brand"><div class="logo sm"></div><div><b>RGH</b><small>Employee Management</small></div></div>
  <nav class="nav">${menu.map(k=>`<a class="${S.page===k?'on':''}" onclick="go('${k}')">${ic(P[k].i)}<span>${P[k].t}</span>${badge(k)}</a>`).join('')}</nav>
  <div class="side-foot">
   ${S.installEvt?`<a class="logout" style="color:#93c5fd" onclick="installApp()">${ic('phone')} Install App</a>`:''}
   <div class="me" onclick="go('profile')" style="cursor:pointer">${avatar(S.user.name)}<div><b>${esc(S.user.name)}</b><small>${admin?'Administrator':'Employee'}</small></div></div>
   <a class="logout" onclick="logout()">${ic('logout')} Logout</a></div>
 </aside>
 <div class="scrim ${S.sideOpen?'show':''}" onclick="toggleSide(false)"></div>
 <main class="main">
  <header class="topbar"><button class="icon-btn mob" onclick="toggleSide(true)" aria-label="Menu">${ic('menu')}</button><h1>${cur.t}</h1>
   <div class="tb-right"><button class="icon-btn" onclick="reload()" aria-label="Refresh" title="Refresh">${ic('refresh')}</button>
   <button class="icon-btn" onclick="openNotifs()" aria-label="Notifications">${ic('bell')}<i class="dot" data-badge="notif" style="${S.notifUnread?'':'display:none'}">${S.notifUnread||''}</i></button><a class="me-av" onclick="go('profile')" title="My Profile" aria-label="My Profile" style="cursor:pointer;display:inline-flex">${avatar(S.user.name)}</a></div></header>
  <div class="content">${body}</div>
 </main>
 ${bottom.length?`<nav class="bnav">${bottom.map(k=>`<a class="${S.page===k?'on':''}" onclick="go('${k}')" style="position:relative">${ic(P[k].i,22)}<span>${SHORT[k]||P[k].t}</span>${k==='chat'?`<i class="dot bdot" data-badge="chat" style="${S.counts.chat?'':'display:none'}">${S.counts.chat||''}</i>`:''}</a>`).join('')}<a onclick="toggleSide(true)">${ic('more',22)}<span>More</span></a></nav>`:''}`;
}

/* ---------------- login ---------------- */
function loginView(){
 const notSet = !API || API.indexOf('PASTE_')===0;
 return `<div class="login"><div class="login-card" onkeydown="if(event.key==='Enter')doLogin()">
 <div class="logo"></div><h2 class="center">RGH Employee Management</h2>
 <div class="center" style="font-size:12px;font-weight:700;letter-spacing:1.5px;color:#e3202a;margin-top:2px">R.G.H ONLINE SHOP</div>
 <p class="center muted">Sign in to your account</p>
 ${notSet?`<div class="note err" style="margin-bottom:14px">${ic('alert',18)}<span>Not connected: put the Web App URL in <b>config.js</b>.</span></div>`:''}
 <div class="field"><label for="lu">Username</label><div class="inp-ic">${ic('user',18)}<input id="lu" autocomplete="username" autocapitalize="characters" spellcheck="false" placeholder="e.g. NETHMAL"></div></div>
 <div class="field"><label for="lp">Password</label><div class="inp-ic">${ic('lock',18)}<input id="lp" type="password" autocomplete="current-password" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="••••••••"><button type="button" class="eye" onclick="const p=document.getElementById('lp');p.type=p.type==='password'?'text':'password'" aria-label="Show password">${ic('eye',18)}</button></div></div>
 <button class="btn btn-primary btn-block" type="button" onclick="doLogin()" style="padding:14px">${ic('login',18)} Sign In</button>
 ${S.installEvt?`<button class="btn btn-ghost btn-block install-btn" onclick="installApp()">${ic('phone',18)} Install App on this phone</button>`:''}
 <p class="center" style="font-size:13px;margin-top:16px"><a class="link" onclick="forgotDlg()">Password එක අමතක වුණාද?</a></p>
 </div></div>`;
}
async function doLogin(){
 const u=(v('lu')||'').trim(), p=(v('lp')||'').trim();
 if(!u||!p) return toast('Enter your username and password.','err');
 try{ const r=await api('login',{username:u,password:p,device:devId(),ua:navigator.userAgent.slice(0,200)}); saveSession(r.token,r.user); S.page=r.user.mustChange?'password':'dashboard'; S.counts={leaves:0,att:0}; render(); festRefresh(); toast('Welcome, '+r.user.name,'ok'); loadPage(); startSync(); enablePush(true); }
 catch(e){ if(e.code==='DEVICE') return deviceBlocked(e.message); toast(e.message,'err'); }
}
async function installApp(){ if(!S.installEvt) return; S.installEvt.prompt(); try{ await S.installEvt.userChoice; }catch(e){} S.installEvt=null; render(); }

/* ---------------- shared components ---------------- */
function checkCard(rec, rules){
 const st=statusOf(rec);
 let btn;
 if(!rec || (!rec.in && rec.type!=='ABSENT')) btn=`<button class="big-btn in" onclick="doCheckIn('${rules.inCut}')">${ic('login',24)} Check In</button>`;
 else if(rec.type==='ABSENT') btn=`<div class="note err">${ic('alert',18)}<span>The admin marked this day as absent.</span></div>`;
 else if(!rec.out) btn=`<button class="big-btn out" onclick="doCheckOut('${rules.outCut}')">${ic('logout',24)} Check Out</button>`;
 else btn=`<div class="note ${rec.fee?'warn':'ok'}">${ic(rec.fee?'alert':'check',18)}<span>Attendance for today is complete. <b>${esc(recFeeTxt(rec))}</b></span></div>`;
 return `<div class="card"><div class="card-h"><h3>Today's Attendance</h3><div class="row">${stChip(rec)} ${confChip(rec)}</div></div>
 <div class="times"><div><small>CHECK-IN</small><b>${fmt12(rec&&rec.in)}</b></div><div><small>CHECK-OUT</small><b>${fmt12(rec&&rec.out)}</b></div></div>
 ${btn}
 <div class="hint">${ic('info',15)}<span>වැඩට එන වෙලාව <b>${fmt12(rules.start||'08:45')}</b> (${fmt12(rules.inCut)} දක්වා සහන කාලය — පඩි කැපෙන්නේ නෑ, perfect bonus නෑ). Check out at <b>${fmt12(rules.outCut)}</b> or later, <b>at the shop</b>. Every minute late or early is deducted: <b>${lkr(rules.lateRate!=null?rules.lateRate:200)} per hour</b>. Time and location are checked by the server.</span></div></div>`;
}
/* late / early money: LKR per hour, counted by the minute, max per day */
function lateRules(){ const r=(S.d&&S.d.rules)||{}; return {rate:Number(r.lateRate!=null?r.lateRate:200), cap:Number(r.lateCap!=null?r.lateCap:1200), inCut:r.inCut||'09:05', outCut:r.outCut||'17:00'}; }
function lateFee(min){ const L=lateRules(); return Math.min(L.cap, Math.round(Math.max(0,min)*L.rate/60)); }
function minTxt(m){ m=Math.max(0,Math.round(m)); const h=Math.floor(m/60), mm=m%60; return (h?h+' h ':'')+(mm||!h?mm+' min':'').trim(); }
function recFeeTxt(rec){ if(!rec||!rec.in) return ''; const parts=[]; if(rec.lateMin) parts.push('late '+minTxt(rec.lateMin)); if(rec.earlyMin) parts.push('left '+minTxt(rec.earlyMin)+' early'); return parts.length? parts.join(' · ')+' → − '+lkr(rec.fee) : 'On time ✓'; }
/** Live red box: not checked in after the start time on a working day → money lost so far, every minute. */
function lossBox(d){ const rec=d.rec, L=lateRules(); if(rec&&(rec.in||rec.type==='ABSENT')) return ''; if(d.leaveToday==='FULL') return ''; if(d.today!==localToday()) return '';
 const min=toMin(nowHM())-toMin(L.inCut); if(min<=0) return '';
 return `<div class="loss-box" id="lossBox"><div class="loss-t">⏰ ඔබ තවම check-in වෙලා නෑ</div><div class="loss-amt" id="lossAmt">− ${lkr(lateFee(min))}</div><div class="loss-s" id="lossSub">${fmt12(L.inCut)} ඉඳන් ${minTxt(min)} ක් පරක්කුයි · පැයට ${lkr(L.rate)} (විනාඩියට ගණන් කරලා)${lateFee(min)>=L.cap?' · අද උපරිමය '+lkr(L.cap):''}</div></div>`; }
function lossTick(){ const a=document.getElementById('lossAmt'); if(!a){ if(S.page==='dashboard'&&S.user&&S.user.role==='EMPLOYEE'&&S.d&&!S.d.__error&&S.d.rules&&!document.getElementById('modal').innerHTML&&lossBox(S.d)) render(); return; } const L=lateRules(), min=toMin(nowHM())-toMin(L.inCut); if(min<=0) return; const f=lateFee(min); if(a.dataset.v!==String(f)){ a.dataset.v=String(f); a.textContent='− '+lkr(f); const sub=document.getElementById('lossSub'); if(sub) sub.innerHTML=`${fmt12(L.inCut)} ඉඳන් ${minTxt(min)} ක් පරක්කුයි · පැයට ${lkr(L.rate)} (විනාඩියට ගණන් කරලා)${f>=L.cap?' · අද උපරිමය '+lkr(L.cap):''}`; a.classList.remove('bump'); void a.offsetWidth; a.classList.add('bump'); } }
setInterval(lossTick,1000);
const LOC_NOTE = '<br><br><span style="font-size:13px">📍 Your location will be checked — you must be at the shop.</span>';
async function withLoc(fn){ let loc; try{ loc=await getLoc(); }catch(e){ return toast(e.message,'err'); } return fn(loc); }
function doCheckIn(cut){ const late=toMin(nowHM())>toMin(cut);
 confirmDlg('Check in now?',`Current time: <b>${fmt12(nowHM())}</b>.${late?`<br><br><span class="neg"><b>You are ${minTxt(toMin(nowHM())-toMin(cut))} late</b> — ${lkr(lateFee(toMin(nowHM())-toMin(cut)))} will be deducted.</span>`:''}${LOC_NOTE}`,'Check In',()=>withLoc(async loc=>{ const r=await run('emp.checkIn',{location:loc},'Checked in successfully'); if(r) reload(); })); }
function doCheckOut(cut){ const early=cut!=='17:00' && toMin(nowHM())<toMin(cut);
 confirmDlg('Check out now?',`Current time: <b>${fmt12(nowHM())}</b>.${early?`<br><br><span class="neg"><b>${minTxt(toMin(cut)-toMin(nowHM()))} before ${fmt12(cut)}</b> — about ${lkr(lateFee(toMin(cut)-toMin(nowHM())))} more will be deducted (late + early: at most ${lkr(lateRules().cap)} a day).</span>`:''}${LOC_NOTE}`,'Check Out',()=>withLoc(async loc=>{ const r=await run('emp.checkOut',{location:loc}); if(r){ toast('Checked out — '+recFeeTxt(r),'ok'); reload(); } }),early); }
function leaveCard(b, rules){
 const pct=b.allowance? b.remaining/b.allowance*100 : 0;
 return `<div class="card"><div class="card-h"><h3>Leave — ${ymLabel(b.ym)}</h3>${b.pending?chip('PENDING'):''}</div>
 <div class="row" style="gap:20px;flex-wrap:nowrap"><div class="ring" style="--p:${pct}"><div><div><b>${b.remaining}</b><small>of ${b.allowance} left</small></div></div></div>
 <div style="flex:1;min-width:0"><div class="kv"><span>Monthly allowance</span><b>${b.allowance} days</b></div><div class="kv"><span>Used</span><b>${b.used}</b></div><div class="kv"><span>Pending requests</span><b>${b.pending}</b></div>
 <div class="kv"><span>${b.extra?'Extra leave deduction':'Unused-leave bonus'}</span><b class="${b.extra?'neg':'pos'}">${b.extra?'− '+lkr(b.extra*rules.full):lkr(b.remaining*rules.full)}</b></div></div></div></div>`;
}
function attTable(rows, showEmp){
 if(!rows.length) return `<div class="empty">No attendance records.</div>`;
 return `<div class="tbl-wrap"><table class="tbl resp"><thead><tr><th>Date</th>${showEmp?'<th>Employee</th>':''}<th>Check-In</th><th>Check-Out</th><th>Status</th><th>Admin</th></tr></thead><tbody>
 ${rows.map(r=>`<tr><td data-l="Date"><b>${niceDate(r.date)}</b></td>${showEmp?`<td data-l="Employee">${esc(r.name)}</td>`:''}<td data-l="Check-In">${fmt12(r.in)}</td><td data-l="Check-Out">${fmt12(r.out)}</td><td data-l="Status">${stChip(r)}${r.fee?` <small class="neg" style="white-space:nowrap">− ${lkr(r.fee)}</small>`:''}</td><td data-l="Admin">${confChip(r)||'—'}</td></tr>`).join('')}
 </tbody></table></div>`;
}
function breakdown(p){
 const R=p.rules, neg=x=>x?'− '+lkr(x):lkr(0), bi=p.basicInfo||{};
 const basicSub = bi.type==='JOIN_MONTH' ? `Joining month: ${lkr(bi.monthly)} ÷ ${bi.dim} days × ${bi.paidDays} day(s) (${bi.checkinDays} checked in + ${bi.leaveDays} approved leave)`
  : bi.type==='PROBATION' ? `Probation month ${bi.n} of ${bi.of}` : '';
 const row=(n,label,val,cls,sub)=>`<div class="bd-row"><div><span class="bd-n">${n}</span>${label}${sub?`<small>${sub}</small>`:''}</div><b class="${cls}">${val}</b></div>`;
 const li=(arr,f)=>arr.length?`<ul>${arr.map(f).join('')}</ul>`:'<ul><li>None</li></ul>';
 const extra=new Set([...p.extraFull,...p.extraHalf]);
 return `<div>
 ${row(1,'Basic Salary',lkr(p.basic),'',basicSub)}
 ${row(2,'Full-Day Attendance Deductions',neg(p.absentDed),p.absentDed?'neg':'',`${p.absentDays.length} day(s) × ${lkr(R.full)}`)}
 ${row(3,'Late / Early Deductions',neg(p.halfDed),p.halfDed?'neg':'',`${p.halfDays.length} day(s) · ${lkr(p.lateRate!=null?p.lateRate:200)} per hour, counted by the minute`)}
 ${row(4,'Extra Full-Day Leave Deductions',neg(p.extraFullDed),p.extraFullDed?'neg':'',`${p.extraFull.length} day(s) × ${lkr(R.full)}`)}
 ${row(5,'Extra Half-Day Leave Deductions',neg(p.extraHalfDed),p.extraHalfDed?'neg':'',`${p.extraHalf.length} × ${lkr(R.half)}`)}
 ${row(6,'Unused Leave Bonus','+ '+lkr(p.bonus),'pos',`${p.unused} unused day(s) × ${lkr(R.full)}`)}
 ${row(7,'Other Deductions / Loans',neg(p.loanTotal),p.loanTotal?'neg':'',`${p.loans.length} record(s), deducted in full`)}
 ${p.otPay?row('⏱','Overtime (OT)','+ '+lkr(p.otPay),'pos',`${minTxt(p.otMin)} · ${(p.otList||[]).length} day(s)`):''}
 ${p.perfect?row('⭐','Perfect Attendance Bonus',p.perfectBonus?'+ '+lkr(p.perfectBonus):lkr(0),p.perfectBonus?'pos':'',p.perfect.ok?'Every working day on time 🎉':'Not this month: '+esc((p.perfect.why||[]).join(', '))):''}
 ${p.delivery?row('📦','Delivery Target Bonus',p.deliveryBonus?'+ '+lkr(p.deliveryBonus):lkr(0),p.deliveryBonus?'pos':'',p.delivery.pct==null?'No delivery figures yet':`Delivered ${p.delivery.pct}% · target above ${p.delivery.target}%`):''}
 ${p.carryIn?row('↺','Balance carried from last month',neg(p.carryIn),'neg','Deductions that were more than last month\'s salary'):''}
 <div class="bd-net"><span>8. Net Salary</span><b>${lkr(p.payable)}</b></div>
 ${p.carryOut?`<div class="note err mt">${ic('alert',18)}<span>Deductions are ${lkr(p.carryOut)} more than this month's salary. This balance will be deducted next month.</span></div>`:''}
 <details class="det" open><summary>How this was calculated</summary>
  <h4>Late / early days (${p.halfDays.length})</h4>${p.lateList?li(p.lateList,x=>`<li>${niceDate(x.date)} — ${x.late?'late '+minTxt(x.late):''}${x.late&&x.early?', ':''}${x.early?'left '+minTxt(x.early)+' early':''} → − ${lkr(x.fee)}</li>`):li(p.halfDays,d=>`<li>${niceDate(d)}</li>`)}
  ${p.covered&&p.covered.length?`<h4>Not deducted — already covered by approved leave (${p.covered.length})</h4>${li(p.covered,d=>`<li>${niceDate(d)}</li>`)}`:''}
  <h4>Full-day absences marked by admin (${p.absentDays.length})</h4>${li(p.absentDays,d=>`<li>${niceDate(d)}</li>`)}
  <h4>Approved leave — ${p.used} of ${R.leave} days used, ${p.unused} remaining</h4>${li(p.leaves,l=>`<li>${niceDate(l.date)} — ${l.type==='FULL'?'Full day':'Half day'}${l.long?' (පැය 3කට වඩා පරක්කු වුණා / කලින් ගියා)':''}${extra.has(l.date)?' <b class="neg">(beyond allowance)</b>':''}</li>`)}
  ${bi.type==='JOIN_MONTH'?`<h4>Leave allowance in the joining month</h4><ul><li>Joined ${niceDate(bi.joinDate)}: ${bi.baseLeave} × ${bi.daysLeft} ÷ ${bi.dim} days = ${(bi.baseLeave*bi.daysLeft/bi.dim).toFixed(2)} → rounded down to ${R.leave}</li></ul>`:''}
  <h4>Unused leave bonus</h4><ul><li>${R.leave} − ${p.used} = ${p.unused} day(s) × ${lkr(R.full)} = ${lkr(p.bonus)}</li></ul>
  <h4>Loans / other deductions</h4>${li(p.loans,l=>`<li>${esc(l.id)} · ${niceDate(l.date)} · ${esc(l.reason)} — ${lkr(l.amount)}</li>`)}
  ${p.incomplete.length?`<h4 class="neg">Incomplete days (no check-out)</h4>${li(p.incomplete,d=>`<li>${niceDate(d)}</li>`)}`:''}
 </details></div>`;
}
function printSalary(p){ printDoc(`Salary ${ymLabel(p.ym)} — ${p.name}`, `<p><b>Status:</b> ${esc(p.status)}${p.finalizedAt?' · Finalized '+esc(p.finalizedAt):''}</p>`+breakdown(p)); }
/* ================= EMPLOYEE VIEWS ================= */
const EV = {
 dashboard(){ const d=S.d, rec=d.rec, st=statusOf(rec), R=d.rules, b=d.balance;
  let main, ring='in';
  if(!rec||(!rec.in&&rec.type!=='ABSENT')) main=`<button class="circle-btn in" onclick="doCheckIn('${R.inCut}')">${ic('login',42)}<span>CHECK IN</span></button>`;
  else if(rec.type==='ABSENT'){ ring='bad'; main=`<div class="circle-done bad">${ic('alert',42)}<span>Absent</span></div>`; }
  else if(!rec.out){ ring='out'; main=`<button class="circle-btn out" onclick="doCheckOut('${R.outCut}')">${ic('logout',42)}<span>CHECK OUT</span></button>`; }
  else { ring='done'; main=`<div class="circle-done">${ic('check',46)}<span>${rec.fee?'− '+lkr(rec.fee):'On time'}</span></div>`; }
  const pill = !rec||(!rec.in&&rec.type!=='ABSENT') ? (d.leaveToday==='FULL'?'On leave today':'Not checked in yet') : rec.type==='ABSENT'?'Marked absent' : !rec.out ? 'Checked in at '+fmt12(rec.in) : fmt12(rec.in)+' – '+fmt12(rec.out)+(rec.autoOut?' (auto)':'');
  return `<div class="u10">
  <div class="u10-head"><div><b>${greet()}, ${esc(d.name)}</b><small>${longToday()}</small></div></div>
  ${notifBanner()}
  ${autoOutCards(d.autoOut)}
  ${lossBox(d)}
  <div class="u10-clock" id="clk">${clockNow()}</div>
  <div class="u10-pill">${esc(pill)} ${confChip(rec)}</div>
  <div class="u10-ring ${ring}">${main}</div>
  <div class="u10-rule">${rec&&rec.in?esc(recFeeTxt(rec))+'<br>':''}වැඩට එන්න ${fmt12(R.start||'08:45')} · සහන කාලය ${fmt12(R.inCut)} දක්වා · out ${fmt12(R.outCut)} or later · late/early ${lkr(R.lateRate!=null?R.lateRate:200)} per hour<br>📍 Location is checked — be at the shop</div>
  <div class="u10-stats">
   <a class="u10-stat" onclick="go('leave')"><b style="color:var(--brand)">${b.remaining}</b><span>Leave left of ${b.allowance}</span></a>
   <a class="u10-stat" onclick="go('history')"><b class="${b.extra?'neg':'pos'}">${b.extra?'− '+(b.extra*R.full).toLocaleString('en-US'):'+'+(b.remaining*R.full).toLocaleString('en-US')}</b><span>${b.extra?'Extra leave':'Leave bonus'}</span></a>
   <a class="u10-stat" onclick="go('salary')"><b>${d.latest?Math.round(d.latest.payable).toLocaleString('en-US'):'—'}</b><span>${d.latest?MONTHS[+d.latest.ym.slice(5)-1].slice(0,3)+' salary':'Salary'}</span></a>
  </div>
  <div class="grid g2" style="width:100%">
   <div class="card"><div class="card-h"><h3>Recent Attendance</h3><a class="link" style="font-size:13px" onclick="go('attendance')">See all →</a></div>
    ${d.recent.map(r=>`<div class="list-item"><div class="grow"><b>${niceDate(r.date)}</b><small>${fmt12(r.in)} – ${fmt12(r.out)}${r.autoOut?' (auto)':''}</small></div>${stChip(r)}</div>`).join('')||'<div class="empty">No records yet.</div>'}</div>
   <div class="card"><div class="card-h"><h3>Salary History</h3>${d.latest?chip('FINALIZED'):''}</div>
    ${d.history.length?d.history.map(h=>`<div class="kv" style="cursor:pointer" onclick="S.myYM='${h.ym}';go('salary')"><span>${ymLabel(h.ym)}</span><b>${lkr(h.payable)}</b></div>`).join(''):'<div class="empty">No finalized salary yet.</div>'}</div>
  </div></div>`; },
 attendance(){ const d=S.d, full=d.rows.filter(r=>r.status==='FULL').length, half=d.rows.filter(r=>r.status==='HALF').length;
  return `${autoOutCards((d.rows||[]).filter(r=>r.autoOut&&!r.outConfirmed))}<div class="grid g2 ${(d.rows||[]).some(r=>r.autoOut&&!r.outConfirmed)?'mt':''}">${checkCard(d.today,d.rules)}<div class="grid g4" style="align-content:start">${statCard('check','c-green',full,'Full days')}${statCard('half','c-amber',half,'Late / early days')}${statCard('calendar','c-indigo',d.rows.length,'Days recorded')}</div></div>
  <div class="card mt"><div class="card-h"><h3>My Attendance</h3><select class="input" style="width:auto" onchange="S.myAttYM=this.value;go('attendance')">${monthOptions(S.myAttYM)}</select></div>${attTable(d.rows)}
  <div class="hint">${ic('lock',15)}<span>Attendance cannot be changed after it is submitted. If something is wrong, tell the admin.</span></div></div>`; },
 leave(){ const d=S.d;
  return `<div class="grid g2"><div class="card"><h3 style="margin-bottom:14px">New Leave Request</h3>
  <div class="field"><label for="lvDate">Leave date</label><input type="date" id="lvDate" class="input" min="${d.today}" value="${S.leavePrefill||''}" onchange="clashCheck()"></div>
  <div class="field"><label>Leave type</label><div class="seg"><label><input type="radio" name="lvType" value="FULL" checked><span>Full Day (1)</span></label><label><input type="radio" name="lvType" value="HALF"><span>Half Day (0.5)</span></label></div></div>
  <div class="field" id="lvPartBox" style="display:none"><label>Half day — උදේද හවසද?</label><div class="seg"><label><input type="radio" name="lvPart" value="AM"><span>🌅 උදේ</span></label><label><input type="radio" name="lvPart" value="PM"><span>🌇 හවස</span></label></div></div>
  <div class="field"><label for="lvReason">Reason</label><textarea id="lvReason" class="input" maxlength="300" placeholder="Why do you need leave?"></textarea></div>
  <div id="clash"></div>
  <button class="btn btn-primary btn-block mt" onclick="submitLeave()">${ic('check',18)} Submit Request</button></div>
  ${leaveCard(d.balance,d.rules)}</div>`; },
 history(){ const d=S.d;
  return `<div class="card"><div class="card-h"><h3>My Leave Requests</h3><button class="btn btn-primary btn-sm" onclick="go('leave')">${ic('plus',16)} New request</button></div>
  ${d.rows.length?`<div class="tbl-wrap"><table class="tbl resp"><thead><tr><th>Date</th><th>Type</th><th>Reason</th><th>Status</th></tr></thead><tbody>
  ${d.rows.map(l=>`<tr><td data-l="Date"><b>${niceDate(l.date)}</b></td><td data-l="Type">${l.type==='FULL'?'Full Day':'Half Day'+partLbl(l.part)}</td><td data-l="Reason">${esc(l.reason)}</td><td data-l="Status">${chip(l.status)}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">No leave requests yet.</div>'}</div>
  <div class="mt">${leaveCard(d.balance,d.rules)}</div>`; },
 salary(){ const p=S.d;
  return `<div class="card"><div class="card-h"><div><h3>My Salary — ${ymLabel(p.ym)}</h3><div class="row" style="margin-top:6px">${chip(p.status)}${p.status!=='FINALIZED'?'<span class="muted" style="font-size:12.5px">Estimate — not final yet</span>':''}</div></div>
  <div class="row"><select class="input" style="width:auto" onchange="S.myYM=this.value;go('salary')">${monthOptions(S.myYM)}</select><button class="btn btn-ghost" onclick="printSalary(S.d)">${ic('printer',18)} Print / PDF</button></div></div>
  ${breakdown(p)}</div>`; },
 profile(){ const e=S.d;
  return `<div class="grid g2" style="align-items:start"><div class="card"><div class="row" style="margin-bottom:16px">${avatar(e.name,60)}<div><h2>${esc(e.name)}</h2><span class="muted">Employee · ${esc(e.id)}</span></div></div>
  <div class="kv"><span>Username</span><b>${esc(e.username)}</b></div><div class="kv"><span>Basic salary</span><b>${lkr(e.salary)}</b></div>${e.joinDate?`<div class="kv"><span>Joined</span><b>${niceDate(e.joinDate)}</b></div>${e.probationEnd&&e.probationEnd>=localToday().slice(0,7)?`<div class="kv"><span>From ${ymLabel(nextYMc(e.probationEnd))}</span><b>${lkr(e.regularSalary)}</b></div>`:''}`:''}<div class="kv"><span>Monthly paid leave</span><b>${e.monthlyLeave} days</b></div><div class="kv"><span>Status</span><b>${esc(e.status)}</b></div>
  <div class="note mt">${ic('info',18)}<span>To change your details, please contact the administrator.</span></div></div>
  <div class="card"><h3 style="margin-bottom:12px">Notifications</h3>${notifCardBody()}</div></div>`; },
 password(){ return passwordView(); }
};
function passwordView(){ const must=S.user.mustChange;
 return `<div class="card" style="max-width:460px">${must?`<div class="note warn" style="margin-bottom:14px">${ic('key',18)}<span>Welcome! Please set your own password before using the app.</span></div>`:''}<h3 style="margin-bottom:14px">Change Password</h3>
 <div class="field"><label for="pw0">${must?'Temporary password':'Current password'}</label><input type="password" id="pw0" class="input" autocomplete="current-password"></div>
 <div class="field"><label for="pw1">New password</label><input type="password" id="pw1" class="input" autocomplete="new-password"></div>
 <div class="field"><label for="pw2">Confirm new password</label><input type="password" id="pw2" class="input" autocomplete="new-password"></div>
 <div class="hint" style="margin:0 0 14px">${ic('info',15)}<span>At least 8 characters, with letters and numbers. Do not use your name.</span></div>
 <button class="btn btn-primary btn-block" onclick="changePw()">${ic('key',18)} Update Password</button>
 ${must?`<button class="btn btn-ghost btn-block mt" onclick="logout()">${ic('logout',18)} Logout</button>`:''}</div>`; }
async function clashCheck(){ const d=v('lvDate'), box=document.getElementById('clash'); if(!box) return; box.innerHTML=''; if(!d) return;
 try{ const r=await api('emp.leaveClash',{date:d}); if(r.names.length) box.innerHTML=`<div class="note warn">${ic('alert',18)}<span><b>Heads up:</b> ${r.names.map(esc).join(', ')} already ${r.names.length>1?'have':'has'} a leave request on this date. You can still submit — the admin will decide.</span></div>`; }catch(e){} }
function lvPart(){ return (document.querySelector('input[name=lvPart]:checked')||{}).value||''; }
const partLbl = p => p==='AM'?' (උදේ)':p==='PM'?' (හවස)':'';
function submitLeave(){ const date=v('lvDate'), type=(document.querySelector('input[name=lvType]:checked')||{}).value, reason=v('lvReason'), part=type==='HALF'?lvPart():'';
 if(!date) return toast('Please choose a date.','err'); if(type==='HALF'&&!part) return toast('Half day: උදේද හවසද කියලා තෝරන්න.','err'); if(!reason||reason.trim().length<3) return toast('Please enter a reason.','err');
 confirmDlg('Submit leave request?',`${niceDate(date)} · ${type==='FULL'?'Full Day':'Half Day'+partLbl(part)}`,'Submit',async()=>{ const r=await run('emp.requestLeave',{date,type,reason,part},'Leave request submitted'); if(r) go('history'); }); }
document.addEventListener('change',e=>{ if(e.target&&e.target.name==='lvType'){ const b=document.getElementById('lvPartBox'); if(b) b.style.display=e.target.value==='HALF'?'':'none'; } });
async function changePw(){ const cur=v('pw0'), n1=v('pw1'), n2=v('pw2');
 if(n1!==n2) return toast('New passwords do not match.','err');
 if(n1.length<8||!/[A-Za-z]/.test(n1)||!/\d/.test(n1)) return toast('New password: at least 8 characters, with letters and numbers.','err');
 const r=await run('changePassword',{current:cur,newPassword:n1},'Password updated'); if(!r) return;
 S.user.mustChange=false; saveSession(S.token,S.user); go('dashboard'); }

/* ================= ADMIN VIEWS ================= */
function leaveItem(l){
 return `<div class="list-item" style="align-items:flex-start">${avatar(l.name)}<div class="grow"><b>${esc(l.name)}</b> <span class="muted" style="font-size:13px">· ${niceDate(l.date)} · ${l.type==='FULL'?'Full Day':'Half Day'+partLbl(l.part)}</span>
 <small>${esc(l.reason)}</small>${l.clash&&l.clash.length?`<div class="chip c-amber" style="margin-top:6px">${ic('alert',13)} Same date: ${l.clash.map(esc).join(', ')}</div>`:''}
 ${l.status==='PENDING'?`<div class="row" style="margin-top:8px;gap:6px"><button class="btn btn-green btn-sm" onclick="decide('${esc(l.id)}','APPROVED','${esc(l.name)}','${l.date}','${l.type}')">${ic('check',15)} Approve</button><button class="btn btn-red btn-sm" onclick="decide('${esc(l.id)}','REJECTED','${esc(l.name)}','${l.date}','${l.type}')">${ic('x',15)} Reject</button></div>`
 :`<small>${l.decidedBy?'By '+esc(l.decidedBy)+' · '+esc(l.decidedAt):''}</small>`}</div>${l.status!=='PENDING'?chip(l.status):''}</div>`;
}
function decide(id,status,name,date,type){
 confirmDlg(status==='APPROVED'?'Approve leave?':'Reject leave?',`${name} · ${niceDate(date)} · ${type==='FULL'?'Full Day':'Half Day'}`,status==='APPROVED'?'Approve':'Reject',async()=>{ if(await run('adm.decideLeave',{id,status},'Leave '+status.toLowerCase())) reload(); },status==='REJECTED'); }
const AV = {
 dashboard(){ const d=S.d, R=d.rules;
  return `<div class="hero"><div class="hero-top"><div><small>${greet()},</small><h2>Administrator</h2><p>${longToday()}</p></div><div class="clock" id="clk">${clockNow()}</div></div></div>
  <div class="mt">${notifBanner()}</div>
  ${!d.shopSet?`<div class="note err mt" style="cursor:pointer" onclick="go('settings')">${ic('alert',18)}<span><b>Shop location is not set</b> — employees can check in from anywhere. <span class="link">Set it in Settings →</span></span></div>`:''}
  <div class="grid g4 mt">
   ${statCard('users','c-indigo',d.totalEmployees,'Total Employees')}
   ${statCard('check','c-green',d.present+' / '+d.totalEmployees,'Present Today')}
   ${statCard('half','c-amber',d.halfToday,'Late / Early Today')}
   ${statCard('bell','c-red',d.toConfirm,'Attendance to Confirm')}
   ${statCard('calendar','c-violet',d.pendingLeaveCount,'Pending Leave Requests')}
   ${statCard('calcheck','c-teal',d.approvedThisMonth,'Approved Leaves (month)')}
   ${statCard('coins','c-amber',lkr(d.outstandingLoans.total),d.outstandingLoans.count+' Outstanding Loan(s)')}
   <a onclick="go('advances')" style="display:contents">${statCard('send','c-violet',d.pendingAdvances,'Advance Requests')}</a>
   ${statCard('wallet','c-blue',lkr(d.payrollEstimate),'Payroll — '+ymLabel(d.ym))}
  </div>
  <div class="grid g2 mt">
   <div class="card"><div class="card-h"><h3>Today's Attendance</h3><button class="btn btn-ghost btn-sm" onclick="S.attDate='${d.today}';go('attendance')">Manage →</button></div>
    ${d.todayList.map(x=>`<div class="list-item">${avatar(x.name)}<div class="grid" style="gap:0;flex:1;min-width:0"><b>${esc(x.name)}</b><small class="muted">${x.rec&&x.rec.in?fmt12(x.rec.in)+' – '+fmt12(x.rec.out):x.leave?'On leave ('+(x.leave==='FULL'?'full':'half')+' day)':'Not checked in'}</small></div>${chip(statusOf(x.rec))}</div>`).join('')||'<div class="empty">No employees.</div>'}</div>
   <div class="card"><div class="card-h"><h3>Pending Leave Requests</h3><button class="btn btn-ghost btn-sm" onclick="S.leaveTab='PENDING';go('leaves')">All →</button></div>
    ${d.pendingLeaves.length?d.pendingLeaves.map(leaveItem).join(''):'<div class="empty">No pending requests 🎉</div>'}</div>
   <div class="card"><div class="card-h"><h3>Salary Overview — ${ymLabel(d.ym)}</h3><button class="btn btn-ghost btn-sm" onclick="S.salYM='${d.ym}';go('salary')">Open →</button></div>
    ${d.overview.map(p=>`<div class="kv"><span>${esc(p.name)} ${p.status==='FINALIZED'?chip('FINALIZED'):''}</span><b>${lkr(p.payable)}</b></div>`).join('')}
    <div class="hint">${ic('info',15)}<span>Estimates until each salary is finalized.</span></div></div>
   <div class="card"><div class="card-h"><h3>Recent Activity</h3><button class="btn btn-ghost btn-sm" onclick="S.actOpen=!S.actOpen;render()">${S.actOpen?'Hide ↑':'බලන්න ↓'}</button></div>
    ${!S.actOpen?'':(d.activity.map(a=>`<div class="list-item"><div class="bub c-slate" style="width:34px;height:34px">${ic('activity',16)}</div><div class="grow"><b style="font-size:14px">${esc(a.action.replace(/_/g,' '))}${a.details?' · '+esc(a.details):''}</b><small>${esc(a.who)} · ${esc(a.t)}</small></div></div>`).join('')||'<div class="empty">No activity yet.</div>')}</div>
  </div>`; },

 attendance(){ const d=S.d, date=d.date, today=localToday();
  const pendIds=d.list.filter(x=>x.rec&&x.rec.confirm!=='CONFIRMED'&&(x.rec.status==='FULL'||x.rec.status==='HALF')).map(x=>x.rec.id);
  return `<div class="card"><div class="card-h"><div class="row"><input type="date" class="input" style="width:auto" value="${date}" max="${today}" onchange="S.attDate=this.value;go('attendance')"><span class="muted">${niceDate(date)}</span></div>
   ${pendIds.length?`<button class="btn btn-green" onclick="confirmAll(${JSON.stringify(pendIds).replace(/"/g,'&quot;')})">${ic('check',18)} Confirm all (${pendIds.length})</button>`:''}</div>
   ${d.pendingDates.length?`<div class="note warn" style="margin-bottom:14px">${ic('alert',18)}<span>Other days need confirmation or correction: ${d.pendingDates.map(x=>`<a class="link" onclick="S.attDate='${x}';go('attendance')">${shortDate(x)}</a>`).join(', ')}</span></div>`:''}
   <div class="tbl-wrap"><table class="tbl resp"><thead><tr><th>Employee</th><th>Check-In</th><th>Check-Out</th><th>Status</th><th>Admin</th><th class="right">Actions</th></tr></thead><tbody>
   ${d.list.map(x=>{ const r=x.rec, can=!x.locked; return `<tr><td data-l="Employee"><div class="row">${avatar(x.name)}<div><b>${esc(x.name)}</b>${x.leave?`<div class="muted" style="font-size:12px">Approved leave (${x.leave==='FULL'?'full':'half'})</div>`:''}</div></div></td>
    <td data-l="Check-In">${fmt12(r&&r.in)}${r&&r.inLoc?`<div class="muted" style="font-size:11.5px">📍 ${esc(r.inLoc.split('· ')[1]||r.inLoc)}</div>`:''}</td><td data-l="Check-Out">${fmt12(r&&r.out)}${r&&r.autoOut?`<div style="font-size:11.5px;font-weight:700;color:${r.outConfirmed==='EDITED'||/^REQ /.test(r.outConfirmed)?'#b45309':r.outConfirmed?'#15803d':'#b91c1c'}">Auto · ${/^REQ /.test(r.outConfirmed)?'employee says '+fmt12(r.outConfirmed.slice(4))+' — waiting for you':r.outConfirmed==='EDITED'?'time changed':r.outConfirmed?'employee confirmed':'waiting for employee'}</div>`:''}${r&&r.outLoc&&!r.autoOut?`<div class="muted" style="font-size:11.5px">📍 ${esc(r.outLoc.split('· ')[1]||r.outLoc)}</div>`:''}</td><td data-l="Status">${chip(statusOf(r))}${r&&r.fee?`<div class="neg" style="font-size:12px;font-weight:700">${esc(recFeeTxt(r))}</div>`:''}</td><td data-l="Admin">${confChip(r)||'—'}</td>
    <td data-l="Actions" class="right"><div class="row" style="justify-content:flex-end;gap:6px">
    ${!can?`<span class="chip c-slate">${ic('lock',12)} Salary finalized</span>`:`
    ${r&&r.confirm!=='CONFIRMED'&&(r.status==='FULL'||r.status==='HALF')?`<button class="btn btn-green btn-sm" onclick="confirmIds(['${esc(r.id)}'])">${ic('check',15)} Confirm</button>`:''}
    <button class="btn btn-ghost btn-sm" onclick="editAtt('${esc(x.empId)}','${esc(x.name)}','${r&&r.in||''}','${r&&r.out||''}','${date}')">${ic('edit',15)} Correct</button>
    ${!r&&!x.leave&&date<today?`<button class="btn btn-red btn-sm" onclick="absent('${esc(x.empId)}','${esc(x.name)}','${date}')">Absent</button>`:''}`}</div></td></tr>`; }).join('')}
   </tbody></table></div>
   <div class="hint">${ic('lock',15)}<span>Employees cannot edit attendance. Every correction is logged with old and new values. "Absent" deducts ${lkr(d.rules.full)} — use it only when you decide to.</span></div></div>
  <div class="card mt"><div class="card-h"><h3>Correction Log</h3></div>
   ${d.corrections.length?`<div class="tbl-wrap"><table class="tbl resp"><thead><tr><th>When</th><th>Admin</th><th>Employee</th><th>Day</th><th>Old</th><th>New</th><th>Reason</th></tr></thead><tbody>
   ${d.corrections.map(c=>`<tr><td data-l="When">${esc(c.t)}</td><td data-l="Admin">${esc(c.admin)}</td><td data-l="Employee">${esc(c.name)}</td><td data-l="Day">${shortDate(c.date)}</td><td data-l="Old">${esc(c.old)}</td><td data-l="New"><b>${esc(c.nw)}</b></td><td data-l="Reason">${esc(c.reason)}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">No corrections yet.</div>'}</div>`; },

 leaves(){ const d=S.d, t=S.leaveTab;
  return `<div class="tabs">${['PENDING','APPROVED','REJECTED','ALL'].map(k=>`<a class="${t===k?'on':''}" onclick="S.leaveTab='${k}';go('leaves')">${k==='ALL'?'All':ST[k][0]}${k==='PENDING'&&d.pending?' ('+d.pending+')':''}</a>`).join('')}</div>
  <div class="card mt">${d.rows.length?d.rows.map(leaveItem).join(''):'<div class="empty">Nothing here.</div>'}</div>`; },

 balances(){ const d=S.d;
  return `<div class="card"><div class="card-h"><h3>Leave Balances</h3><select class="input" style="width:auto" onchange="S.balYM=this.value;go('balances')">${monthOptions(S.balYM)}</select></div>
  <div class="tbl-wrap"><table class="tbl resp"><thead><tr><th>Employee</th><th class="num">Allowance</th><th class="num">Used</th><th class="num">Remaining</th><th class="num">Pending</th><th class="num">Bonus / Deduction</th></tr></thead><tbody>
  ${d.rows.map(b=>`<tr><td data-l="Employee"><div class="row">${avatar(b.name)}<b>${esc(b.name)}</b></div></td><td data-l="Allowance" class="num">${b.allowance}</td><td data-l="Used" class="num">${b.used}</td><td data-l="Remaining" class="num"><b>${b.remaining}</b></td><td data-l="Pending" class="num">${b.pending}</td>
   <td data-l="Bonus / Deduction" class="num"><b class="${b.extra?'neg':'pos'}">${b.extra?'− '+lkr(b.extra*d.rules.full):'+ '+lkr(b.remaining*d.rules.full)}</b></td></tr>`).join('')}</tbody></table></div>
  <div class="hint">${ic('info',15)}<span>Only APPROVED leave is counted. Leave resets to ${d.rules.leave} days every month.</span></div></div>`; },

 salary(){ const d=S.d, p=d.payroll;
  if(!p) return `<div class="card empty">No employees yet.</div>`;
  S.salEmp=p.empId; const fin=p.status==='FINALIZED', notOver=d.ym===d.currentYM;
  return `<div class="grid g2" style="align-items:start">
  <div class="card"><div class="card-h"><div><h3>${esc(p.name)} — ${ymLabel(d.ym)}</h3><div class="row" style="margin-top:6px">${chip(p.status)}${fin?`<span class="muted" style="font-size:12.5px">v${p.version} · ${esc(p.finalizedAt)}</span>`:''}</div></div></div>
   <div class="row" style="margin-bottom:12px"><select class="input" style="flex:1;min-width:130px" onchange="S.salEmp=this.value;go('salary')">${d.list.map(e=>`<option value="${esc(e.empId)}" ${e.empId===p.empId?'selected':''}>${esc(e.name)}</option>`).join('')}</select>
   <select class="input" style="flex:1;min-width:150px" onchange="S.salYM=this.value;go('salary')">${monthOptions(S.salYM)}</select></div>
   ${!fin&&(p.notReady.length||p.incomplete.length)?`<div class="note warn" style="margin-bottom:12px">${ic('alert',18)}<span>${p.notReady.length?p.notReady.length+' attendance record(s) need confirmation. ':''}${p.incomplete.length?p.incomplete.length+' incomplete day(s) need correction. ':''}Finalizing is blocked until these are fixed. <a class="link" onclick="S.attDate='${(p.incomplete[0]||p.notReady[0])}';go('attendance')">Open attendance →</a></span></div>`:''}
   ${breakdown(p)}
   ${!fin&&d.check&&d.check.required?checkNote(d.check):''}
   <div class="row mt">${fin?`<button class="btn btn-ghost" onclick="reopenPay('${esc(p.empId)}','${d.ym}','${esc(p.name)}')">Reopen</button>`:d.check&&d.check.required&&d.check.status!=='OK'?`<button class="btn btn-ghost" disabled>${ic('lock',18)} Finalize — ${esc(d.check.who)} OK කරන්න ඕන</button>`:`<button class="btn btn-primary" onclick="finalizePay('${esc(p.empId)}','${d.ym}','${esc(p.name)}',${p.payable},${p.loans.length},${notOver})">${ic('lock',18)} Finalize</button>`}
   <button class="btn btn-ghost" onclick="printSalary(S.d.payroll)">${ic('printer',18)} Print / PDF</button>
   <button class="btn btn-green" onclick="sendWhatsApp()">${ic('whatsapp',18)} WhatsApp</button></div></div>
  <div><div class="card"><div class="card-h"><h3>Outstanding loans — ${ymLabel(d.ym)}</h3></div>
   ${d.outstanding.length?d.outstanding.map(l=>`<div class="list-item"><div class="bub c-amber" style="width:36px;height:36px">${ic('coins',17)}</div><div class="grow"><b>${esc(l.name)} · ${lkr(l.amount)}</b><small>${esc(l.id)} · ${niceDate(l.date)} · ${esc(l.reason)}</small></div>${chip('OUTSTANDING')}</div>`).join(''):'<div class="empty">No outstanding loans for this month.</div>'}</div>
   <div class="card mt"><div class="card-h"><h3>Payroll — all employees</h3><button class="btn btn-ghost btn-sm" onclick="exportReport('payroll','xlsx')">${ic('download',15)} Excel</button></div>
   <div class="tbl-wrap"><table class="tbl"><tbody>${d.list.map(e=>`<tr style="cursor:pointer" onclick="S.salEmp='${esc(e.empId)}';go('salary')"><td><b>${esc(e.name)}</b>${e.notReady&&e.status!=='FINALIZED'?`<div class="muted" style="font-size:12px">${e.notReady} to fix</div>`:''}</td><td>${chip(e.status)}</td><td class="num"><b>${lkr(e.payable)}</b></td></tr>`).join('')}</tbody></table></div>
   <div class="hint">${ic('info',15)}<span>Total: <b>${lkr(d.list.reduce((s,e)=>s+e.payable,0))}</b></span></div></div></div>
  </div>`; },

 employees(){ const d=S.d;
  return `<div class="card"><div class="card-h"><div class="inp-ic" style="flex:1;min-width:200px;max-width:360px">${ic('search',18)}<input placeholder="Search employees…" oninput="filterRows(this.value,'empTbl')"></div>
  <button class="btn btn-primary" onclick="editEmp()">${ic('plus',18)} Add Employee</button></div>
  <div class="tbl-wrap"><table class="tbl resp" id="empTbl"><thead><tr><th>Employee</th><th>Username</th><th class="num">Basic Salary</th><th>Status</th><th class="right">Actions</th></tr></thead><tbody>
  ${d.rows.map(e=>`<tr data-s="${esc(e.name)}"><td data-l="Employee"><div class="row">${avatar(e.name)}<div><b>${esc(e.name)}</b><div class="muted" style="font-size:12px">${esc(e.id)}${e.mustChange?' · temp password':''}</div></div></div></td><td data-l="Username">${esc(e.username)}${e.phone?`<div class="muted" style="font-size:12px">${ic('whatsapp',12)} +${esc(e.phone)}</div>`:''}</td><td data-l="Basic Salary" class="num"><b>${lkr(e.salary)}</b>${e.joinDate?`<div class="muted" style="font-size:12px">${e.probationEnd&&e.probationEnd>=localToday().slice(0,7)?`Probation to ${ymLabel(e.probationEnd)}, then ${lkr(e.regularSalary)}`:`Joined ${niceDate(e.joinDate)}`}</div>`:''}</td><td data-l="Status">${chip(e.status)}</td>  <td data-l="Actions" class="right"><div class="row" style="justify-content:flex-end;gap:6px"><button class="btn btn-ghost btn-sm" onclick="editEmp('${esc(e.id)}')">${ic('edit',15)} Edit</button><button class="btn btn-ghost btn-sm" onclick="resetPw('${esc(e.id)}','${esc(e.name)}')">${ic('key',15)} Reset password</button></div></td></tr>`).join('')}
  </tbody></table></div><div class="hint">${ic('lock',15)}<span>Passwords are never shown. Employees are deactivated, never deleted, so their history stays safe.</span></div></div>`; },

 loans(){ const d=S.d, today=localToday();
  return `<div class="grid g2" style="align-items:start"><div class="card"><h3 style="margin-bottom:14px">Record Loan / Advance</h3>
   <div class="field"><label for="lnEmp">Employee</label><select id="lnEmp" class="input"><option value="">Select…</option>${d.employees.filter(e=>e.active).map(e=>`<option value="${esc(e.id)}">${esc(e.name)}</option>`).join('')}</select></div>
   <div class="grid" style="grid-template-columns:1fr 1fr;gap:12px"><div class="field"><label for="lnAmt">Amount (LKR)</label><input id="lnAmt" type="number" min="1" step="1" class="input" inputmode="numeric"></div><div class="field"><label for="lnDate">Date</label><input id="lnDate" type="date" class="input" value="${today}" max="${today}"></div></div>
   <div class="field"><label for="lnReason">Reason / Description</label><input id="lnReason" class="input" maxlength="120"></div>
   <div class="field"><label for="lnNotes">Notes (optional)</label><textarea id="lnNotes" class="input" maxlength="300" style="min-height:60px"></textarea></div>
   <div class="note warn" style="margin-bottom:12px">${ic('info',18)}<span>The <b>full amount</b> is deducted from the salary of the <b>same month</b> as the loan date — no instalments.</span></div>
   <button class="btn btn-primary btn-block" onclick="addLoan()">${ic('plus',18)} Save Loan</button></div>
  <div class="card"><div class="card-h"><h3>Loan History</h3><select class="input" style="width:auto" onchange="S.loanEmp=this.value;go('loans')"><option value="">All employees</option>${d.employees.map(e=>`<option value="${esc(e.id)}" ${S.loanEmp===e.id?'selected':''}>${esc(e.name)}</option>`).join('')}</select></div>
   ${d.rows.length?d.rows.map(l=>`<div class="list-item"><div class="bub ${l.status==='OUTSTANDING'?'c-amber':l.status==='DEDUCTED'?'c-green':'c-slate'}" style="width:38px;height:38px">${ic('coins',18)}</div><div class="grow"><b>${esc(l.name)} · ${lkr(l.amount)}</b><small>${esc(l.id)} · ${niceDate(l.date)} · ${esc(l.reason)}${l.payrollId?' · '+esc(l.payrollId):''}</small>${l.notes?`<small>${esc(l.notes)}</small>`:''}</div>
   <div style="text-align:right">${chip(l.status)}${l.status==='OUTSTANDING'?`<div><a class="link" style="font-size:12px" onclick="cancelLoan('${esc(l.id)}')">Cancel</a></div>`:''}</div></div>`).join(''):'<div class="empty">No loans recorded.</div>'}</div></div>`; },

 reports(){ const d=S.d;
  const R=(icon,cls,type,title,desc)=>`<div class="card"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><div class="bub ${cls}">${ic(icon,22)}</div><div style="flex:1"><h3>${title}</h3><p class="muted" style="font-size:13.5px">${desc}</p></div></div>
   <div class="row mt"><button class="btn btn-ghost btn-sm" onclick="exportReport('${type}','xlsx')">${ic('download',15)} Excel</button><button class="btn btn-ghost btn-sm" onclick="exportReport('${type}','csv')">${ic('download',15)} CSV</button><button class="btn btn-ghost btn-sm" onclick="exportReport('${type}','pdf')">${ic('printer',15)} PDF</button></div></div>`;
  return `<div class="card"><div class="card-h"><h3>Monthly Reports</h3><div class="row"><select class="input" style="width:auto" onchange="S.repYM=this.value">${monthOptions(S.repYM)}</select>
   <select class="input" style="width:auto" onchange="S.repEmp=this.value"><option value="">All employees</option>${d.rows.map(e=>`<option value="${esc(e.id)}" ${S.repEmp===e.id?'selected':''}>${esc(e.name)}</option>`).join('')}</select></div></div>
   <p class="muted" style="font-size:13.5px">Choose a month (and optionally one employee), then download. PDF opens the print window — choose "Save as PDF".</p></div>
  <div class="grid g2 mt">
   ${R('calcheck','c-green','attendance','Attendance','Every check-in / check-out with status')}
   ${R('wallet','c-blue','payroll','Monthly Payroll / Individual Salary','Full salary breakdown')}
   ${R('calendar','c-violet','leaves','Leave History','All leave requests and decisions')}
   ${R('pie','c-teal','balances','Leave Balances','Allowance, used, remaining, bonus')}
   ${R('coins','c-amber','loans','Loan History','All loans with deduction status (all months)')}
   ${R('alert','c-red','outstanding','Outstanding Loans','Loans not yet deducted')}
  </div>`; },

 settings(){ const d=S.d;
  return `<div class="grid g2" style="align-items:start">
  <div class="card"><h3 style="margin-bottom:6px">Rules & Reminders</h3><p class="muted" style="font-size:13px;margin-bottom:8px">Changes are logged. Rate changes affect salaries that are not finalized yet.</p>
   ${d.settings.filter(s=>s.editable&&!/^SHOP_L/.test(s.key)).map(s=>`<div class="set-row"><div><b style="font-size:14px">${esc(s.key.replace(/_/g,' '))}</b><small>${esc(s.description)}</small></div>${s.key==='FESTIVAL_THEMES'?`<select class="input inp-sm" data-key="FESTIVAL_THEMES"><option value="ON" ${s.value!=='OFF'?'selected':''}>ON</option><option value="OFF" ${s.value==='OFF'?'selected':''}>OFF</option></select>`:`<input class="input inp-sm" data-key="${esc(s.key)}" value="${esc(s.value)}" ${s.key==='VESAK_DATE'?'type="date"':/CUTOFF|REMIND|_TIME$|AUTO_CHECKOUT/.test(s.key)?'type="time"':s.key==='SALARY_OPTIONS'?'type="text" inputmode="numeric"':s.key==='REPORT_EMAIL'?'type="email" style="grid-column:1/-1"':/APP_URL|FIREBASE/.test(s.key)?'type="text" style="grid-column:1/-1"':'type="number" min="0" step="1"'}>`}</div>`).join('')}
   <button class="btn btn-primary btn-block mt" onclick="saveSettings()">${ic('check',18)} Save Settings</button></div>
  <div>${shopCard(d)}<div class="card mt"><h3 style="margin-bottom:10px">Notifications &amp; E-mail</h3>
   <div class="kv"><span>System e-mails go to</span><b>${esc(d.email||'— not set —')}</b></div>
   <div class="kv"><span>Phone notifications (app closed)</span><b>${d.push.configured&&fbOn()?'On (Firebase)':'In-app only'}</b></div>
   ${d.push.configured&&!fbOn()?`<div class="note warn mt">${ic('alert',18)}<span>FIREBASE PROJECT ID is set, but the Firebase keys are missing in <b>config.js</b>.</span></div>`:''}
   <button class="btn btn-ghost btn-block mt" onclick="enablePush()">${ic('bell',18)} Turn on notifications on this device</button></div>
   <div class="card mt"><h3 style="margin-bottom:10px">Activity Log</h3><p class="muted" style="font-size:13.5px">Every login, change, approval and payroll action is recorded.</p><button class="btn btn-ghost mt" onclick="showActivity()">${ic('activity',18)} View activity log</button></div></div>
  </div>`; }
};

function shopCard(d){ const g=k=>(d.settings.find(s=>s.key===k)||{}).value||''; const lat=g('SHOP_LAT'), lng=g('SHOP_LNG'), rad=g('SHOP_RADIUS_M');
 return `<div class="card"><h3 style="margin-bottom:10px">📍 Shop Location</h3>
 ${lat&&lng?`<div class="note ok">${ic('check',18)}<span>Set: <a class="link" href="${mapLink(lat,lng)}" target="_blank" rel="noopener">${esc(lat)}, ${esc(lng)}</a> · check-in allowed within <b>${esc(rad)} m</b>.</span></div>`
 :`<div class="note err">${ic('alert',18)}<span>Not set — employees can check in from anywhere.</span></div>`}
 <p class="muted" style="font-size:13px;margin-top:10px">Stand <b>inside the shop</b> with this phone (GPS on), then tap the button.</p>
 <button class="btn btn-primary btn-block mt" onclick="setShopHere()">${ic('phone',18)} Use my current location as the shop</button></div>`; }
function setShopHere(){ withLoc(loc=>confirmDlg('Set shop location here?',`<a class="link" href="${mapLink(loc.lat,loc.lng)}" target="_blank" rel="noopener">${loc.lat.toFixed(6)}, ${loc.lng.toFixed(6)}</a> (accuracy ±${loc.acc} m)<br><br>Open the map link to check it is your shop.`,'Save',async()=>{ if(await run('adm.setShopLocation',{location:loc},'Shop location saved')) reload(); })); }

/* ---------------- admin actions ---------------- */
function confirmIds(ids){ run('adm.confirm',{ids}).then(r=>{ if(r){ toast(r.confirmed+' record(s) confirmed','ok'); S.counts.att=Math.max(0,S.counts.att-r.confirmed); reload(); } }); }
function confirmAll(ids){ confirmDlg('Confirm all?',`Confirm ${ids.length} attendance record(s) for ${niceDate(S.attDate)}?`,'Confirm all',()=>confirmIds(ids)); }
function editAtt(empId,name,inT,outT,date){
 modal(`<h3>Correct attendance</h3><p class="muted" style="margin-bottom:14px">${name} · ${niceDate(date)}</p>
 <div class="grid" style="grid-template-columns:1fr 1fr;gap:12px"><div class="field"><label for="cIn">Check-in</label><input type="time" id="cIn" class="input" value="${inT}"></div><div class="field"><label for="cOut">Check-out</label><input type="time" id="cOut" class="input" value="${outT}"></div></div>
 <div class="field"><label for="cWhy">Reason (required — saved in the log)</label><input id="cWhy" class="input" maxlength="200" placeholder="e.g. Forgot to check out"></div>
 <p class="muted" style="font-size:12.5px">Leave both times empty to remove an absence mark (no deduction).</p>
 <div class="acts"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="saveCorr('${empId}','${date}')">Save correction</button></div>`); }
async function saveCorr(empId,date){ const r=await run('adm.correct',{empId,date,checkIn:v('cIn'),checkOut:v('cOut'),reason:v('cWhy')},'Correction saved and logged'); if(r){ closeModal(); reload(); } }
function absent(empId,name,date){ confirmDlg('Mark absent with deduction?',`${name} · ${niceDate(date)}<br><br><b class="neg">A full-day deduction will be applied.</b>`,'Mark absent',async()=>{ if(await run('adm.markAbsent',{empId,date},'Marked absent')) reload(); },true); }
function finalizePay(empId,ym,name,payable,loans,notOver){
 confirmDlg('Finalize salary?',`${name} · ${ymLabel(ym)}<br>Net salary: <b>${lkr(payable)}</b><br><br>${loans?loans+' loan(s) will be marked DEDUCTED.':'No loans this month.'}${notOver?'<br><br><span class="neg"><b>Note:</b> this month is not over yet. Days after today cannot be changed once finalized.</span>':''}`,'Finalize',async()=>{ if(await run('adm.finalize',{empId,ym},'Salary finalized')) reload(); }); }
function reopenPay(empId,ym,name){
 modal(`<h3>Reopen salary?</h3><p class="muted">${name} · ${ymLabel(ym)}. Its loans go back to OUTSTANDING so nothing is deducted twice. This is logged.</p>
 <div class="field mt"><label for="roWhy">Reason (required)</label><input id="roWhy" class="input" maxlength="200"></div>
 <div class="acts"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-red solid" onclick="doReopen('${empId}','${ym}')">Reopen</button></div>`); }
async function doReopen(empId,ym){ if(await run('adm.reopen',{empId,ym,reason:v('roWhy')},'Salary reopened')){ closeModal(); reload(); } }
function editEmp(id){
 const d=S.d, e=id?d.rows.find(x=>x.id===id):null, prob=lkr(d.probationSalary), months=d.probationMonths;
 const optSel=(cur)=>`<input id="eReg" type="number" min="1" step="1" class="input" inputmode="numeric" value="${Number(cur)||''}" placeholder="LKR">`;
 const probSel=(cur)=>`<input id="eProb" type="number" min="1" step="1" class="input" inputmode="numeric" value="${Number(cur)||''}" placeholder="LKR">`;
 let salaryField;
 if(!e) salaryField=`<div class="field"><label for="eJoin">Join date</label><input id="eJoin" type="date" class="input" value="${d.today}"></div>
  <div class="field"><label for="eProb">Basic salary — first ${months} months</label>${probSel(d.probationSalary)}</div>
  <div class="field"><label for="eReg">Basic salary after ${months} months</label>${optSel(d.options[0])}</div>
  <div class="note">${ic('info',18)}<span>Joined on the 1st → that month is month 1. Joined later in the month → that month is paid ${prob} ÷ days in month × days worked or on approved leave, and the ${months} months start from the next month.</span></div>`;
 else if(e.joinDate) salaryField=`<div class="kv"><span>Joined</span><b>${niceDate(e.joinDate)}</b></div><div class="field mt"><label for="eProb">Basic salary — first ${months} months</label>${probSel(e.probationSalary)}</div>
  <div class="field"><label for="eReg">Basic salary after probation${e.probationEnd?' (from '+ymLabel(nextYMc(e.probationEnd))+')':''}</label>${optSel(e.regularSalary)}</div>`;
 else salaryField=`<div class="field"><label for="eSal">Basic salary (LKR)</label><input id="eSal" type="number" min="1" step="1" class="input" value="${e.salary}" inputmode="numeric"></div>`;
 modal(`<h3>${e?'Edit employee':'Add employee'}</h3>
 <div class="field mt"><label for="eName">Name (also the username)</label><input id="eName" class="input" value="${e?esc(e.name):''}" ${e?'disabled':''} style="text-transform:uppercase" maxlength="30"></div>
 ${salaryField}
 <div class="field"><label for="ePhone">WhatsApp number (for payslips)</label><input id="ePhone" class="input" inputmode="tel" placeholder="07X XXX XXXX" value="${e&&e.phone?'0'+esc(e.phone.slice(2)):''}"></div>
 ${e?`<div class="field"><label for="eAct">Status</label><select id="eAct" class="input"><option value="ACTIVE" ${e.status==='ACTIVE'?'selected':''}>Active</option><option value="INACTIVE" ${e.status==='INACTIVE'?'selected':''}>Inactive (cannot log in)</option></select></div>`:`<div class="note mt">${ic('key',18)}<span>A temporary password will be shown once. The employee must change it at first login.</span></div>`}
 <div class="acts"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="saveEmp('${e?esc(e.id):''}')">Save</button></div>`); }
const nextYMc = ym => { const y=+ym.slice(0,4), m=+ym.slice(5); return m===12 ? (y+1)+'-01' : y+'-'+pad(m+1); };
async function saveEmp(id){ const r=await run('adm.saveEmployee',{id:id||null,name:(v('eName')||'').trim().toUpperCase(),salary:Number(v('eSal')),regularSalary:Number(v('eReg')),joinDate:v('eJoin'),phone:v('ePhone'),status:id?v('eAct'):'ACTIVE'},'Employee saved'); if(!r) return;
 if(r.tempPassword) showTemp(r.username,r.tempPassword); else closeModal(); reload(); }
function showTemp(user,pw){ modal(`<h3>Temporary password</h3><p class="muted">Give this to <b>${esc(user)}</b>. It is shown only once.</p><div class="kv mt"><span>Username</span><b>${esc(user)}</b></div><div class="pw-box">${esc(pw)}</div><div class="acts"><button class="btn btn-primary" onclick="closeModal()">Done</button></div>`); }
function resetPw(id,name){ confirmDlg('Reset password?',`A new temporary password will be created for <b>${name}</b>. Their current logins will end.`,'Reset',async()=>{ const r=await run('adm.resetPassword',{id}); if(r) showTemp(r.username,r.tempPassword); }); }
function addLoan(){ const d={empId:v('lnEmp'),amount:Number(v('lnAmt')),date:v('lnDate'),reason:v('lnReason'),notes:v('lnNotes')};
 if(!d.empId||!(d.amount>0)||!d.date||!d.reason) return toast('Choose an employee and enter amount, date and reason.','err');
 const name=document.querySelector('#lnEmp option:checked').textContent;
 confirmDlg('Save loan?',`${esc(name)} · <b>${lkr(d.amount)}</b> · ${niceDate(d.date)}<br>The full amount will be deducted from the ${ymLabel(d.date.slice(0,7))} salary.`,'Save',async()=>{ const r=await run('adm.addLoan',d); if(r){ toast('Loan '+r.id+' saved','ok'); reload(); } }); }
function cancelLoan(id){ modal(`<h3>Cancel loan ${esc(id)}?</h3><p class="muted">Use this only if the loan was entered by mistake. It stays in the history as CANCELLED.</p><div class="field mt"><label for="clWhy">Reason (required)</label><input id="clWhy" class="input" maxlength="200"></div>
 <div class="acts"><button class="btn btn-ghost" onclick="closeModal()">Back</button><button class="btn btn-red solid" onclick="doCancelLoan('${esc(id)}')">Cancel loan</button></div>`); }
async function doCancelLoan(id){ if(await run('adm.cancelLoan',{id,reason:v('clWhy')},'Loan cancelled')){ closeModal(); reload(); } }
async function exportReport(type,fmt){
 const ym = S.page==='salary' ? S.salYM : S.repYM, empId = S.page==='salary' ? '' : S.repEmp;
 const r=await run('adm.report',{type,ym,empId}); if(!r) return;
 const name=fileName(r.title);
 try{
  if(fmt==='csv'){ dlCSV(name,r.head,r.rows); toast('Downloaded '+name+'.csv','ok'); }
  else if(fmt==='xlsx'){ await dlXLSX(name,r.title,r.head,r.rows); toast('Downloaded '+name+'.xlsx','ok'); }
  else printDoc(r.title, tableHTML(r.head,r.rows));
 }catch(e){ toast(e.message,'err'); }
}
function saveSettings(){ const values={}; document.querySelectorAll('[data-key]').forEach(i=>{ values[i.dataset.key]=i.value; });
 confirmDlg('Save settings?','New rules apply to all salaries that are not finalized yet.','Save',async()=>{ const r=await run('adm.saveSettings',{values}); if(r){ toast(r.changed?r.changed+' setting(s) changed':'No changes','ok'); reload(); } }); }
async function showActivity(){ const r=await run('adm.activity'); if(!r) return;
 modal(`<h3>Activity Log</h3><div style="max-height:60vh;overflow:auto;margin-top:10px">${r.rows.map(a=>`<div class="list-item"><div class="grow"><b style="font-size:13.5px">${esc(a.action.replace(/_/g,' '))}</b><small>${esc(a.who)} · ${esc(a.t)}${a.details?' · '+esc(a.details):''}</small></div></div>`).join('')||'<div class="empty">Empty</div>'}</div><div class="acts"><button class="btn btn-primary" onclick="closeModal()">Close</button></div>`); }


/* ================= NEW: notifications, sync, sound ================= */
let audioCtx = null;
document.addEventListener('click', () => { try { if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)(); if (audioCtx.state === 'suspended') audioCtx.resume(); } catch (e) {} }, { capture: true });
function beep(strong){ try{ if(!audioCtx) audioCtx=new (window.AudioContext||window.webkitAudioContext)(); const n=strong?3:2; for(let i=0;i<n;i++){ const o=audioCtx.createOscillator(), g=audioCtx.createGain(); o.type='sine'; o.frequency.value=i%2?660:880; g.gain.value=.18; o.connect(g); g.connect(audioCtx.destination); const t=audioCtx.currentTime+i*.22; o.start(t); o.stop(t+.16); } }catch(e){} }
let syncTimer = null, syncBusy = false;
function startSync(){ stopSync(); S.lastNotifAt = Number(store.get('rgh_lastnotif_'+S.user.id)||0); syncTick(); syncTimer = setInterval(syncTick, 10000); }
function stopSync(){ if(syncTimer) clearInterval(syncTimer); syncTimer=null; S.syncStamp=''; }
async function syncTick(){
 if(!S.user||!S.token||S.user.mustChange||!navigator.onLine||syncBusy) return;
 if(document.hidden && (S.hiddenTicks=(S.hiddenTicks||0)+1)%3) return;      // slower while the app is in the background
 syncBusy=true; let r;
 try{ r=await api('sync',{stamp:S.syncStamp||'',lastNotifAt:S.lastNotifAt||0},true); }catch(e){ syncBusy=false; return; }
 syncBusy=false;
 if(r.dv!==undefined){ if(S.dv && r.dv!==S.dv && S.page==='dashboard' && S.user.role==='ADMIN' && !document.hidden && !typing()) loadPage(true); if(!(S.dv && r.dv!==S.dv && typing())) S.dv=r.dv; }
 if(!r.same){
  S.syncStamp=r.stamp; S.notifUnread=r.notifUnread; S.counts.chat=r.chatUnread;
  const fresh=(r.fresh||[]).filter(n=>n.at>(S.lastNotifAt||0));
  if(fresh.length){
   const first=!S.lastNotifAt; S.lastNotifAt=Math.max(...fresh.map(n=>n.at)); store.set('rgh_lastnotif_'+S.user.id,String(S.lastNotifAt));
   if(!first) fresh.forEach(showFresh);
  } else if(!S.lastNotifAt){ S.lastNotifAt=Date.now(); store.set('rgh_lastnotif_'+S.user.id,String(S.lastNotifAt)); }
  if(S.page==='chat' && S.d && !S.d.__error) refreshChat(r.channels);
  updateBadges();
 }
 alarmCheck();
}
function showFresh(n){
 if(document.hidden){ if(!S.fcmOn && 'Notification' in window && Notification.permission==='granted' && navigator.serviceWorker) navigator.serviceWorker.ready.then(reg=>reg.showNotification(n.title,{body:n.body,icon:'icons/icon-192.png',badge:'icons/icon-192.png',tag:n.page||'rgh',data:{page:n.page}})).catch(()=>{}); return; }
 beep(n.page==='checkin'); toast(n.title+' — '+n.body,'');
 if(n.page==='checkin') showAlarm();
 if(n.page==='autoout' && S.page==='dashboard') reload();
}
function updateBadges(){
 const set=(id,n)=>{ document.querySelectorAll('[data-badge="'+id+'"]').forEach(el=>{ el.textContent=n||''; el.style.display=n?'':'none'; }); };
 set('notif',S.notifUnread); set('chat',S.counts.chat); set('leaves',S.counts.leaves); set('attendance',S.counts.att); set('advances',S.counts.adv);
}
async function openNotifs(){
 const r=await run('notif.list'); if(!r) return;
 modal(`<h3>${ic('bell',20)} Notifications</h3><div style="max-height:62vh;overflow:auto;margin-top:8px">${r.rows.map(n=>`<a class="list-item" style="cursor:pointer;${n.read?'':'background:#eef2ff;border-radius:10px;padding-left:8px'}" onclick="closeModal();handlePageCode('${esc(n.page)}')"><div class="grow"><b style="font-size:14px">${esc(n.title)}</b><small>${esc(n.body)}</small><small>${new Date(n.at).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}</small></div></a>`).join('')||'<div class="empty">No notifications yet.</div>'}</div><div class="acts"><button class="btn btn-primary" onclick="closeModal()">Close</button></div>`);
 if(r.rows.some(n=>!n.read)){ api('notif.read',{},true).catch(()=>{}); S.notifUnread=0; updateBadges(); }
}
function handlePageCode(code){
 code=String(code||'').replace(/^#/,''); if(!code||!S.user) return;
 const P=pages();
 if(code.indexOf('chat:')===0){ S.chatCh=code.slice(5); return go('chat'); }
 if(code==='checkin') return go('dashboard').then(()=>{ if(S.user.role==='EMPLOYEE') showAlarm(); });
 if(code==='autoout') return go('dashboard');
 if(code==='advance'&&!P.advance) code='advances';
 if(code==='advances'&&!P.advances) code='advance';
 if(code==='leaves'&&!P.leaves) code='history';
 if(P[code]) go(code);
}

/* ---------------- phone notifications (Firebase) ---------------- */
const FB = (CFG.FIREBASE||{});
const fbOn = () => !!(FB.apiKey && FB.projectId && FB.messagingSenderId && FB.appId && FB.vapidKey);
async function enablePush(silent){
 if(!('Notification' in window) || !('serviceWorker' in navigator)){ if(!silent) toast('This phone/browser cannot show notifications.','err'); return; }
 let perm=Notification.permission;
 if(perm==='default' && !silent) perm=await Notification.requestPermission();
 if(perm!=='granted'){ if(!silent) toast('Notifications are blocked. Allow them: Chrome ⋮ → Settings → Site settings → Notifications.','err'); return; }
 if(!fbOn()){ if(!silent) toast('Notifications are on while the app is open.','ok'); render(); return; }
 try{
  await loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js','notifications');
  await loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js','notifications');
  if(!firebase.apps.length) firebase.initializeApp({apiKey:FB.apiKey,authDomain:FB.authDomain,projectId:FB.projectId,messagingSenderId:FB.messagingSenderId,appId:FB.appId});
  const reg=await navigator.serviceWorker.ready, m=firebase.messaging();
  const t=await m.getToken({vapidKey:FB.vapidKey,serviceWorkerRegistration:reg});
  if(t){ await api('push.register',{token:t},true); S.fcmOn=true; if(!silent) toast('Phone notifications are on 🔔','ok'); render(); }
  m.onMessage(p=>{ const n=p.notification||p.data||{}; showFresh({title:n.title||'RGH',body:n.body||'',page:(p.data||{}).page||'',at:Date.now()}); syncTick(); });
 }catch(e){ if(!silent) toast('Could not turn on phone notifications: '+e.message,'err'); }
}
const notifBanner = () => ('Notification' in window && Notification.permission!=='granted') ? `<div class="note" style="width:100%;box-sizing:border-box;cursor:pointer" onclick="enablePush()">${ic('bell',18)}<span><b>Turn on notifications</b> — chat messages, reminders and approvals. <span class="link">Tap here</span></span></div>` : '';

/* ---------------- 9:00 alarm + automatic check-out ---------------- */
function alarmCheck(){
 const t=S.empToday; if(!S.user||S.user.role!=='EMPLOYEE'||!t||t.date!==localToday()) return;
 if(t.checked||t.leaveToday==='FULL'||t.alarmed) return;
 const now=toMin(nowHM()); if(now<toMin(t.alarmAt)||now>toMin('17:00')) return;
 const key='rgh_alarm_'+t.date+'_'+S.user.id; if(store.get(key)) { t.alarmed=true; return; }
 store.set(key,'1'); t.alarmed=true; showAlarm();
}
function showAlarm(){
 beep(true);
 modal(`<div class="center"><div style="font-size:52px;line-height:1">⏰</div><h3 class="mt">අද නිවාඩු දවසක්ද?</h3><p class="muted">ඔබ තවම check-in කරලා නැහැ.<br>නිවාඩු නැත්නම් ඉක්මනට shop එකේදී check-in වෙන්න.</p></div>
 <div class="grid" style="gap:10px;margin-top:18px"><button class="btn btn-green btn-block" style="padding:14px" onclick="closeModal();go('dashboard')">${ic('login',18)} නැහැ, දැන් එනවා — Check In</button>
 <button class="btn btn-ghost btn-block" style="padding:14px" onclick="closeModal();S.leavePrefill=localToday();go('leave')">${ic('calendar',18)} ඔව්, අද නිවාඩු — Leave request</button></div>`);
}
function autoOutCards(list){
 return (list||[]).map(a=>`<div class="note warn" style="width:100%;box-sizing:border-box">${ic('clock',18)}<div style="flex:1"><b>${niceDate(a.date)}: ඔබ check-out කරලා නැති නිසා ${fmt12(a.out)} ට ඉබේම check-out කළා.</b><div>ඒ වෙලාව හරිද?</div>
 <div class="row" style="margin-top:8px;gap:6px"><button class="btn btn-green btn-sm" onclick="autoOk('${esc(a.id)}')">${ic('check',15)} ඔව්, හරි</button><button class="btn btn-ghost btn-sm" onclick="autoEdit('${esc(a.id)}','${a.in}','${a.out}','${a.date}')">${ic('edit',15)} නැහැ, වෙලාව වෙනස් කරන්න</button></div></div></div>`).join('');
}
async function autoOk(id){ if(await run('emp.confirmAutoOut',{id,ok:true},'Thank you — confirmed')) reload(); }
function autoEdit(id,inT,outT,date){
 modal(`<h3>🕔 ඔබ ගියේ කීයටද?</h3><p class="muted">${niceDate(date)} · check in ${fmt12(inT)} · auto check-out ${fmt12(outT)}</p>
 <div class="field mt"><label for="aoTime">මම ගිය වෙලාව</label><input id="aoTime" type="time" class="input" value="${outT}"></div>
 <p class="muted" style="font-size:12.5px">Admin OK කළාම වෙලාව වෙනස් වෙනවා.</p>
 <div class="acts"><button class="btn btn-ghost" onclick="closeModal()">පස්සේ</button><button class="btn btn-primary" onclick="autoSave('${id}')">Admin ට යවන්න</button></div>`); }
async function autoSave(id){ const t=v('aoTime'); if(!t) return toast('වෙලාව තෝරන්න.','err'); const r=await run('emp.confirmAutoOut',{id,time:t}); if(r){ toast(r.waiting?'Admin ට යැව්වා ✅':'හරි ✅','ok'); closeModal(); reload(); } }
/* admin: a staff member gave a different check-out time */
const outAsked={};
function outReqCards(list){
 return (list||[]).map(q=>`<div class="note warn" style="width:100%;box-sizing:border-box;margin-bottom:12px">${ic('clock',18)}<div style="flex:1"><b>${esc(q.name)} · ${niceDate(q.date)}</b><div>Auto check-out ${fmt12(q.out)} · එයා කියන වෙලාව <b>${fmt12(q.req)}</b>. හරිද?</div>
 <div class="row" style="margin-top:8px;gap:6px"><button class="btn btn-green btn-sm" onclick="outOk('${esc(q.id)}')">✅ හරි</button><button class="btn btn-ghost btn-sm" onclick="outOther('${esc(q.id)}','${q.req}','${q.out}')">❌ වැරදියි</button></div></div></div>`).join('');
}
async function outOk(id){ if(await run('adm.outDecide',{id,ok:true},'Check-out වෙලාව හැදුවා')){ closeModal(); reload(); } }
function outOther(id,req,auto){
 modal(`<h3>නිවැරදි වෙලාව දාන්න</h3><p class="muted">එයා කිව්වේ ${fmt12(req)} · auto ${fmt12(auto)}</p>
 <div class="field mt"><label for="odTime">Check-out වෙලාව</label><input id="odTime" type="time" class="input" value="${auto}"></div>
 <div class="acts"><button class="btn btn-ghost" onclick="closeModal()">පස්සේ</button><button class="btn btn-primary" onclick="outSet('${id}')">Save</button></div>`); }
async function outSet(id){ const t=v('odTime'); if(!t) return toast('වෙලාව තෝරන්න.','err'); if(await run('adm.outDecide',{id,time:t},'Check-out වෙලාව හැදුවා')){ closeModal(); reload(); } }
function outReqPop(){
 if(!(S.page==='dashboard' && S.user && S.user.role==='ADMIN' && S.d && S.d.outReqs)) return;
 const q=S.d.outReqs.find(x=>!outAsked[x.id+x.req]); if(!q || document.getElementById('modal').innerHTML) return;
 outAsked[q.id+q.req]=1; beep(); modal(`<h3>🕔 Check-out වෙලාව</h3>${outReqCards([q])}<div class="acts"><button class="btn btn-ghost" onclick="closeModal()">පස්සේ</button></div>`); }

/* ---------------- chat ---------------- */
const photoCache = {};
function msgsHTML(rows){
 if(!rows.length) return `<div class="empty">No messages yet. Say hello 👋</div>`;
 let last='', out='';
 rows.forEach(m=>{
  const day=new Date(m.at).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});
  if(day!==last){ out+=`<div class="day-sep"><span>${day}</span></div>`; last=day; }
  const time=new Date(m.at).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
  out+=`<div class="msg ${m.mine?'me':''}">${!m.mine?`<div class="who">${esc(m.name)}</div>`:''}<div class="bub-m">${m.deleted?'<i class="muted">Message deleted</i>':m.sticker?stickerHTML(m.sticker):`${m.photo?`<img class="ph" data-pid="${esc(m.id)}" alt="Photo" onclick="viewPhoto('${esc(m.id)}')">`:''}${m.text?`<div class="txt">${esc(m.text)}</div>`:''}`}
  <div class="meta">${time}${m.canDelete?` · <a onclick="delMsg('${esc(m.id)}')">Delete</a>`:''}</div></div></div>`;
 });
 return out;
}
function chListHTML(chs){ return chs.map(c=>`<a class="ch ${c.ch===S.chatCh?'on':''}" onclick="openCh('${esc(c.ch)}')">${c.ch==='TEAM'?`<span class="av" style="background:#1a37b8">${ic('users',18)}</span>`:avatar(c.title)}<div class="grow"><b>${esc(c.title)}</b><small>${esc(c.last?(c.lastFrom&&c.ch==='TEAM'?c.lastFrom+': ':'')+c.last:'No messages yet')}</small></div>${c.unread?`<span class="bdg2">${c.unread}</span>`:''}</a>`).join(''); }
function scrollMsgs(){ const b=document.getElementById('msgs'); if(b) b.scrollTop=b.scrollHeight; loadPhotos(); }
async function loadPhotos(){
 for(const img of document.querySelectorAll('img.ph[data-pid]')){
  const id=img.dataset.pid; if(img.src) continue;
  if(!photoCache[id]){ try{ const r=await api('chat.photo',{id},true); photoCache[id]='data:'+r.mime+';base64,'+r.data; }catch(e){ continue; } }
  img.src=photoCache[id];
 }
}
function viewPhoto(id){ if(photoCache[id]) modal(`<img src="${photoCache[id]}" alt="Photo" style="width:100%;border-radius:12px"><div class="acts"><button class="btn btn-primary" onclick="closeModal()">Close</button></div>`); }
function openCh(ch){ S.chatCh=ch; S.photoData=''; go('chat'); }
async function refreshChat(channels){
 if(channels){ S.d.channels=channels; const l=document.querySelector('.ch-list'); if(l) l.innerHTML=chListHTML(channels); }
 const ch=S.chatCh; let r; try{ r=await api('chat.messages',{channel:ch},true); }catch(e){ return; }
 if(S.page!=='chat'||S.chatCh!==ch) return;
 const box=document.getElementById('msgs'); if(!box) return;
 const atBottom=box.scrollHeight-box.scrollTop-box.clientHeight<80, changed=JSON.stringify(r.rows)!==JSON.stringify(S.d.msgs.rows);
 S.d.msgs=r; if(changed){ box.innerHTML=msgsHTML(r.rows); if(atBottom) scrollMsgs(); else loadPhotos(); }
}
function pickPhoto(inp){
 const f=inp.files&&inp.files[0]; inp.value=''; if(!f) return;
 if(!/^image\//.test(f.type)) return toast('Choose a photo.','err');
 const img=new Image(), url=URL.createObjectURL(f);
 img.onload=()=>{ const max=1280, s=Math.min(1,max/Math.max(img.width,img.height)), c=document.createElement('canvas'); c.width=Math.round(img.width*s); c.height=Math.round(img.height*s);
  c.getContext('2d').drawImage(img,0,0,c.width,c.height); URL.revokeObjectURL(url); S.photoData=c.toDataURL('image/jpeg',.75);
  document.getElementById('phPrev').innerHTML=`<div class="ph-prev"><img src="${S.photoData}" alt="Selected photo"><button class="icon-btn" aria-label="Remove photo" onclick="S.photoData='';document.getElementById('phPrev').innerHTML=''">${ic('x',16)}</button></div>`; };
 img.onerror=()=>toast('Could not read this photo.','err'); img.src=url;
}
async function sendChat(){
 const ta=document.getElementById('chatText'), text=(ta.value||'').trim(), photo=S.photoData||'';
 if(!text&&!photo) return;
 if(text.length>1000) return toast('Message is too long (1,000 letters max).','err');
 const r=await run('chat.send',{channel:S.chatCh,text,photo}); if(!r) return;
 ta.value=''; S.photoData=''; const pp=document.getElementById('phPrev'); if(pp) pp.innerHTML='';
 await refreshChat(); scrollMsgs();
}
function delMsg(id){ confirmDlg('Delete this message?','It will show as "Message deleted" for everyone.','Delete',async()=>{ if(await run('chat.delete',{id},'Message deleted')) refreshChat(); },true); }
function chatView(){
 const d=S.d;
 return `<div class="chat-wrap"><div class="ch-list">${chListHTML(d.channels)}</div>
 <div class="ch-main card"><div class="ch-title">${d.msgs.channel==='TEAM'?ic('users',18):ic('user',18)} ${esc(d.msgs.title)}${d.msgs.channel!=='TEAM'?' <span class="muted" style="font-weight:500;font-size:12.5px">· private</span>':''}</div>
 <div class="msgs" id="msgs">${msgsHTML(d.msgs.rows)}</div>
 <div id="phPrev"></div>
 <div class="composer"><label class="icon-btn" title="Add photo" aria-label="Add photo" style="cursor:pointer">${ic('camera',22)}<input type="file" accept="image/*" hidden onchange="pickPhoto(this)"></label>
 <textarea id="chatText" class="input" rows="1" maxlength="1000" placeholder="Type a message…" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();sendChat()}"></textarea>
 <button class="btn btn-primary" onclick="sendChat()" aria-label="Send">${ic('send',18)}</button></div></div></div>`;
}
async function loadChat(){
 const want=S.chatCh||'TEAM';
 const [ch,m0]=await Promise.all([api('chat.channels'), api('chat.messages',{channel:want}).catch(()=>null)]);
 if(!ch.rows.some(c=>c.ch===want)) S.chatCh='TEAM'; else S.chatCh=want;
 const m=(m0 && S.chatCh===want) ? m0 : await api('chat.messages',{channel:S.chatCh});
 const c=ch.rows.find(x=>x.ch===S.chatCh); if(c) c.unread=0;
 S.counts.chat=ch.rows.reduce((s,x)=>s+x.unread,0);
 return { channels: ch.rows, msgs: m };
}

/* ---------------- leave calendar ---------------- */
function shiftYM(ym,n){ let y=+ym.slice(0,4), m=+ym.slice(5)+n; while(m<1){m+=12;y--;} while(m>12){m-=12;y++;} return y+'-'+pad(m); }
function calendarView(){
 const d=S.d, ym=d.ym, y=+ym.slice(0,4), m=+ym.slice(5), first=new Date(y,m-1,1), dim=new Date(y,m,0).getDate(), lead=(first.getDay()+6)%7;
 const by={}; d.rows.forEach(r=>(by[r.date]=by[r.date]||[]).push(r));
 let cells=''; for(let i=0;i<lead;i++) cells+='<div class="cal-c empty"></div>';
 for(let day=1; day<=dim; day++){ const ds=ym+'-'+pad(day), list=by[ds]||[];
  cells+=`<div class="cal-c ${ds===d.today?'today':''}"><div class="cal-n">${day}</div>${list.map(r=>`<div class="cal-e ${r.status==='APPROVED'?'ok':'pend'} ${r.mine?'mine':''}" title="${esc(r.name)} · ${r.type==='FULL'?'Full day':'Half day'} · ${r.status}">${esc(r.name)}${r.type==='HALF'?' ½':''}</div>`).join('')}</div>`; }
 const grouped=Object.keys(by).sort();
 return `<div class="card"><div class="card-h"><div class="row"><button class="icon-btn" aria-label="Previous month" onclick="S.calYM='${shiftYM(ym,-1)}';go('calendar')">‹</button><h3 style="min-width:150px;text-align:center">${ymLabel(ym)}</h3><button class="icon-btn" aria-label="Next month" onclick="S.calYM='${shiftYM(ym,1)}';go('calendar')">›</button></div>
 <div class="row" style="font-size:12.5px"><span class="cal-e ok" style="display:inline-block">Approved</span><span class="cal-e pend" style="display:inline-block">Pending</span><span class="muted">½ = half day</span></div></div>
 <div class="cal-grid">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(w=>`<div class="cal-h">${w}</div>`).join('')}${cells}</div></div>
 <div class="card mt cal-list"><h3 style="margin-bottom:8px">Who is on leave</h3>${grouped.length?grouped.map(ds=>`<div class="list-item"><div class="bub c-indigo" style="width:44px;height:44px;flex-direction:column;line-height:1"><b style="font-size:16px">${+ds.slice(8)}</b><small style="font-size:10px;color:inherit">${new Date(ds+'T00:00:00').toLocaleDateString('en-GB',{weekday:'short'})}</small></div><div class="grow">${by[ds].map(r=>`<div class="row" style="gap:6px;margin:3px 0"><b>${esc(r.name)}</b><span class="muted" style="font-size:12.5px">${r.type==='FULL'?'Full day':'Half day'}</span>${chip(r.status)}</div>`).join('')}</div></div>`).join(''):'<div class="empty">Nobody is on leave this month.</div>'}</div>`;
}

/* ---------------- advance requests ---------------- */
function advRow(a,admin){
 return `<div class="list-item" style="align-items:flex-start"><div class="bub ${a.status==='APPROVED'?'c-green':a.status==='REJECTED'?'c-red':'c-amber'}" style="width:38px;height:38px">${ic('coins',18)}</div><div class="grow"><b>${admin?esc(a.name)+' · ':''}${lkr(a.amount)}</b><small>${esc(a.reason)} · ${esc(a.created)}</small>
 ${a.status!=='PENDING'?`<small>${a.decidedBy?'By '+esc(a.decidedBy)+' · '+esc(a.decidedAt):''}${a.loanId?' · loan '+esc(a.loanId):''}${a.note?' · '+esc(a.note):''}</small>`:''}
 ${admin&&a.status==='PENDING'?`<div class="row" style="margin-top:8px;gap:6px"><button class="btn btn-green btn-sm" onclick="decideAdv('${esc(a.id)}','APPROVED','${esc(a.name)}',${a.amount})">${ic('check',15)} Approve</button><button class="btn btn-red btn-sm" onclick="decideAdv('${esc(a.id)}','REJECTED','${esc(a.name)}',${a.amount})">${ic('x',15)} Reject</button></div>`:''}</div>${chip(a.status)}</div>`;
}
function advanceView(){
 return `<div class="grid g2" style="align-items:start"><div class="card"><h3 style="margin-bottom:14px">Request an Advance</h3>
 <div class="field"><label for="avAmt">Amount (LKR)</label><input id="avAmt" type="number" min="1" step="1" class="input" inputmode="numeric"></div>
 <div class="field"><label for="avWhy">Reason</label><textarea id="avWhy" class="input" maxlength="200" style="min-height:70px"></textarea></div>
 <div class="note warn" style="margin-bottom:12px">${ic('info',18)}<span>If approved, the <b>full amount</b> is deducted from <b>this month's</b> salary.</span></div>
 <button class="btn btn-primary btn-block" onclick="reqAdv()">${ic('send',18)} Send Request</button></div>
 <div class="card"><h3 style="margin-bottom:8px">My Requests</h3>${S.d.rows.length?S.d.rows.map(a=>advRow(a,false)).join(''):'<div class="empty">No requests yet.</div>'}</div></div>`;
}
function reqAdv(){ const amount=Number(v('avAmt')), reason=(v('avWhy')||'').trim();
 if(!(amount>0)) return toast('Enter the amount.','err'); if(reason.length<3) return toast('Enter a reason.','err');
 confirmDlg('Send advance request?',`<b>${lkr(amount)}</b> · ${esc(reason)}`,'Send',async()=>{ if(await run('emp.requestAdvance',{amount,reason},'Request sent to admin')) reload(); }); }
function advancesView(){ const d=S.d, t=S.advTab;
 return `<div class="tabs">${['PENDING','APPROVED','REJECTED','ALL'].map(k=>`<a class="${t===k?'on':''}" onclick="S.advTab='${k}';go('advances')">${k==='ALL'?'All':ST[k][0]}${k==='PENDING'&&d.pending?' ('+d.pending+')':''}</a>`).join('')}</div>
 <div class="card mt">${d.rows.length?d.rows.map(a=>advRow(a,true)).join(''):'<div class="empty">Nothing here.</div>'}</div>`; }
function decideAdv(id,status,name,amount){
 modal(`<h3>${status==='APPROVED'?'Approve':'Reject'} advance?</h3><p class="muted">${name} · <b>${lkr(amount)}</b>${status==='APPROVED'?'<br>It becomes a loan dated today and is deducted in full from this month\'s salary.':''}</p>
 <div class="field mt"><label for="advNote">Note (optional)</label><input id="advNote" class="input" maxlength="200"></div>
 <div class="acts"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn ${status==='APPROVED'?'btn-green':'btn-red solid'}" onclick="doDecideAdv('${id}','${status}')">${status==='APPROVED'?'Approve':'Reject'}</button></div>`); }
async function doDecideAdv(id,status){ if(await run('adm.decideAdvance',{id,status,note:v('advNote')},'Advance '+status.toLowerCase())){ closeModal(); reload(); } }

/* ---------------- WhatsApp payslip ---------------- */
function sendWhatsApp(){
 const d=S.d, p=d.payroll; if(!p) return;
 if(!d.phone) return toast('Add '+p.name+'\u2019s WhatsApp number in Employees first.','err');
 const L=(k,v)=>k+': '+v, neg=x=>x?'− '+lkr(x):lkr(0);
 const lines=['*R.G.H Online Shop — Payslip*','*'+ymLabel(p.ym)+'* · '+p.name+(p.status==='FINALIZED'?'':' (estimate)'),'',
  L('Basic salary',lkr(p.basic)), L('Unused leave bonus','+ '+lkr(p.bonus)+' ('+p.unused+' day(s))'),
  p.absentDed?L('Full-day deductions',neg(p.absentDed)+' ('+p.absentDays.length+')'):null, p.halfDed?L('Late / early',neg(p.halfDed)+' ('+p.halfDays.length+' day(s))'):null,
  p.extraFullDed?L('Extra leave (full)',neg(p.extraFullDed)):null, p.extraHalfDed?L('Extra leave (half)',neg(p.extraHalfDed)):null,
  p.otPay?L('Overtime','+ '+lkr(p.otPay)+' ('+minTxt(p.otMin)+')'):null, p.perfectBonus?L('Perfect attendance bonus','+ '+lkr(p.perfectBonus)):null, p.deliveryBonus?L('Delivery target bonus','+ '+lkr(p.deliveryBonus)):null,
  p.loanTotal?L('Loans / advances',neg(p.loanTotal)):null, p.carryIn?L('From last month',neg(p.carryIn)):null,
  '———————', '*'+L('Net salary',lkr(p.payable))+'*', p.carryOut?'Balance to next month: '+lkr(p.carryOut):null, '', 'Leave used: '+p.used+' of '+p.rules.leave].filter(x=>x!==null);
 window.open('https://wa.me/'+encodeURIComponent(d.phone)+'?text='+encodeURIComponent(lines.join('\n')),'_blank','noopener');
}

/* ---------------- start ---------------- */
window.addEventListener('beforeinstallprompt', e=>{ e.preventDefault(); S.installEvt=e; if(!S.user || S.page) render(); });
window.addEventListener('online', ()=>document.body.classList.remove('offline'));
window.addEventListener('offline', ()=>document.body.classList.add('offline'));
if(!navigator.onLine) document.body.classList.add('offline');
if('serviceWorker' in navigator && (location.protocol==='https:'||location.hostname==='localhost')){
 navigator.serviceWorker.register('sw.js').catch(()=>{});
 navigator.serviceWorker.addEventListener('message', e=>{ if(e.data&&e.data.page!==undefined) handlePageCode(e.data.page); });
}
document.addEventListener('visibilitychange', ()=>{ if(!document.hidden) syncTick(); });
/* ---------------- festival themes ----------------
 * Christmas 18–30 Dec · English New Year 1–10 Jan · Sinhala & Tamil New Year 1–20 Apr ·
 * Vesak: 3 days from VESAK_DATE (admin Settings). Admin can switch all themes OFF.
 * Only colours, a greeting banner and light decorations change — nothing else. */
const FEST = {
 xmas:   { msg:'🎄 සුබ නත්තලක් වේවා! · Merry Christmas', bits:['❄','❅','❆','✦'] },
 newyear:{ msg:'🎆 සුබ නව වසරක් වේවා! · Happy New Year {Y}', bits:['✨','🎉','✦','🎊'] },
 avurudu:{ msg:'🌸 සුබ අලුත් අවුරුද්දක් වේවා!', bits:['🌸','🌼','✿','🪔'] },
 vesak:  { msg:'🪷 සුබ වෙසක් මංගල්‍යයක් වේවා!', bits:['🏮','✨','🪷','✦'] }
};
function festCfg(){ try{ return JSON.parse(store.get('rgh_theme')||'null')||{on:true,vesak:''}; }catch(e){ return {on:true,vesak:''}; } }
async function festRefresh(){ try{ const me=await api('me',{},true); if(me&&me.theme){ store.set('rgh_theme',JSON.stringify(me.theme)); festApply(); } }catch(e){} }
function festToday(){
 const c=festCfg(); if(c.on===false) return '';
 const d=localToday(), md=d.slice(5);
 if(c.vesak && /^\d{4}-\d{2}-\d{2}$/.test(c.vesak)){ const v=new Date(c.vesak+'T00:00:00'), t=new Date(d+'T00:00:00'), diff=Math.round((t-v)/86400000); if(diff>=0&&diff<=2) return 'vesak'; }
 if(md>='12-18'&&md<='12-30') return 'xmas';
 if(md>='01-01'&&md<='01-10') return 'newyear';
 if(md>='04-01'&&md<='04-20') return 'avurudu';
 return '';
}
function festApply(){
 const k=festToday(), b=document.body;
 Object.keys(FEST).forEach(x=>b.classList.toggle('fest-'+x,x===k));
 let layer=document.getElementById('festLayer');
 if(!k){ if(layer) layer.remove(); document.querySelectorAll('.fest-banner').forEach(e=>e.remove()); return; }
 if(!layer || layer.dataset.k!==k){
  if(layer) layer.remove();
  layer=document.createElement('div'); layer.id='festLayer'; layer.className='fest-layer'; layer.dataset.k=k; layer.setAttribute('aria-hidden','true');
  const bits=FEST[k].bits; let h='';
  for(let i=0;i<16;i++){ const left=(i*6.3+Math.random()*4).toFixed(1), dur=(9+Math.random()*9).toFixed(1), delay=(-Math.random()*18).toFixed(1), size=(12+Math.random()*12).toFixed(0);
   h+=`<span style="left:${left}%;animation-duration:${dur}s;animation-delay:${delay}s;font-size:${size}px">${bits[i%bits.length]}</span>`; }
  layer.innerHTML=h; b.appendChild(layer);
 }
 const msg=FEST[k].msg.replace('{Y}',localToday().slice(0,4));
 const host=document.querySelector('.content')||document.querySelector('.login-card');
 if(host && !host.querySelector(':scope > .fest-banner')){ const ban=document.createElement('div'); ban.className='fest-banner'; ban.textContent=msg; host.prepend(ban); }
}
new MutationObserver(()=>{ const host=document.querySelector('.content')||document.querySelector('.login-card'); if(host && !host.querySelector(':scope > .fest-banner') && festToday()) festApply(); }).observe(document.getElementById('app'),{childList:true,subtree:true});
setInterval(festApply, 60*60*1000);

/* start after every script (extras.js too) has loaded */
document.addEventListener('DOMContentLoaded', () => {
 render();
 festApply();
 if(S.user && S.token){ const code=location.hash.slice(1); if(code){ history.replaceState(null,'',location.pathname); handlePageCode(code); } else loadPage(); startSync(); setTimeout(festRefresh,3000); setTimeout(()=>enablePush(true),2000); }
});
