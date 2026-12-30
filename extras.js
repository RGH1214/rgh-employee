/* RGH Employee Management — extra features (profile photos, overtime, bonuses, stars, birthdays,
   stickers, notices, tasks, monthly calendar, payslip, one phone per person, forgot password).
   Loaded after app.js; it adds to the pages and views defined there. */

Object.assign(ICONS, {
 star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
 task:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/>',
 notice:'<path d="M4 9v6h3l6 4V5L7 9z"/><path d="M17 9a4 4 0 0 1 0 6"/>',
 smile:'<circle cx="12" cy="12" r="9"/><path d="M8.5 14a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>',
 month:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7 14h2M11 14h2M15 14h2M7 17h2M11 17h2"/>'
});

/* ---------------- one phone per person ---------------- */
function devId(){ let d=store.get('rgh_dev'); if(!d||!/^[A-Za-z0-9_-]{16,64}$/.test(d)){ const a=new Uint8Array(18); crypto.getRandomValues(a); d=Array.from(a,b=>'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_'[b%64]).join(''); store.set('rgh_dev',d); } return d; }
function deviceBlocked(msg){ modal(`<div class="center"><div style="font-size:50px;line-height:1">📱</div><h3 class="mt">මේ phone එකෙන් login වෙන්න බෑ</h3>
 <p class="muted">ඔබේ account එක වෙන phone එකකට සම්බන්ධ කරලා තියෙන්නේ. Admin ට request එකක් ගියා. Admin approve කළාම මේ phone එකෙන් ආයෙ login වෙන්න.</p>
</div><div class="acts"><button class="btn btn-primary" onclick="closeModal()">හරි</button></div>`); }
function forgotDlg(){ const u=(document.getElementById('lu')||{}).value||''; modal(`<h3>🔑 Password එක අමතක වුණාද?</h3><p class="muted">ඔබේ username එක දාන්න. Admin ට පණිවිඩයක් යනවා. Admin ඔබට අලුත් තාවකාලික password එකක් දෙයි.</p>
 <div class="field mt"><label for="fgU">Username</label><input id="fgU" class="input" value="${esc(u)}" autocapitalize="characters" style="text-transform:uppercase"></div>
 <div class="acts"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="sendForgot()">Admin ට කියන්න</button></div>`); }
async function sendForgot(){ const u=(v('fgU')||'').trim(); if(!u) return toast('Username එක දාන්න.','err'); try{ await api('forgot',{username:u}); modal(`<div class="center"><div style="font-size:46px">✅</div><h3 class="mt">Admin ට දැනුම් දුන්නා</h3><p class="muted">Admin ඔබේ password එක reset කරලා අලුත් එකක් දෙයි.</p></div><div class="acts"><button class="btn btn-primary" onclick="closeModal()">හරි</button></div>`); }catch(e){ toast(e.message,'err'); } }

/* ---------------- profile photos ---------------- */
window.PHOTOS = {};
(function(){ try{ const c=JSON.parse(store.get('rgh_photos')||'null'); if(c&&c.byName) PHOTOS=c.byName; }catch(e){} })();
let photoBusy=false;
async function loadPhotoMap(force){
 if(!S.token||photoBusy) return; photoBusy=true;
 try{ let c={}; try{ c=JSON.parse(store.get('rgh_photos')||'{}')||{}; }catch(e){}
  const r=await api('photos',{ver:force?'':(c.ver||'')},true);
  if(!r.same){ const by={}; Object.keys(r.map||{}).forEach(id=>{ const n=(r.names||{})[id]; if(n) by[n]=r.map[id]; }); PHOTOS=by; store.set('rgh_photos',JSON.stringify({ver:r.ver,byName:by})); if(!typing()) render(); }
 }catch(e){} finally{ photoBusy=false; }
}
function squareImage(file,size,maxLen){ return new Promise((ok,bad)=>{
 const draw=(src,w,h)=>{ const c=document.createElement('canvas'); c.width=c.height=size; const g=c.getContext('2d'), s=Math.min(w,h);
  g.fillStyle='#fff'; g.fillRect(0,0,size,size); g.drawImage(src,(w-s)/2,(h-s)/2,s,s,0,0,size,size);
  let q=.85, out=c.toDataURL('image/jpeg',q); while(out.length>maxLen && q>.3){ q-=.1; out=c.toDataURL('image/jpeg',q); }
  if(!/^data:image\/jpeg/.test(out)) return bad(new Error('මේ photo එක open කරන්න බැරි වුණා. වෙන photo එකක් තෝරන්න.'));
  out.length>maxLen?bad(new Error('Photo එක ලොකු වැඩියි. වෙන photo එකක් තෝරන්න.')):ok(out); };
 const viaBitmap=()=>{ if(!window.createImageBitmap) return bad(new Error('මේ photo එක open කරන්න බැරි වුණා (HEIC වගේ). Camera එකෙන් අලුත් photo එකක් ගන්න, නැත්නම් වෙන photo එකක් තෝරන්න.'));
  createImageBitmap(file).then(bm=>draw(bm,bm.width,bm.height)).catch(()=>bad(new Error('මේ photo එක open කරන්න බැරි වුණා (HEIC වගේ). Camera එකෙන් අලුත් photo එකක් ගන්න, නැත්නම් වෙන photo එකක් තෝරන්න.'))); };
 const img=new Image(), url=URL.createObjectURL(file);
 img.onload=()=>{ URL.revokeObjectURL(url); try{ draw(img,img.naturalWidth||img.width,img.naturalHeight||img.height); }catch(e){ viaBitmap(); } };
 img.onerror=()=>{ URL.revokeObjectURL(url); viaBitmap(); }; img.src=url; }); }
async function pickProfilePhoto(inp){ const f=inp.files&&inp.files[0]; inp.value=''; if(!f) return;
 try{ const data=await squareImage(f,256,58000); const r=await run('profile.photo',{photo:data},'Photo saved 👍'); if(r){ PHOTOS[S.user.name]=data; await loadPhotoMap(true); render(); } }catch(e){ toast(e.message,'err'); } }
function removeProfilePhoto(){ confirmDlg('Photo එක අයින් කරන්නද?','','අයින් කරන්න',async()=>{ if(await run('profile.photoRemove',{},'Photo removed')){ delete PHOTOS[S.user.name]; await loadPhotoMap(true); render(); } }); }

EV.profile = function(){ const e=S.d, ph=PHOTOS[e.name];
 const kv=(k,x)=>`<div class="kv"><span>${k}</span><b>${x?esc(x):'<span class="muted">—</span>'}</b></div>`;
 return `<div class="grid g2" style="align-items:start"><div class="card"><div class="prof-top">
  <div class="prof-ph">${avatar(e.name,96)}<label class="prof-cam" title="Change photo">${ic('camera',18)}<input type="file" accept="image/*" hidden onchange="pickProfilePhoto(this)"></label></div>
  <div><h2>${esc(e.name)}</h2><span class="muted">${e.role==='ADMIN'?'Administrator':'Employee'} · ${esc(e.id)}</span>${ph?`<div><a class="link" style="font-size:12.5px" onclick="removeProfilePhoto()">Photo එක අයින් කරන්න</a></div>`:`<div class="muted" style="font-size:12.5px">📷 ඔබන්න photo එකක් දාන්න</div>`}</div></div>
  <h3 style="margin:16px 0 8px">WhatsApp number</h3>
  <div class="row" style="flex-wrap:nowrap"><input id="myPhone" class="input" inputmode="tel" placeholder="07X XXX XXXX" value="${e.phone?'0'+esc(e.phone.slice(2)):''}"><button class="btn btn-green" onclick="saveMyPhone()">${ic('whatsapp',18)} Save</button></div>
  <div class="hint">${ic('info',15)}<span>Payslip එක මේ number එකට එවනවා.</span></div>
  <h3 style="margin:16px 0 8px">My details</h3>
  ${kv('Username',e.username)}${e.joinDate?kv('Joined',niceDate(e.joinDate)):''}${kv('NIC',e.nic)}${kv('Birthday',e.birthday?niceDate(e.birthday):'')}${kv('Address',e.address)}${kv('Emergency contact',[e.emName,e.emPhone?'0'+e.emPhone.slice(2):''].filter(Boolean).join(' · '))}
  <div class="note mt">${ic('info',18)}<span>මේ විස්තර වෙනස් කරන්න admin ට කියන්න.</span></div></div>
  <div class="card"><h3 style="margin-bottom:12px">Notifications</h3>${notifCardBody()}
  <button class="btn btn-ghost btn-block mt" onclick="go('password')">${ic('key',18)} Change password</button></div></div>`; };
async function saveMyPhone(){ const r=await run('profile.phone',{phone:v('myPhone')},'WhatsApp number saved'); if(r) reload(); }

/* ---------------- confetti ---------------- */
function confetti(n){ const box=document.createElement('div'); box.className='confetti'; const cols=['#e3202a','#1a37b8','#16a34a','#f59e0b','#7c3aed','#ec4899','#06b6d4'];
 for(let i=0;i<(n||90);i++){ const s=document.createElement('i'); s.style.left=Math.random()*100+'%'; s.style.background=cols[i%cols.length]; s.style.animationDelay=(Math.random()*.8)+'s'; s.style.animationDuration=(2.2+Math.random()*1.8)+'s'; s.style.transform='rotate('+Math.random()*360+'deg)'; box.appendChild(s); }
 document.body.appendChild(box); setTimeout(()=>box.remove(),5000); }

/* ---------------- overtime ---------------- */
S.otS=null; S.otShown='';
const otR = () => (S.otS&&S.otS.rules)||{start:'17:30',rate:5,every:30,reply:10,last:'22:00'};
function otNowMin(){ const d=new Date(); return d.getHours()*60+d.getMinutes()+d.getSeconds()/60; }
function otLive(){ const R=otR(), st=S.otS; if(!st) return {min:0,pay:0}; const end=st.out?toMin(st.out):Math.min(otNowMin(),toMin(R.last)); const min=Math.max(0,Math.floor(end-toMin(R.start))); return {min,pay:Math.round(min*R.rate)}; }
function otBox(d){ const rec=d.rec, R=d.ot; if(!rec||!rec.in||!R) return '';
 if(rec.ot==='YES'){ const L=otLive();
  return `<div class="ot-box ${rec.out?'done':''}"><div class="ot-t">${rec.out?'✅ අද OT':'⏱️ OT වැඩ කරනවා'} · ${fmt12(R.start)} සිට</div><div class="ot-amt" id="otAmt">+ ${lkr(rec.out?rec.otPay:L.pay)}</div>
  <div class="ot-s" id="otSub">${minTxt(rec.out?rec.otMin:L.min)} · විනාඩියට ${lkr(R.rate)}${!rec.out&&rec.otNext?' · ඊළඟ ප්‍රශ්නය '+fmt12(rec.otNext):''}</div></div>`; }
 if(!rec.out && toMin(nowHM())>=toMin(R.start) && d.today===localToday()) return `<div class="ot-box ask"><div class="ot-t">⏱️ ${fmt12(R.start)} පහු වුණා</div><div class="ot-s">OT වැඩ කරනවා නම් හැම විනාඩියකටම ${lkr(R.rate)} ක් එකතු වෙනවා.</div>
  <div class="row" style="justify-content:center;margin-top:10px;gap:8px"><button class="btn btn-green" onclick="otYes()">ඔව්, OT කරනවා</button><button class="btn btn-ghost" style="background:#fff" onclick="otCheckOut()">නෑ, Check out</button></div></div>`;
 return ''; }
function otTickUI(){
 const a=document.getElementById('otAmt'); if(a && S.otS && !S.otS.out){ const L=otLive(), t='+ '+lkr(L.pay); if(a.textContent!==t){ a.textContent=t; a.classList.remove('bump'); void a.offsetWidth; a.classList.add('bump'); const s=document.getElementById('otSub'); if(s) s.textContent=`${minTxt(L.min)} · විනාඩියට ${lkr(otR().rate)}${S.otS.otNext?' · ඊළඟ ප්‍රශ්නය '+fmt12(S.otS.otNext):''}`; } }
 const cd=document.getElementById('otCount'); if(cd){ const left=Math.max(0,Math.round((toMin(cd.dataset.mark)+otR().reply-otNowMin())*60)); cd.textContent=Math.floor(left/60)+':'+pad(left%60); if(!left){ closeModal(); S.otShown=''; setTimeout(()=>{ if(S.page==='dashboard') reload(); },70000); } }
 const st=S.otS; if(!st||!S.user||S.user.role!=='EMPLOYEE'||st.date!==localToday()||!st.in||st.out) return;
 const R=otR(), mark=st.otAsk||(st.ot==='YES'?st.otNext:R.start); if(!mark) return;
 const now=otNowMin(); if(now<toMin(mark)||now>toMin(mark)+R.reply) return;
 if(S.otShown===mark) return; if(document.getElementById('modal').innerHTML && !document.getElementById('otCount')) return;
 S.otShown=mark; showOtAsk(mark);
}
setInterval(otTickUI,1000);
function showOtAsk(mark){ const st=S.otS, R=otR(), cont=st&&st.ot==='YES', L=otLive(); beep(true); if(navigator.vibrate) try{ navigator.vibrate([300,150,300]); }catch(e){}
 modal(`<div class="center"><div style="font-size:54px;line-height:1">⏱️</div><h3 class="mt">${cont?'තවම OT වැඩද?':'OT වැඩ කරනවද?'}</h3>
 <p class="muted">${cont?`මෙතෙක් OT ${minTxt(L.min)} · <b class="pos">+ ${lkr(L.pay)}</b>`:`${fmt12(R.start)} න් පස්සේ හැම විනාඩියකටම ${lkr(R.rate)} ක් ඔබේ පඩියට එකතු වෙනවා.`}</p>
 <div class="ot-cd">උත්තර දෙන්න <b id="otCount" data-mark="${mark}">${R.reply}:00</b></div>
 <p class="muted" style="font-size:12.5px">උත්තර නොදුන්නොත් ${fmt12(mark)} ට ඉබේම check-out වෙනවා${cont?' (ඒ වෙලාව දක්වා OT ගෙවනවා)':''}.</p></div>
 <div class="grid" style="gap:10px;margin-top:14px"><button class="btn btn-green btn-block" style="padding:15px;font-size:16px" onclick="otYes()">💪 ${cont?'ඔව්, තවම වැඩ':'ඔව්, OT වැඩ කරනවා'}</button>
 <button class="btn btn-ghost btn-block" style="padding:13px" onclick="otCheckOut()">${ic('logout',18)} ${cont?'නෑ, Check out කරන්න':'නෑ, Check out'}</button></div>`); }
async function otYes(){ const r=await run('emp.otAnswer',{}); if(!r) return; closeModal(); const R=otR(), st=S.otS; const mark=st.otAsk||(st.ot==='YES'?st.otNext:R.start); st.ot='YES'; st.otAsk=''; st.otNext=pad(Math.floor((toMin(mark)+R.every)/60))+':'+pad((toMin(mark)+R.every)%60); toast('OT දිගටම — වැඩ ටික සුපිරි! 💪','ok'); if(S.page==='dashboard') reload(); }
function otCheckOut(){ closeModal(); const wasOT=S.otS&&S.otS.ot==='YES';
 withLoc(async loc=>{ const r=await run('emp.checkOut',{location:loc}); if(!r) return; if(S.otS){ S.otS.out=r.out||nowHM(); }
  if(wasOT||r.otMin){ confetti(120); beep(); modal(`<div class="center ot-done"><div style="font-size:58px;line-height:1">🎉</div><h3 class="mt">නියමයි! අද OT ඉවරයි</h3><div class="ot-amt pop">+ ${lkr(r.otPay||otLive().pay)}</div><p class="muted">OT ${minTxt(r.otMin||otLive().min)} · ${fmt12(r.out)} ට check-out වුණා</p></div><div class="acts"><button class="btn btn-primary" onclick="closeModal()">ස්තූතියි 🙏</button></div>`); }
  else toast('Checked out — '+recFeeTxt(r),'ok');
  reload(); }); }
const _doCheckOut = doCheckOut;
doCheckOut = function(cut){ if(S.otS && S.otS.ot==='YES' && !S.otS.out) return confirmDlg('OT ඉවර කරලා check out කරන්නද?',`මෙතෙක් OT <b class="pos">+ ${lkr(otLive().pay)}</b>${LOC_NOTE}`,'Check Out',()=>otCheckOut()); return _doCheckOut(cut); };

/* ---------------- delivery target, perfect bonus, stars, birthdays ---------------- */
function targetBanner(t){ if(!t) return ''; const admin=S.user.role==='ADMIN', has=t.pct!=null && t.total>0, pct=has?t.pct:0, hit=has&&pct>t.target;
 const w=Math.min(100,pct), tm=Math.min(100,t.target);
 return `<div class="tgt ${hit?'hit':''}"><div class="tgt-h"><div><small>📦 ${ymLabel(t.ym)} · Delivery ඉලක්කය</small><b>${has?pct+'%':'—'}<span> / ${t.target}%</span></b></div>
 <div class="tgt-b">${hit?`🎉 හැමෝටම<br><b>+ ${lkr(t.bonus)}</b>`:`ඉලක්කය පැන්නොත්<br><b>+ ${lkr(t.bonus)}</b>`}</div></div>
 <div class="tgt-bar"><i style="width:${w}%"></i><em style="left:${tm}%" title="Target"></em></div>
 <div class="tgt-f">${has?`✅ Delivered ${t.delivered.toLocaleString('en-US')} · ↩️ Return ${t.returned.toLocaleString('en-US')}${hit?' · ඉලක්කය පැන්නා! 🥳':' · තව '+(Math.round((t.target-pct)*10)/10+0.1).toFixed(1)+'% ක් ඕනෙ 💪'}`:'මේ මාසේ ගණන් තාම ආවේ නෑ (COD report එක upload කළාම එනවා)'}${admin?` · <a class="link" style="color:inherit" onclick="refreshTarget()">↻ Update</a>`:''}</div></div>`; }
async function refreshTarget(){ const r=await run('adm.refreshTarget',{},'Delivery % updated'); if(r) reload(); }
const WHY_SI={'joining month':'අලුතින් ආපු මාසේ','absent day':'Absent දවසක් තියෙනවා','late/early day':'පරක්කු / කලින් ගිය දවසක් තියෙනවා','day without check-out':'check-out නැති දවසක් තියෙනවා','leave beyond allowance':'නිවාඩු සීමාව පැනලා','no days worked':'තාම වැඩ කරපු දවස් නෑ'};
function perfectCard(p){ if(!p) return ''; const ok=p.ok;
 return `<div class="card perf ${ok?'ok':''}"><div class="row" style="flex-wrap:nowrap"><div style="font-size:34px">${ok?'⭐':'🕘'}</div><div style="flex:1"><b>Perfect Attendance Bonus · ${lkr(p.amount)}</b>
 <small class="muted" style="display:block">${ok?'මේ මාසේ මෙතෙක් හැමදාම හරියටම වෙලාවට! ඔහොමම ගියොත් මාසේ අගට bonus එක ලැබෙනවා 🎉':'මේ මාසේ නෑ: '+esc((p.why||[]).map(w=>WHY_SI[w]||w).join(', '))}</small></div></div></div>`; }
function starCard(s){ if(!s) return ''; const md=['🥇','🥈','🥉'];
 return `<div class="card"><div class="card-h"><h3>⭐ මාසේ Star — හොඳම වෙලාවට එන කෙනා</h3><button class="btn btn-ghost btn-sm" onclick="go('stars')">All →</button></div>
 ${s.lastWinner?`<div class="star-last">${avatar(s.lastWinner.name,40)}<div><small>${ymLabel(s.lastYM)} Star</small><b>${esc(s.lastWinner.name)} 🏆</b></div></div>`:''}
 ${(s.top||[]).filter(x=>x.worked).map((x,i)=>`<div class="list-item">${avatar(x.name)}<div class="grow"><b>${md[i]} ${esc(x.name)}</b><small>වෙලාවට ආපු දවස් ${x.onTime} / ${x.worked}</small></div></div>`).join('')||'<div class="empty">මේ මාසේ තාම ගණන් නෑ.</div>'}
 ${s.me&&s.rank>3?`<div class="hint">${ic('star',15)}<span>ඔබ දැන් #${s.rank} · වෙලාවට දවස් ${s.me.onTime}</span></div>`:''}</div>`; }
function bdayBanner(list){ if(!list||!list.length) return ''; const mine=list.find(x=>x.name===S.user.name);
 if(mine){ const k='rgh_bday_'+localToday(); if(!store.get(k)){ store.set(k,'1'); setTimeout(()=>confetti(140),400); } return `<div class="bday me"><div style="font-size:44px">🎂</div><div><b>සුබ උපන්දිනයක් ${esc(mine.name)}!</b><small>R.G.H Online Shop පවුලේ හැමෝගෙන්ම ඔබට සුබ පැතුම් 🎉🎈</small></div></div>`; }
 return `<div class="bday"><div style="font-size:34px">🎂</div><div style="flex:1"><b>අද ${list.map(x=>esc(x.name)).join(', ')} ගේ උපන්දිනය!</b><small>Team chat එකේ සුබ පතන්න 🎉</small></div><button class="btn btn-sm" style="background:#fff;color:#be185d" onclick="S.chatCh='TEAM';go('chat')">Wish 🎈</button></div>`; }
function injectTop(h,top){ const i=h.indexOf('<div class="u10-head">'); if(i<0) return top+h; const j=h.indexOf('</div></div>',i); return j<0?top+h:h.slice(0,j+12)+top+h.slice(j+12); }
function injectEnd(h,end){ const i=h.lastIndexOf('</div>'); return i<0?h+end:h.slice(0,i)+end+h.slice(i); }

const _evDash = EV.dashboard;
EV.dashboard = function(){ const d=S.d, rec=d.rec;
 S.otS = rec ? {date:d.today, in:rec.in, out:rec.out, ot:rec.ot, otAsk:rec.otAsk, otNext:rec.otNext, rules:d.ot} : {date:d.today, rules:d.ot};
 let h=_evDash(); h=injectTop(h, bdayBanner(d.birthdays)+targetBanner(d.target)+otBox(d));
 return injectEnd(h, `<div class="grid g2 mt" style="align-items:start">${perfectCard(d.perfect)}${starCard(d.stars)}</div>`); };
const _avDash = AV.dashboard;
AV.dashboard = function(){ const d=S.d; let h=_avDash();
 const top=`<div class="mt">${bdayBanner(d.birthdays)}</div>${targetBanner(d.target)}${d.pendingDevices?`<div class="note warn mt" style="cursor:pointer" onclick="go('employees')">${ic('phone',18)}<span><b>${d.pendingDevices} phone request(s)</b> — staff member wants to use a new phone. <span class="link">Open →</span></span></div>`:''}`;
 h=h.replace('<div class="mt">'+notifBanner()+'</div>','<div class="mt">'+notifBanner()+'</div>'+top);
 return h+`<div class="grid g2 mt" style="align-items:start">${starCard(d.stars)}</div>`; };

function starsView(){ const d=S.d, md=['🥇','🥈','🥉'];
 return `<div class="card"><div class="card-h"><h3>⭐ Star of the Month — ${ymLabel(d.ym)}</h3><select class="input" style="width:auto" onchange="S.starYM=this.value;go('stars')">${monthOptions(S.starYM||d.ym)}</select></div>
 <p class="muted" style="font-size:13px;margin-bottom:10px">වැඩිම දවස් ගාණක් හරියටම වෙලාවට (පරක්කු නැතුව, කලින් නොගිහින්) වැඩ කරපු කෙනා. සමාන නම් පරක්කු විනාඩි අඩු කෙනා.</p>
 ${d.lastWinner?`<div class="star-last">${avatar(d.lastWinner.name,44)}<div><small>${ymLabel(d.lastYM)} Star</small><b>${esc(d.lastWinner.name)} 🏆 · ${d.lastWinner.onTime} days on time</b></div></div>`:''}
 ${d.board.map((x,i)=>`<div class="list-item">${avatar(x.name)}<div class="grow"><b>${md[i]&&x.worked?md[i]+' ':'#'+(i+1)+' '}${esc(x.name)}</b><small>වෙලාවට ${x.onTime} / වැඩ කරපු දවස් ${x.worked}${x.lateMin?' · පරක්කු/කලින් '+minTxt(x.lateMin):''}</small></div>${x.worked?`<b>${Math.round(x.onTime/x.worked*100)}%</b>`:''}</div>`).join('')}</div>`; }

/* ---------------- notices ---------------- */
let noticeChecked=0;
async function checkNotices(){ if(!S.user||S.user.role!=='EMPLOYEE'||Date.now()-noticeChecked<120000||typing()) return; noticeChecked=Date.now();
 try{ const r=await api('notices',{},true); const n=r.rows.find(x=>!x.read); if(n && !document.getElementById('modal').innerHTML) showNotice(n,true); }catch(e){} }
function showNotice(n,force){ beep(); modal(`<div class="notice-pop"><div class="np-h">📣 Notice</div><h3>${esc(n.title)}</h3><div class="np-b">${esc(n.body).replace(/\n/g,'<br>')}</div><small class="muted">${esc(n.by||'Admin')} · ${esc(String(n.at||'').slice(0,16))}</small></div>
 <div class="acts">${force?'':'<button class="btn btn-ghost" onclick="closeModal()">Close</button>'}<button class="btn btn-primary" onclick="readNotice('${esc(n.id)}')">${ic('check',18)} කියෙව්වා</button></div>`); if(force){ const ov=document.querySelector('#modal .ov'); if(ov) ov.onclick=null; } }
async function readNotice(id){ try{ await api('notice.read',{id},true); }catch(e){} closeModal(); PC={}; noticeChecked=0; if(S.page==='notices') reload(); else checkNotices(); }
function noticesView(){ const d=S.d, admin=S.user.role==='ADMIN';
 const list=d.rows.length?d.rows.map(n=>{ const rd=(n.readers||[]).filter(x=>x.at).length;
  return `<div class="card mt notice ${n.read||admin?'':'unread'}"><div class="card-h"><div><h3>${esc(n.title)}</h3><small class="muted">${esc(n.by)} · ${esc(String(n.at).slice(0,16))}</small></div>${admin?`<button class="btn btn-ghost btn-sm" onclick="delNotice('${esc(n.id)}')">${ic('x',15)} Remove</button>`:n.read?'<span class="chip c-green">කියෙව්වා ✓</span>':`<button class="btn btn-primary btn-sm" onclick="readNotice('${esc(n.id)}')">කියෙව්වා</button>`}</div>
  <div style="white-space:pre-wrap">${esc(n.body)}</div>
  ${admin?`<details class="det"><summary>කියෙව්වා: ${rd} / ${(n.readers||[]).length}</summary><ul>${(n.readers||[]).map(x=>`<li>${x.at?'✅':'⏳'} ${esc(x.name)}${x.at?' · '+esc(String(x.at).slice(5,16)):' · තාම නෑ'}</li>`).join('')}</ul></details>`:''}</div>`; }).join(''):'<div class="card empty mt">තාම notices නෑ.</div>';
 return (admin?`<div class="card"><h3 style="margin-bottom:10px">📣 අලුත් Notice එකක්</h3><div class="field"><label for="ntT">Title</label><input id="ntT" class="input" maxlength="100"></div><div class="field"><label for="ntB">Message</label><textarea id="ntB" class="input" maxlength="2000" style="min-height:90px"></textarea></div><button class="btn btn-primary" onclick="addNotice()">${ic('send',18)} හැමෝටම යවන්න</button><div class="hint">${ic('info',15)}<span>Staff app එක open කළාම "කියෙව්වා" ඔබනකම් notice එක පේනවා.</span></div></div>`:'')+list; }
async function addNotice(){ const r=await run('adm.addNotice',{title:v('ntT'),body:v('ntB')},'Notice sent'); if(r) reload(); }
function delNotice(id){ confirmDlg('Notice එක අයින් කරන්නද?','','Remove',async()=>{ if(await run('adm.removeNotice',{id},'Removed')) reload(); },true); }

/* ---------------- daily tasks ---------------- */
function tasksView(){ const d=S.d, admin=S.user.role==='ADMIN';
 if(!admin){ const done=d.rows.filter(x=>x.done).length;
  return `<div class="card"><div class="card-h"><h3>✅ අද වැඩ — ${niceDate(d.date)}</h3><b>${done} / ${d.rows.length}</b></div>
  ${d.rows.length?d.rows.map(k=>`<label class="task ${k.done?'done':''}"><input type="checkbox" ${k.done?'checked':''} ${k.by?'disabled':''} onchange="tickTask('${esc(k.id)}',this.checked)"><span class="grow"><b>${esc(k.title)}</b><small>${k.repeat==='DAILY'?'හැමදාම':'අද විතරයි'}${k.done&&k.doneAt?' · '+esc(k.doneAt.slice(11,16)):''}${k.by?' · ✅ '+esc(k.by)+' කළා':''}</small></span></label>`).join(''):'<div class="empty">අද වැඩ list එකක් නෑ 🎉</div>'}
  ${d.rows.length&&done===d.rows.length?'<div class="note ok mt">🎉 අද වැඩ ඔක්කොම ඉවරයි! නියමයි!</div>':''}</div>`; }
 return `<div class="grid g2" style="align-items:start"><div class="card"><h3 style="margin-bottom:10px">➕ අලුත් වැඩක්</h3>
 <div class="field"><label for="tkT">වැඩේ</label><input id="tkT" class="input" maxlength="120" placeholder="e.g. Return parcels check කරන්න"></div>
 <div class="grid" style="grid-template-columns:1fr 1fr;gap:12px"><div class="field"><label for="tkE">කාටද</label><select id="tkE" class="input"><option value="ALL">Everyone</option>${d.employees.map(e=>`<option value="${esc(e.id)}">${esc(e.name)}</option>`).join('')}</select></div>
 <div class="field"><label for="tkR">කොච්චර වෙලාවට</label><select id="tkR" class="input"><option value="ONCE">එක දවසක්</option><option value="DAILY">හැමදාම</option></select></div></div>
 <div class="field"><label for="tkD">දවස (පටන් ගන්න දවස)</label><input id="tkD" type="date" class="input" value="${d.today}" min="${d.today}"></div>
 <button class="btn btn-primary btn-block" onclick="addTask()">${ic('plus',18)} Save</button></div>
 <div class="card"><div class="card-h"><h3>Tasks — ${niceDate(d.date)}</h3><input type="date" class="input" style="width:auto" value="${d.date}" onchange="S.taskDate=this.value;go('tasks')"></div>
 ${d.rows.length?d.rows.map(k=>{ const n=k.people.filter(x=>x.done).length; return `<div class="list-item" style="align-items:flex-start"><div class="bub ${n===k.people.length?'c-green':'c-amber'}" style="width:36px;height:36px">${ic('task',17)}</div><div class="grow"><b>${esc(k.title)}</b><small>${esc(k.empName)} · ${k.repeat==='DAILY'?'Daily':'Once'} · ඉවරයි ${n}/${k.people.length}</small><small>${k.people.map(x=>(x.done?'✅ ':x.no?'❌ ':'⏳ ')+esc(x.name)+(x.at?' '+x.at:'')).join(' · ')}</small></div><a class="link" style="font-size:12px" onclick="delTask('${esc(k.id)}')">Remove</a></div>`; }).join(''):'<div class="empty">මේ දවසට tasks නෑ.</div>'}</div></div>`; }
async function tickTask(id,done){ const r=await run('task.done',{id,done}); if(r){ if(done){ beep(); toast('නියමයි! ✅','ok'); } reload(); } }
async function addTask(){ const r=await run('adm.addTask',{title:v('tkT'),emp:v('tkE'),repeat:v('tkR'),date:v('tkD')},'Task saved'); if(r) reload(); }
function delTask(id){ confirmDlg('Task එක අයින් කරන්නද?','','Remove',async()=>{ if(await run('adm.removeTask',{id},'Removed')) reload(); },true); }

/* ---------------- monthly calendar per employee ---------------- */
const CAL_K={ontime:['c-ontime','✓','වෙලාවට'],late:['c-late','!','පරක්කු/කලින්'],absent:['c-absent','✕','Absent'],incomplete:['c-incomplete','?','Check-out නෑ'],working:['c-working','●','වැඩ'],leave:['c-leave','L','නිවාඩු'],halfleave:['c-halfleave','½','බාගයක් නිවාඩු'],today:['c-today','',''],future:['c-future','',''],none:['c-none','',''],before:['c-before','','']};
function monthCalView(){ const d=S.d, admin=S.user.role==='ADMIN', first=new Date(d.ym+'-01T00:00:00'), lead=(first.getDay()+6)%7;
 const sum={ontime:0,late:0,absent:0,leave:0,halfleave:0,ot:0,otPay:0,fee:0}; d.days.forEach(x=>{ const k=x.k.split('+')[0]; if(sum[k]!=null) sum[k]++; sum.ot+=x.ot; sum.otPay+=x.otPay; sum.fee+=x.fee; });
 const cells=[]; for(let i=0;i<lead;i++) cells.push('<div class="mc-d mc-e"></div>');
 d.days.forEach((x,i)=>{ const k=x.k.split('+')[0], K=CAL_K[k]||CAL_K.none; cells.push(`<div class="mc-d ${K[0]}${x.date===localToday()?' mc-now':''}" onclick="calDay(${i})"><span>${i+1}</span><i>${K[1]}</i>${x.ot?'<em>OT</em>':''}${x.k.indexOf('+leave')>0?'<em class="lv">L</em>':''}</div>`); });
 return `<div class="card"><div class="card-h"><h3>${esc(d.name)} — ${ymLabel(d.ym)}</h3><div class="row">${admin?`<select class="input" style="width:auto" onchange="S.mcEmp=this.value;go('staffcal')">${d.employees.map(e=>`<option value="${esc(e.id)}" ${e.id===d.empId?'selected':''}>${esc(e.name)}</option>`).join('')}</select>`:''}<select class="input" style="width:auto" onchange="S.mcYM=this.value;go('${admin?'staffcal':'mycal'}')">${monthOptions(S.mcYM||d.ym)}</select></div></div>
 <div class="mc-w">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=>`<b>${x}</b>`).join('')}</div><div class="mc">${cells.join('')}</div>
 <div class="mc-leg">${['ontime','late','absent','incomplete','leave','halfleave'].map(k=>`<span><i class="${CAL_K[k][0]}"></i>${CAL_K[k][2]}</span>`).join('')}<span><em>OT</em> Overtime</span></div>
 <div class="grid g4 mt">${statCard('check','c-green',sum.ontime,'වෙලාවට ආපු දවස්')}${statCard('half','c-amber',sum.late,'පරක්කු / කලින්')}${statCard('calendar','c-violet',sum.leave+sum.halfleave/2,'නිවාඩු')}${statCard('clock','c-teal','+ '+lkr(sum.otPay),'OT '+minTxt(sum.ot))}</div></div>`; }
function calDay(i){ const x=S.d.days[i], k=x.k.split('+')[0], K=CAL_K[k]||CAL_K.none;
 modal(`<h3>${niceDate(x.date)}</h3><p class="muted">${K[2]||(k==='future'?'ඉස්සරහට එන දවසක්':k==='before'?'වැඩට එන්න කලින්':'වාර්තාවක් නෑ')}${x.leave?' · Approved leave ('+(x.leave==='FULL'?'full':'half')+')':''}</p>
 ${x.in?`<div class="kv"><span>Check-in</span><b>${fmt12(x.in)}</b></div><div class="kv"><span>Check-out</span><b>${fmt12(x.out)}</b></div>`:''}
 ${x.late?`<div class="kv"><span>පරක්කු</span><b>${minTxt(x.late)}</b></div>`:''}${x.early?`<div class="kv"><span>කලින් ගියා</span><b>${minTxt(x.early)}</b></div>`:''}${x.fee?`<div class="kv"><span>අඩු කිරීම</span><b class="neg">− ${lkr(x.fee)}</b></div>`:''}${x.ot?`<div class="kv"><span>OT ${minTxt(x.ot)}</span><b class="pos">+ ${lkr(x.otPay)}</b></div>`:''}
 <div class="acts"><button class="btn btn-primary" onclick="closeModal()">Close</button></div>`); }

/* ---------------- payslip ---------------- */
printSalary = function(p){ const neg=x=>x?'− '+lkr(x):'—', R=p.rules;
 const earn=[['Basic salary',lkr(p.basic)],['Unused leave bonus ('+p.unused+' day(s))',p.bonus?'+ '+lkr(p.bonus):'—'],['Overtime ('+minTxt(p.otMin||0)+')',p.otPay?'+ '+lkr(p.otPay):'—'],['Perfect attendance bonus',p.perfectBonus?'+ '+lkr(p.perfectBonus):'—'],['Delivery target bonus',p.deliveryBonus?'+ '+lkr(p.deliveryBonus):'—']];
 const ded=[['Full-day absences ('+p.absentDays.length+')',neg(p.absentDed)],['Late / early ('+p.halfDays.length+' day(s))',neg(p.halfDed)],['Extra full-day leave ('+p.extraFull.length+')',neg(p.extraFullDed)],['Extra half-day leave ('+p.extraHalf.length+')',neg(p.extraHalfDed)],['Loans / advances ('+p.loans.length+')',neg(p.loanTotal)]];
 if(p.carryIn) ded.push(['Balance from last month',neg(p.carryIn)]);
 const tb=(h,rows)=>`<table class="ps-t"><thead><tr><th>${h}</th><th style="text-align:right">LKR</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r[0])}</td><td style="text-align:right">${r[1]}</td></tr>`).join('')}</tbody></table>`;
 printDoc('Payslip '+ymLabel(p.ym), `<div class="ps"><div class="ps-who"><div><small>Employee</small><b>${esc(p.name)}</b><span>${esc(p.empId)}</span></div><div><small>Month</small><b>${ymLabel(p.ym)}</b><span>${p.status==='FINALIZED'?'Finalized '+esc(p.finalizedAt||''):'Estimate — not final'}</span></div></div>
 <div class="ps-cols">${tb('Earnings',earn)}${tb('Deductions',ded)}</div>
 <div class="ps-net"><span>NET SALARY</span><b>${lkr(p.payable)}</b></div>${p.carryOut?`<p>Balance carried to next month: <b>${lkr(p.carryOut)}</b></p>`:''}
 <p class="ps-small">Leave used ${p.used} of ${R.leave} · Worked days ${p.workedDays||0}${p.delivery&&p.delivery.pct!=null?' · Delivery '+p.delivery.pct+'% (target above '+p.delivery.target+'%)':''}</p>
 <div class="ps-sign"><div>Employee signature</div><div>Authorised by — R.G.H Online Shop</div></div></div>`); };

/* ---------------- stickers ---------------- */
const STK = [
['📦','Parcel එක ගියා!'],['🚚','Courier අයියා එනවා'],['📞','Customer call එක ගන්නෑ'],['😴','Customer නිදි'],['💰','COD සල්ලි ආවා!'],['😭','ආයෙත් Return'],['✅','Delivered!'],['🙏','Order එක confirm ද?'],['🤯','අද Order 300යි!'],['☕','Tea break එකක්?'],
['🍛','බත් කාලද?'],['🏃','Packing speed 100%'],['🎯','Target එක ගහමු'],['🔥','අද Sale එක ගිනි'],['😅','Address එක වැරදියි'],['📵','Phone off customer'],['🗓️','"හෙට ගන්නම්" කිව්වා'],['🤦','"මං order කළේ නෑ"'],['🧾','Bill එක දාන්න අමතක වුණා'],['📮','Branch එකට ගියා'],
['🛵','Rider අයියා පාර වැරදිලා'],['🎉','Delivery % උඩ!'],['💪','Team එක සුපිරි'],['👏','නියමයි!'],['😂','හිනා ගියා'],['🙄','ආයෙත් Reschedule'],['⏰','8.45 ට කලින් ආවා'],['🐢','Courier එක හෙමින්'],['📈','Sales වැඩිවෙනවා'],['🫧','Bubble wrap දෙන්න'],
['📭','Box ඉවරයි!'],['🖊️','Label එක ලියන්න'],['🤝','Deal එක OK'],['❤️','Thank you customer'],['🙈','වැරදි item එක ගියා'],['🔍','Tracking number?'],['😌','Return charge නෑ, සතුටුයි'],['😤','Customer තරහයි'],['🧘','Cool වෙන්න'],['🌧️','වැස්ස, delivery late'],
['🏆','අද Star මම'],['🎂','Happy Birthday!'],['🍰','කේක් කෑල්ලක්?'],['🛒','Cart එකේ විතරයි'],['📱','Facebook ad order'],['💬','Comment එකට reply කරන්න'],['👀','Seen, reply නෑ'],['🤑','Profit!'],['🧮','ගණන් හරිද?'],['🥳','පඩි දවස!'],
['😇','මම හොඳ ළමයෙක්'],['🤐','Secret sale'],['⚡','Fast delivery'],['🧯','Problem එක fix කළා'],['🚀','Orders rocket'],['🫡','හරි sir!'],['🙌','Super Deal!'],['🐝','වැඩ busy'],['😵','Order මඩුව'],['🔔','අලුත් Order එකක්!'],
['📝','Note එක ලියාගන්න'],['🤗','Welcome back customer'],['🙃','"Cash නෑ" කියනවා'],['🏠','ගෙදර කවුරුත් නෑ'],['🐕','බල්ලා නිසා rider ආවේ නෑ'],['🧳','Return parcel ගොඩ'],['🔧','Damage claim එකක්'],['📸','Video එක ගන්න'],['🕵️','Parcel එක හොයනවා'],['🌟','5 star review!'],
['💯','100% Original'],['🎁','Gift එකක් වගේ pack කරන්න'],['🌅','සුබ උදෑසනක්'],['🌙','සුබ රාත්‍රියක්'],['🍵','කිරි තේ එකක්'],['🥵','රස්නෙයි'],['😎','Boss mode'],['🤓','Excel master'],['☎️','Call 3ක් එකපාර'],['🧠','Smart idea!'],
['📉','Return අඩු කරමු'],['🎊','Order 500!'],['🤞','Deliver වෙයි වගේ'],['😬','Branch එක වැහුවා'],['🛑','පෝය, branch නෑ'],['📆','ඉරිදා නිවාඩු'],['🧃','Juice break'],['🫶','Team love'],['😁','OT සල්ලි!'],['⌛','තව ටිකයි'],
['🏁','අද වැඩ ඉවරයි'],['🔄','Exchange එකක්'],['📣','Notice එක බලන්න'],['✍️','Task done'],['🧹','Shop එක clean'],['🙋','මම කරන්නම්'],['🤷','මට තේරුණේ නෑ'],['👍','OK'],['👎','නෑ'],['🫠','මහන්සියි']];
const STK_BG=['#fde68a','#bfdbfe','#fecaca','#bbf7d0','#ddd6fe','#fbcfe8','#a5f3fc','#fed7aa'];
const stkB = n => { const s=STK[n]; return s?`<div class="stk" style="background:${STK_BG[n%STK_BG.length]}"><span>${s[0]}</span><b>${esc(s[1])}</b></div>`:''; };
const CSTK = { ver:'', map:{}, rows:[] };
async function loadCustomStickers(){ try{ const r=await api('stickers',{ver:CSTK.ver},true); if(!r.same){ CSTK.ver=r.ver; CSTK.rows=r.rows; CSTK.map={}; r.rows.forEach(x=>CSTK.map[x.id]=x.img); return true; } }catch(e){} return false; }
function stickerHTML(code){ code=String(code||''); if(code.indexOf('b:')===0) return `<div class="stk-m">${stkB(Number(code.slice(2)))}</div>`;
 const id=code.slice(2), img=CSTK.map[id]; if(!img){ if(!CSTK.pending){ CSTK.pending=true; loadCustomStickers().then(ch=>{ CSTK.pending=false; if(ch&&S.page==='chat'&&S.d&&S.d.msgs){ const b=document.getElementById('msgs'); if(b){ const end=b.scrollHeight-b.scrollTop-b.clientHeight<80; b.innerHTML=msgsHTML(S.d.msgs.rows); if(end) scrollMsgs(); } } }); } return '<div class="stk-m"><div class="stk"><span>🖼️</span><b>Sticker</b></div></div>'; }
 return `<div class="stk-m"><img class="stk-img" src="${img}" alt="Sticker"></div>`; }
async function openStickers(tab){ S.stkTab=tab||S.stkTab||'b'; if(S.stkTab==='c') await loadCustomStickers();
 const mine=CSTK.rows.filter(x=>x.owner===S.user.id);
 modal(`<div class="stk-tabs"><a class="${S.stkTab==='b'?'on':''}" onclick="openStickers('b')">😄 RGH Stickers (100)</a><a class="${S.stkTab==='c'?'on':''}" onclick="openStickers('c')">🖼️ අපේ Stickers</a></div>
 <div class="stk-grid">${S.stkTab==='b'?STK.map((s,i)=>`<a onclick="sendSticker('b:${i}')">${stkB(i)}</a>`).join(''):`<a class="stk-add" onclick="stickerMaker()"><span>➕</span><b>අලුත් sticker එකක් හදන්න</b></a>${CSTK.rows.map(x=>`<a onclick="sendSticker('c:${esc(x.id)}')"><img class="stk-img" src="${x.img}" alt=""><small>${esc(x.name)}${x.owner===S.user.id||S.user.role==='ADMIN'?` · <span onclick="event.stopPropagation();delSticker('${esc(x.id)}')" class="link">✕</span>`:''}</small></a>`).join('')}`}</div>
 ${S.stkTab==='c'?`<div class="hint">${ic('info',15)}<span>ඔබේ stickers ${mine.length} / 40</span></div>`:''}
 <div class="acts"><button class="btn btn-ghost" onclick="closeModal()">Close</button></div>`); }
async function sendSticker(code){ closeModal(); const r=await run('chat.send',{channel:S.chatCh,sticker:code}); if(r){ await refreshChat(); scrollMsgs(); } }
function delSticker(id){ confirmDlg('Sticker එක අයින් කරන්නද?','','Remove',async()=>{ if(await run('sticker.delete',{id},'Removed')){ CSTK.ver=''; openStickers('c'); } },true); }
function stickerMaker(){ S.stkImg=null; modal(`<h3>🖼️ අලුත් sticker එකක්</h3><canvas id="stkCv" width="320" height="320" class="stk-cv"></canvas>
 <label class="btn btn-ghost btn-block mt" style="cursor:pointer">${ic('camera',18)} Photo එකක් තෝරන්න<input type="file" accept="image/*" hidden onchange="stkPick(this)"></label>
 <div class="field mt"><label for="stkTop">උඩ ලියන දේ</label><input id="stkTop" class="input" maxlength="30" oninput="stkDraw()"></div>
 <div class="field"><label for="stkBot">යට ලියන දේ</label><input id="stkBot" class="input" maxlength="30" oninput="stkDraw()" placeholder="e.g. Parcel එක ගියා!"></div>
 <div class="acts"><button class="btn btn-ghost" onclick="openStickers('c')">Back</button><button class="btn btn-primary" onclick="stkSave()">Save sticker</button></div>`); stkDraw(); }
function stkPick(inp){ const f=inp.files&&inp.files[0]; inp.value=''; if(!f) return; const img=new Image(), u=URL.createObjectURL(f); img.onload=()=>{ S.stkImg=img; stkDraw(); }; img.src=u; }
function stkDraw(){ const c=document.getElementById('stkCv'); if(!c) return; const g=c.getContext('2d'), W=320; g.fillStyle='#fde68a'; g.fillRect(0,0,W,W);
 if(S.stkImg){ const im=S.stkImg, s=Math.min(im.width,im.height); g.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,W,W); } else { g.font='120px serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('😄',W/2,W/2); }
 const txt=(t,y)=>{ if(!t) return; let fs=38; g.font=`900 ${fs}px "Noto Sans Sinhala",sans-serif`; while(g.measureText(t).width>W-20&&fs>16){ fs-=2; g.font=`900 ${fs}px "Noto Sans Sinhala",sans-serif`; } g.textAlign='center'; g.textBaseline='middle'; g.lineWidth=7; g.strokeStyle='#000'; g.lineJoin='round'; g.strokeText(t,W/2,y); g.fillStyle='#fff'; g.fillText(t,W/2,y); };
 txt((v('stkTop')||'').trim(),34); txt((v('stkBot')||'').trim(),W-34); }
async function stkSave(){ const c=document.getElementById('stkCv'); if(!S.stkImg&&!(v('stkTop')||v('stkBot'))) return toast('Photo එකක් හරි text එකක් හරි දාන්න.','err');
 let q=.8, d=c.toDataURL('image/jpeg',q); while(d.length>88000&&q>.3){ q-=.1; d=c.toDataURL('image/jpeg',q); }
 const r=await run('sticker.add',{image:d},'Sticker saved 🎉'); if(r){ CSTK.ver=''; openStickers('c'); } }
const _chatView = chatView;
chatView = function(){ return _chatView().replace('<textarea id="chatText"',`<button class="icon-btn" title="Stickers" aria-label="Stickers" onclick="openStickers()">${ic('smile',22)}</button><textarea id="chatText"`); };

/* ---------------- admin: employee details + phones ---------------- */
const _editEmp = editEmp;
editEmp = function(id){ _editEmp(id); const e=id?S.d.rows.find(x=>x.id===id):null, ph=document.getElementById('ePhone'); if(!ph) return;
 const f=ph.closest('.field'), x=e||{};
 f.insertAdjacentHTML('afterend',`<div class="grid" style="grid-template-columns:1fr 1fr;gap:12px"><div class="field"><label for="eNIC">NIC number</label><input id="eNIC" class="input" maxlength="12" value="${esc(x.nic||'')}" style="text-transform:uppercase" placeholder="200012345678"></div>
 <div class="field"><label for="eBday">Birthday</label><input id="eBday" type="date" class="input" value="${esc(x.birthday||'')}"></div></div>
 <div class="field"><label for="eAddr">Address</label><input id="eAddr" class="input" maxlength="200" value="${esc(x.address||'')}"></div>
 <div class="grid" style="grid-template-columns:1fr 1fr;gap:12px"><div class="field"><label for="eEmN">Emergency contact name</label><input id="eEmN" class="input" maxlength="60" value="${esc(x.emName||'')}"></div>
 <div class="field"><label for="eEmP">Emergency phone</label><input id="eEmP" class="input" inputmode="tel" value="${x.emPhone?'0'+esc(x.emPhone.slice(2)):''}" placeholder="07X XXX XXXX"></div></div>`); };
saveEmp = async function(id){ if(document.getElementById('eProb') && !(Number(v('eProb'))>0)) return toast('Enter the basic salary for the first months.','err');
 const r=await run('adm.saveEmployee',{id:id||null,name:(v('eName')||'').trim().toUpperCase(),salary:Number(v('eSal')),regularSalary:Number(v('eReg')),probationSalary:Number(v('eProb'))||0,joinDate:v('eJoin'),phone:v('ePhone'),status:id?v('eAct'):'ACTIVE',
  nic:v('eNIC'),birthday:v('eBday'),address:v('eAddr'),emName:v('eEmN'),emPhone:v('eEmP')},'Employee saved'); if(!r) return;
 if(r.tempPassword) showTemp(r.username,r.tempPassword); else closeModal(); reload(); };
const _avEmp = AV.employees;
AV.employees = function(){ const d=S.d, req=d.devReq||[];
 return _avEmp()+`<div class="grid g2 mt" style="align-items:start"><div class="card"><div class="card-h"><h3>📱 Phone requests</h3></div>
 ${req.length?req.map(q=>`<div class="list-item">${avatar(q.name)}<div class="grow"><b>${esc(q.name)}</b><small>${esc(q.device)} · ${esc(String(q.at).slice(0,16))}</small></div><button class="btn btn-green btn-sm" onclick="decideDev('${esc(q.key)}','APPROVED')">Allow</button><button class="btn btn-ghost btn-sm" onclick="decideDev('${esc(q.key)}','REJECTED')">Reject</button></div>`).join(''):'<div class="empty">No requests.</div>'}
 <div class="hint">${ic('info',15)}<span>Allow කළාම ඒ කෙනාට අලුත් phone එකෙන් විතරයි login වෙන්න පුළුවන් (පරණ phone එකෙන් බෑ). Admin ට phone කීපයක් පාවිච්චි කරන්න පුළුවන්.</span></div></div>
 <div class="card"><div class="card-h"><h3>Staff phones</h3></div>${d.rows.filter(e=>e.status==='ACTIVE').map(e=>`<div class="list-item">${avatar(e.name)}<div class="grow"><b>${esc(e.name)}</b><small>${e.device?esc(e.device):'තාම phone එකක් සම්බන්ධ නෑ'}</small><small class="${e.push?'pos':'neg'}">${e.push?'🔔 Notification on':'🔕 Notification off — එයාගේ phone එකේ on කරන්න ඕන'}</small></div>${e.device?`<a class="link" style="font-size:12.5px" onclick="resetDev('${esc(e.id)}','${esc(e.name)}')">Reset</a>`:''}</div>`).join('')}</div></div>`; };
async function decideDev(key,status){ if(await run('adm.decideDevice',{key,status},status==='APPROVED'?'New phone allowed':'Request rejected')) reload(); }
function resetDev(id,name){ confirmDlg('Phone එක reset කරන්නද?',`<b>${esc(name)}</b> ඊළඟට login වෙන phone එක සම්බන්ධ වෙනවා.`,'Reset',async()=>{ if(await run('adm.resetDevice',{id},'Phone reset')) reload(); }); }

/* ---------------- pages ---------------- */
const _pages = pages;
pages = function(){ const P=_pages(), admin=S.user&&S.user.role==='ADMIN', out={};
 const add = admin ? {
  notices:{t:'Notice Board',i:'notice',load:()=>api('notices'),v:()=>noticesView()},
  tasks:{t:'Daily Tasks',i:'task',load:()=>api('tasks',{date:S.taskDate}),v:()=>tasksView()},
  staffcal:{t:'Staff Calendar',i:'month',load:()=>api('monthCal',{empId:S.mcEmp,ym:S.mcYM}),v:()=>monthCalView()},
  stars:{t:'Star of the Month',i:'star',load:()=>api('stars',{ym:S.starYM}),v:()=>starsView()},
  profile:{t:'My Profile',i:'user',load:()=>api('profile'),v:()=>EV.profile()}
 } : {
  mycal:{t:'My Month',i:'month',load:()=>api('monthCal',{ym:S.mcYM}),v:()=>monthCalView()},
  tasks:{t:'Today\'s Tasks',i:'task',load:()=>api('tasks'),v:()=>tasksView()},
  notices:{t:'Notices',i:'notice',load:()=>api('notices'),v:()=>noticesView()},
  stars:{t:'Star of the Month',i:'star',load:()=>api('stars',{ym:S.starYM}),v:()=>starsView()}
 };
 if(admin) P.employees.load=async()=>{ const [a,b]=await Promise.all([api('adm.employees'),api('adm.devices')]); a.devReq=b.rows; return a; };
 else P.profile.load=()=>api('profile');
 Object.keys(P).forEach(k=>{ if(k==='password') Object.assign(out,add); out[k]=P[k]; });
 return out; };
const _pageKey0 = pageKey;
pageKey = p => _pageKey0(p)+'|'+JSON.stringify([S.taskDate,S.mcEmp,S.mcYM,S.starYM]);

/* ---------------- hooks ---------------- */
const _handle = handlePageCode;
handlePageCode = function(code){ code=String(code||'').replace(/^#/,''); if(code==='ot'){ S.otShown=''; return go('dashboard'); } if(code==='notices'||code==='tasks'){ return go(code); } return _handle(code); };
const _showFresh = showFresh;
showFresh = function(n){ _showFresh(n); if(!document.hidden){ if(n.page==='ot'){ S.otShown=''; if(S.page==='dashboard') reload(); } if(n.page==='notices'){ noticeChecked=0; checkNotices(); } } };
const _loadPage = loadPage;
loadPage = async function(bg){ await _loadPage(bg); if(S.page==='dashboard') setTimeout(checkNotices,600); };
const _startSync = startSync;
startSync = function(){ _startSync(); loadPhotoMap(); };
setInterval(()=>{ if(S.token&&!document.hidden) loadPhotoMap(); }, 300000);
setInterval(()=>{ if(S.page==='dashboard'&&S.user&&S.user.role==='EMPLOYEE'&&!document.hidden) checkNotices(); }, 130000);

/* ---------------- better GPS: watch for a few seconds and keep the most accurate reading ---------------- */
getLoc = function(maxWait, goodAcc){ maxWait=maxWait||10000; goodAcc=goodAcc||50;
 return new Promise((ok,bad)=>{
  if(!navigator.geolocation) return bad(new Error('This phone/browser cannot share location.'));
  busy(true); let best=null, id=null, done=false;
  const finish=(err)=>{ if(done) return; done=true; try{ navigator.geolocation.clearWatch(id); }catch(e){} clearTimeout(t); busy(false); best?ok(best):bad(err||new Error('Could not get your location. Turn on GPS and try again.')); };
  const t=setTimeout(()=>finish(),maxWait);
  id=navigator.geolocation.watchPosition(p=>{ const r={lat:p.coords.latitude,lng:p.coords.longitude,acc:Math.round(p.coords.accuracy)}; if(!best||r.acc<best.acc) best=r; if(best.acc<=goodAcc) finish(); },
   e=>{ if(e.code===1) finish(Object.assign(new Error('Location is blocked. Allow it: Chrome ⋮ → Settings → Site settings → Location → allow this app. Also turn on phone GPS.'),{blocked:true})); },
   {enableHighAccuracy:true,timeout:maxWait,maximumAge:0});
 }); };

/* ---------------- shop location: live GPS reading, or paste from Google Maps ---------------- */
let shopWatch=null, shopBest=null;
function stopShopWatch(){ if(shopWatch!=null){ try{ navigator.geolocation.clearWatch(shopWatch); }catch(e){} shopWatch=null; } }
setShopHere = function(){ shopBest=null; stopShopWatch();
 modal(`<h3>📍 Shop location</h3>
 <p class="muted" style="font-size:13.5px">Shop එක ඇතුළේ (හොඳයි නම් දොර ළඟ / window ළඟ) phone එකේ GPS on කරලා ඉන්න. GPS accuracy එක ±100 m ට අඩු වුණාම Save කරන්න පුළුවන්.</p>
 <div class="gps-live" id="gpsLive"><div class="spin sm"></div><span>GPS හොයනවා…</span></div>
 <button class="btn btn-primary btn-block mt" id="gpsSave" disabled onclick="saveShopLoc(shopBest)">${ic('check',18)} මේ location එක Save කරන්න</button>
 <details class="det mt"><summary>GPS වැඩ නැත්නම් — Google Maps එකෙන් දාන්න</summary>
 <p class="muted" style="font-size:13px">Google Maps එකේ shop එක තියෙන තැන ඇඟිල්ලෙන් ඔබාගෙන ඉන්න (pin එකක් වැටෙනවා). උඩ පේන අංක දෙක (උදා: <b>5.94512, 80.54321</b>) copy කරලා මෙතන paste කරන්න. Maps link එකත් paste කරන්න පුළුවන්.</p>
 <input id="shopManual" class="input" placeholder="5.94512, 80.54321" inputmode="text">
 <button class="btn btn-ghost btn-block mt" onclick="saveShopManual()">${ic('check',18)} මේ අංක Save කරන්න</button></details>
 <div class="acts"><button class="btn btn-ghost" onclick="stopShopWatch();closeModal()">Cancel</button></div>`);
 if(!navigator.geolocation){ document.getElementById('gpsLive').innerHTML='<span class="neg">මේ phone එකෙන් location දෙන්න බෑ. පහළින් Google Maps අංක දාන්න.</span>'; return; }
 shopWatch=navigator.geolocation.watchPosition(p=>{ const r={lat:p.coords.latitude,lng:p.coords.longitude,acc:Math.round(p.coords.accuracy)}; if(!shopBest||r.acc<shopBest.acc) shopBest=r;
   const box=document.getElementById('gpsLive'), btn=document.getElementById('gpsSave'); if(!box){ stopShopWatch(); return; }
   const ok=shopBest.acc<=100; box.innerHTML=`<span style="font-size:22px">${ok?'✅':'⏳'}</span><span>Accuracy <b class="${ok?'pos':'neg'}">±${shopBest.acc} m</b>${ok?'':' — තව ටිකක් ඉන්න…'}<br><a class="link" href="${mapLink(shopBest.lat,shopBest.lng)}" target="_blank" rel="noopener">${shopBest.lat.toFixed(6)}, ${shopBest.lng.toFixed(6)} (Map එකේ බලන්න)</a></span>`; if(btn) btn.disabled=!ok; },
  e=>{ const box=document.getElementById('gpsLive'); if(box) box.innerHTML=`<span class="neg">${e.code===1?'Location අවසර නෑ. Chrome ⋮ → Settings → Site settings → Location → මේ app එකට Allow කරන්න. Phone එකේ GPS (Location) on කරන්න.':'GPS ලැබෙන්නේ නෑ. Phone එකේ Location on කරලා එළියට ළං වෙන්න, නැත්නම් පහළින් Google Maps අංක දාන්න.'}</span>`; },
  {enableHighAccuracy:true,timeout:60000,maximumAge:0});
};
function parseLatLng(s){ s=String(s||'').trim(); let m=s.match(/@(-?\d+\.\d+),\s*(-?\d+\.\d+)/)||s.match(/[?&](?:q|query|ll)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/i)||s.match(/(-?\d{1,2}\.\d{3,})\s*[, ]\s*(-?\d{1,3}\.\d{3,})/);
 if(!m) return null; const lat=Number(m[1]), lng=Number(m[2]); if(!isFinite(lat)||!isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180) return null; return {lat,lng,acc:10}; }
function saveShopManual(){ const loc=parseLatLng(v('shopManual')); if(!loc) return toast('අංක දෙක හරියට දාන්න. උදා: 5.94512, 80.54321','err'); saveShopLoc(loc); }
function saveShopLoc(loc){ if(!loc) return; stopShopWatch();
 confirmDlg('Shop location එක Save කරන්නද?',`<a class="link" href="${mapLink(loc.lat,loc.lng)}" target="_blank" rel="noopener">${loc.lat.toFixed(6)}, ${loc.lng.toFixed(6)}</a>${loc.acc>10?' (±'+loc.acc+' m)':''}<br><br>Map link එක open කරලා ඒක ඔයාගේ shop එකද කියලා බලන්න.`,'Save',async()=>{ if(await run('adm.setShopLocation',{location:loc},'Shop location saved ✅')) reload(); }); }

/* ---------------- old saved copy of the app → get the new one ---------------- */
(function(){ try{ if('serviceWorker' in navigator) navigator.serviceWorker.getRegistration().then(r=>r&&r.update()).catch(()=>{}); }catch(e){} })();
async function freshConfigCheck(){
 if(fbOn()) return; let k='rgh_cfgfix'; try{ if(sessionStorage.getItem(k)) return; sessionStorage.setItem(k,'1'); }catch(e){ return; }
 try{ const t=await fetch('config.js?n='+Date.now(),{cache:'no-store'}).then(r=>r.text()); if(/vapidKey:\s*'[A-Za-z0-9_-]{20,}'/.test(t)){ const regs=navigator.serviceWorker?await navigator.serviceWorker.getRegistrations():[]; for(const r of regs) try{ await r.update(); }catch(e){} if(window.caches) for(const c of await caches.keys()) await caches.delete(c); location.reload(); } }catch(e){}
}
setTimeout(freshConfigCheck,1500);

/* ---------------- faster opening: keep the last screens on this phone ---------------- */
const pcKey = () => S.user ? 'rgh_pc_' + S.user.id : '';
let pcRestored = '', pcSaveT = null;
function restorePC(){ const k=pcKey(); if(!k||pcRestored===k) return; pcRestored=k; try{ const o=JSON.parse(store.get(k)||'{}'); Object.keys(o).forEach(x=>{ if(!(x in PC)) PC[x]=o[x]; }); }catch(e){} }
function savePC(){ clearTimeout(pcSaveT); pcSaveT=setTimeout(()=>{ const k=pcKey(); if(!k) return; try{ const keep={}; Object.keys(PC).filter(x=>!/^(chat|password)\|/.test(x)).slice(-25).forEach(x=>keep[x]=PC[x]); store.set(k,JSON.stringify(keep)); }catch(e){ try{ store.del(k); }catch(_){} } },400); }
const _loadPage2 = loadPage;
loadPage = async function(bg){
 restorePC();
 if(!bg && S.d===null && !NO_CACHE[S.page]){ const c=PC[pageKey()]; if(c){ try{ S.d=JSON.parse(c); render(); bg=true; }catch(e){ S.d=null; } } }
 await _loadPage2(bg); savePC();
};
const _clearSession = clearSession;
clearSession = function(){ const k=pcKey(); if(k) store.del(k); pcRestored=''; _clearSession(); };
const _run = run;
run = async function(a,d,m){ const r=await _run(a,d,m); savePC(); return r; };

/* ---------------- easier password change (show / hide, live checks, Sinhala help) ---------------- */
const pwField = (id,label,ac) => `<div class="field"><label for="${id}">${label}</label><div class="inp-ic pw-wrap">${ic('lock',18)}<input type="password" id="${id}" class="input" autocomplete="${ac}" autocapitalize="off" autocorrect="off" spellcheck="false" oninput="pwLive()"><button type="button" class="eye" aria-label="Show password" onclick="pwEye('${id}',this)">${ic('eye',18)}</button></div></div>`;
function pwEye(id,b){ const i=document.getElementById(id); if(!i) return; i.type=i.type==='password'?'text':'password'; b.classList.toggle('on',i.type==='text'); }
function pwShowAll(on){ ['pw0','pw1','pw2'].forEach(id=>{ const i=document.getElementById(id); if(i) i.type=on?'text':'password'; }); document.querySelectorAll('.pw-wrap .eye').forEach(b=>b.classList.toggle('on',on)); }
function pwChecks(){ const n1=(v('pw1')||'').trim(), n2=(v('pw2')||'').trim(), un=String((S.user&&S.user.username)||(S.user&&S.user.name)||'').toUpperCase();
 return [[n1.length>=8,'අකුරු/ඉලක්කම් 8ක් හෝ වැඩියි','අලුත් password එකට අකුරු/ඉලක්කම් 8ක් හෝ වැඩියෙන් ඕනෙ.'],[/[A-Za-z]/.test(n1),'අකුරක් තියෙනවා (a-z)','අලුත් password එකට අකුරක් (a-z) ඕනෙ.'],[/\d/.test(n1),'ඉලක්කමක් තියෙනවා (0-9)','අලුත් password එකට ඉලක්කමක් (0-9) ඕනෙ.'],[!!n1&&!(un&&n1.toUpperCase().indexOf(un)>=0),'ඔබේ නම password එකේ නෑ','Password එකේ ඔබේ නම තියෙන්න බෑ. වෙන වචනයක් දාන්න.'],[!!n1&&n1===n2,'Password දෙකම එක වගේ','අලුත් password දෙක එක වගේ නෑ. ආයෙ type කරන්න.']]; }
const pwRulesHTML = () => pwChecks().map(c=>`<div class="${c[0]?'ok':''}">${c[0]?'✅':'⬜'} ${c[1]}</div>`).join('');
function pwLive(){ const box=document.getElementById('pwRules'); if(box) box.innerHTML=pwRulesHTML(); }
passwordView = function(){ const must=S.user.mustChange;
 return `<div class="card" style="max-width:460px">${must?`<div class="note warn" style="margin-bottom:14px">${ic('key',18)}<span><b>ආයුබෝවන්!</b> App එක පාවිච්චි කරන්න කලින් ඔබේම password එකක් හදාගන්න.</span></div>`:''}<h3 style="margin-bottom:14px">Password එක වෙනස් කරන්න</h3>
 ${pwField('pw0',must?'Admin දුන්න තාවකාලික password එක':'දැන් තියෙන password එක','current-password')}
 ${pwField('pw1','අලුත් password එක','new-password')}
 ${pwField('pw2','අලුත් password එක ආයෙත් type කරන්න','new-password')}
 <label class="row" style="gap:8px;margin:-4px 0 12px;font-size:14px;cursor:pointer"><input type="checkbox" onchange="pwShowAll(this.checked)" style="width:20px;height:20px"> Password පෙන්නන්න (type කරන දේ බලන්න)</label>
 <div class="pw-rules" id="pwRules">${pwRulesHTML()}</div>
 <button class="btn btn-primary btn-block mt" onclick="changePw()">${ic('key',18)} Password එක Save කරන්න</button>
 ${must?`<button class="btn btn-ghost btn-block mt" onclick="logout()">${ic('logout',18)} Logout</button>`:''}</div>`; };
const PW_ERR = {'Current password is wrong.':'තාවකාලික / දැන් තියෙන password එක වැරදියි. "Password පෙන්නන්න" tick කරලා අකුරු හරියට බලන්න (capital / simple).','New password must be different.':'අලුත් password එක පරණ එකට වෙනස් වෙන්න ඕනෙ.','Password must not contain your username.':'Password එකේ ඔබේ නම තියෙන්න බෑ.','Password must contain letters and numbers.':'Password එකේ අකුරු සහ ඉලක්කම් දෙකම තියෙන්න ඕනෙ.','Password must be 8–100 characters.':'Password එකට අකුරු/ඉලක්කම් 8ක් හෝ වැඩියෙන් ඕනෙ.','Too many wrong attempts. Please wait 15 minutes.':'වැරදි පාර ගොඩක් ගැහුවා. විනාඩි 15ක් ඉඳලා ආයෙ try කරන්න, නැත්නම් admin ට password එක reset කරන්න කියන්න.'};
changePw = async function(){ const cur=(v('pw0')||'').trim(), n1=(v('pw1')||'').trim(), n2=(v('pw2')||'').trim();
 if(!cur) return toast(S.user.mustChange?'Admin දුන්න තාවකාලික password එක type කරන්න.':'දැන් තියෙන password එක type කරන්න.','err');
 const bad=pwChecks().find(c=>!c[0]); if(bad){ pwLive(); return toast(bad[2],'err'); }
 try{ await api('changePassword',{current:cur,newPassword:n1}); }catch(e){ if(e.code!=='AUTH') toast(PW_ERR[e.message]||e.message,'err'); return; }
 PC={}; toast('Password එක save වුණා ✅','ok'); S.user.mustChange=false; saveSession(S.token,S.user); go('dashboard'); };

/* ---------------- every notification pops up and stays until "OK" ---------------- */
const NQ = []; let nqShowing = null;
const ackKey = () => 'rgh_ack_' + (S.user ? S.user.id : '');
function acked(){ try{ return JSON.parse(store.get(ackKey())||'[]'); }catch(e){ return []; } }
function setAcked(list){ store.set(ackKey(), JSON.stringify(list.slice(-200))); }
const nKey = n => n.id || ('t'+n.at);
const NO_POP = { checkin:1, ot:1, notices:1 };
function enqueueNotif(n){ if(!n||!S.user) return; if(NO_POP[n.page]||n.page==='chat:TEAM') return;   // team group messages: no pop-up
 const k=nKey(n);
 if(acked().includes(k) || NQ.some(x=>nKey(x)===k) || (nqShowing&&nKey(nqShowing)===k)) return;
 if(S.page==='chat' && String(n.page||'')==='chat:'+S.chatCh && !document.hidden) return;   // already looking at that chat
 NQ.push(n); NQ.sort((a,b)=>a.at-b.at); pumpNotif(); }
function pumpNotif(){ if(nqShowing||!NQ.length||document.hidden) return; const m=document.getElementById('modal');
 if(m.innerHTML && !document.getElementById('nqPop')){ setTimeout(pumpNotif,2500); return; }
 const n=NQ.shift(); nqShowing=n; chime();
 const when=new Date(n.at).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
 modal(`<div id="nqPop" class="nq"><div class="nq-ic">${ic('bell',26)}</div><h3>${esc(n.title)}</h3><p>${esc(n.body).replace(/\n/g,'<br>')}</p><small class="muted">${esc(when)}${NQ.length?' · තව '+NQ.length+' ක් තියෙනවා':''}</small></div>
 <div class="acts">${n.page?`<button class="btn btn-ghost" onclick="ackNotif(true)">බලන්න</button>`:''}<button class="btn btn-primary" onclick="ackNotif(false)">${ic('check',18)} OK</button></div>`);
 const ov=document.querySelector('#modal .ov'); if(ov) ov.onclick=null; }
function ackNotif(open){ const n=nqShowing; nqShowing=null; closeModal(); if(!n) return;
 const a=acked(); a.push(nKey(n)); setAcked(a);
 if(n.id) api('notif.readOne',{id:n.id},true).then(()=>{ if(S.notifUnread>0){ S.notifUnread--; updateBadges(); } }).catch(()=>{});
 if(open) handlePageCode(n.page); else if(S.page==='dashboard' && !NQ.length) reload(); setTimeout(pumpNotif,300); }
const _showFresh2 = showFresh;
showFresh = function(n){ if(document.hidden) return _showFresh2(n); if(NO_POP[n.page]||n.page==='chat:TEAM') return _showFresh2(n); if(n.page==='autoout' && S.page==='dashboard') reload(); enqueueNotif(n); };
document.addEventListener('visibilitychange',()=>{ if(!document.hidden) setTimeout(pumpNotif,800); });
async function popUnread(){ if(!S.user||!S.token||S.user.mustChange) return; try{ const r=await api('notif.list',{},true); r.rows.filter(n=>!n.read).slice(0,10).forEach(enqueueNotif); }catch(e){} }
const _startSync2 = startSync;
startSync = function(){ _startSync2(); setTimeout(popUnread,2500); };

/* ---------------- employee dashboard: today's tasks + leave decisions ---------------- */
function dashTasks(list){ if(!list||!list.length) return ''; const done=list.filter(x=>x.done).length;
 return `<div class="card mt"><div class="card-h"><h3>✅ අද වැඩ</h3><b>${done} / ${list.length}</b></div>
 ${list.map(k=>`<label class="task ${k.done?'done':''}"><input type="checkbox" ${k.done?'checked':''} ${k.by?'disabled':''} onchange="tickTask('${esc(k.id)}',this.checked)"><span class="grow"><b>${esc(k.title)}</b><small>${k.emp==='ALL'?'හැමෝටම':'ඔබට'} · ${k.repeat==='DAILY'?'හැමදාම':'අද විතරයි'}</small></span></label>`).join('')}
 ${done===list.length?'<div class="note ok mt">🎉 අද වැඩ ඔක්කොම ඉවරයි!</div>':''}</div>`; }
function dashLeave(list){ if(!list||!list.length) return '';
 return `<div class="card mt"><div class="card-h"><h3>📅 ඔබේ නිවාඩු ඉල්ලීම්</h3><button class="btn btn-ghost btn-sm" onclick="go('history')">All →</button></div>
 ${list.map(l=>`<div class="list-item"><div style="font-size:24px">${l.status==='APPROVED'?'✅':'❌'}</div><div class="grow"><b>${niceDate(l.date)} · ${l.type==='FULL'?'සම්පූර්ණ දවස':'බාගයක්'}</b><small>${l.status==='APPROVED'?'Approve කළා':'Reject කළා'}${l.by?' · '+esc(l.by):''}</small></div>${chip(l.status)}</div>`).join('')}</div>`; }
const _evDash2 = EV.dashboard;
EV.dashboard = function(){ const d=S.d; const h=_evDash2(); const extra=dashTasks(d.tasks)+dashLeave(d.leaveNews); if(!extra) return h;
 const i=h.indexOf('<div class="card"><div class="card-h"><h3>Recent Attendance'); if(i<0) return injectTop(h,extra);
 const j=h.lastIndexOf('<div class="grid',i); const at=(j>=0&&i-j<120)?j:i; return h.slice(0,at)+'<div style="width:100%;margin-bottom:14px">'+extra+'</div>'+h.slice(at); };

/* ---------------- new version found by the service worker → reload when the user is not busy ---------------- */
if('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e=>{ if(!e.data||!e.data.updated) return;
 const tryReload=()=>{ if(typing()||nqShowing){ setTimeout(tryReload,5000); return; } location.reload(); }; tryReload(); });
let verChecked=0;
async function verCheck(){ if(Date.now()-verChecked<300000||!navigator.onLine) return; verChecked=Date.now();
 try{ const me=((document.querySelector('script[src*="extras.js"]')||{}).src||'').match(/v=(\d+)/); const t=await fetch('index.html?n='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.text():''); const m=t.match(/extras\.js\?v=(\d+)/);
  if(!me||!m||m[1]===me[1]) return;
  if(window.caches) for(const k of await caches.keys()){ const c=await caches.open(k); await c.put('./index.html', new Response(t,{headers:{'Content-Type':'text/html'}})); }
  const go2=()=>{ if(typing()||nqShowing){ setTimeout(go2,5000); return; } location.reload(); }; go2();
 }catch(e){} }
setTimeout(verCheck,3000);
document.addEventListener('visibilitychange',()=>{ if(!document.hidden) verCheck(); });


/* ================= notification sound: soft 3-note chime ================= */
let chimeWaiting = false;
function chime(strong){
 try{
  if(!audioCtx) audioCtx=new (window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==='suspended'){ audioCtx.resume().catch(()=>{}); if(audioCtx.state==='suspended'){ chimeWaiting=true; return; } }
  const notes = strong ? [784,988,1175,1568] : [880,1109,1319];        // G-B-D-G  /  A-C#-E (bright and friendly)
  const t0=audioCtx.currentTime+.02, master=audioCtx.createGain(); master.gain.value=.55; master.connect(audioCtx.destination);
  notes.forEach((f,i)=>{ const t=t0+i*.13;
   [[f,'sine',.34],[f*2,'sine',.08],[f*3,'triangle',.03]].forEach(([fr,type,vol])=>{   // soft bell: tone + two quiet overtones
    const o=audioCtx.createOscillator(), g=audioCtx.createGain(); o.type=type; o.frequency.value=fr;
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+.012); g.gain.exponentialRampToValueAtTime(0.0001,t+(i===notes.length-1?1.1:.55));
    o.connect(g); g.connect(master); o.start(t); o.stop(t+1.2); });
  });
  if(navigator.vibrate) try{ navigator.vibrate(strong?[180,90,180,90,260]:[120,70,160]); }catch(e){}
 }catch(e){}
}
document.addEventListener('pointerdown',()=>{ if(chimeWaiting){ chimeWaiting=false; setTimeout(()=>chime(),60); } },{capture:true});
beep = function(strong){ chime(strong); };

/* ================= notifications stay on once turned on ================= */
const pushKey = () => 'rgh_push_'+(S.user?S.user.id:'');
const _enablePush0 = enablePush;
enablePush = async function(silent){
 // already allowed on this phone: never ask again, just keep the phone connected quietly
 if(silent && 'Notification' in window && Notification.permission==='granted' && fbOn() && 'serviceWorker' in navigator) return quietFcmListen();
 await _enablePush0(silent);
 if('Notification' in window && Notification.permission==='granted'){ S.fcmBound=true; const last=JSON.parse(store.get(pushKey())||'{}'); store.set(pushKey(), JSON.stringify({on:1,t:Date.now(),tok:last.tok})); }
};
let fcmBusy=false;
async function quietFcmListen(){ if(fcmBusy||!S.user||pushPref()==='off') return; fcmBusy=true;
 try{ await loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js','notifications');
  await loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js','notifications');
  if(!firebase.apps.length) firebase.initializeApp({apiKey:FB.apiKey,authDomain:FB.authDomain,projectId:FB.projectId,messagingSenderId:FB.messagingSenderId,appId:FB.appId});
  const reg=await navigator.serviceWorker.ready, m=firebase.messaging(); S.fcmOn=true;
  let last={}; try{ last=JSON.parse(store.get(pushKey())||'{}'); }catch(e){}
  const t=await m.getToken({vapidKey:FB.vapidKey,serviceWorkerRegistration:reg});
  // tell the server only when the phone's key changed, or once every 12 hours (keeps it active, saves time)
  if(t && (t!==last.tok || Date.now()-(last.t||0) > 3600000)){ await api('push.register',{token:t},true); last.t=Date.now(); }
  store.set(pushKey(), JSON.stringify({on:1,t:last.t||Date.now(),tok:t||last.tok}));
  if(!S.fcmBound){ S.fcmBound=true; m.onMessage(p=>{ const n=p.notification||p.data||{}; showFresh({title:n.title||'RGH',body:n.body||'',page:(p.data||{}).page||'',at:Date.now()}); syncTick(); }); }
 }catch(e){} finally{ fcmBusy=false; }
}
document.addEventListener('visibilitychange',()=>{ if(!document.hidden && S.user && S.token && !S.user.mustChange) enablePush(true); });

/* ================= BUDGET MANAGER (budget holder + admin only) ================= */
const BCAT = { TRANSPORT:{n:'Transport',l:'T',c:'t'}, WAGE:{n:'වැටුප්',l:'W',c:'w'}, OTHER:{n:'වෙනත්',l:'O',c:'o'} };
const bnum = n => Math.round(Number(n)||0).toLocaleString('en-US');
const canBudget = () => !!(S.user && (S.user.role==='ADMIN' || S.user.budget));
const _pagesB = pages;
pages = function(){ const P=_pagesB(); if(!canBudget()) return P;
 const out={}; Object.keys(P).forEach(k=>{ out[k]=P[k]; if(k==='dashboard') out.budget={t:'Budget Manager',i:'wallet',load:()=>api('budget',{ym:S.bYM}),v:()=>budgetView()}; });
 return out; };
const _pageKeyB = pageKey;
pageKey = p => _pageKeyB(p)+'|'+(S.bYM||'');
const _handleB = handlePageCode;
handlePageCode = function(code){ if(String(code||'').replace(/^#/,'')==='budget'){ if(canBudget()) return go('budget'); return; } return _handleB(code); };
// a person who was already logged in gets the Budget tab without logging in again
const _startSyncB = startSync;
startSync = function(){ _startSyncB(); setTimeout(async()=>{ try{ const u=await api('me',{},true); if(S.user && !!u.budget!==!!S.user.budget){ S.user.budget=!!u.budget; saveSession(S.token,S.user); render(); } }catch(e){} },1500); };

function bDayLabel(d,today){ if(d===today) return 'අද'; const y=new Date(today+'T00:00:00Z'); y.setUTCDate(y.getUTCDate()-1); if(d===y.toISOString().slice(0,10)) return 'ඊයේ';
 const p=d.split('-').map(Number); return p[2]+' '+MONTHS[p[1]-1].slice(0,3); }
function budgetView(){ const d=S.d, admin=d.isAdmin, low=d.balance<d.alert;
 const ymNow=d.today.slice(0,7), [yy,mm]=d.ym.split('-').map(Number);
 const groups={}; d.items.forEach(x=>{ (groups[x.date]=groups[x.date]||[]).push(x); });
 const pendSum=d.pending.reduce((a,b)=>a+b.amount,0);
 const row = x => { const c=x.kind==='IN'?null:BCAT[x.cat]||BCAT.OTHER;
  return `<div class="bm-row${x.canDelete?' tap':''}" ${x.canDelete?`onclick="bDel('${esc(x.id)}')"`:''}><div class="bm-b ${c?c.c:'in'}">${c?c.l:'+'}</div><div class="grow"><b>${esc(x.desc)}</b><small>${c?esc(c.n):esc(x.by||'Admin')}${x.time?' · '+fmt12(x.time):''}</small></div><b class="${x.kind==='IN'?'bm-in':'bm-out'}">${x.kind==='IN'?'+':'−'} ${bnum(x.amount)}</b></div>`; };
 return `<div class="bm">
 <div class="bm-hero${low?' low':''}">
  <div class="bm-top"><span>Budget Manager · ${esc(d.holder)}</span><span class="bm-month"><a onclick="bMonth(-1)" aria-label="Previous month">‹</a>${MONTHS[mm-1].slice(0,3)} ${yy}<a onclick="bMonth(1)" aria-label="Next month" ${d.ym>=ymNow?'class="off"':''}>›</a></span></div>
  <h2>ඉතිරි මුදල</h2>
  <div class="bm-bal">LKR ${bnum(d.balance)}</div>
  <div class="bm-sub">${d.ym===ymNow?'මේ මාසේ':MONTHS[mm-1]+' මාසේ'} ලැබුණා LKR ${bnum(d.received)} · වියදම් LKR ${bnum(d.spent)}</div>
  ${low?`<div class="bm-low">${ic('info',15)} රු. ${bnum(d.alert)} ට වඩා අඩුයි${admin?'':' · Admin ට පණිවිඩයක් ගියා'}</div>`:''}
 </div>
 <div class="bm-cats">${Object.keys(BCAT).map(k=>`<div><div>${BCAT[k].n}</div><b>${bnum(d.cats[k])}</b></div>`).join('')}</div>
 ${d.pending.length?`<div class="bm-pend" onclick="bPending()">${ic('coins',20)}<div class="grow"><b>${admin?'එයාට තාම ලැබුණා කියලා නෑ':'Admin මුදල් දුන්නා'}: LKR ${bnum(pendSum)}</b><small>${admin?'IMESHA "ලැබුණා" එබුවම ඉතිරියට එකතු වෙනවා':'ලැබුණා නම් මෙතන ඔබලා mark කරන්න'}</small></div><span class="link">${admin?'බලන්න':'ලැබුණා'}</span></div>`:''}
 <div class="bm-acts">${admin?`<button class="bm-btn g" onclick="bGive()">+ මුදල් දෙන්න</button>`:`<button class="bm-btn r" onclick="bAdd()">− වියදමක්</button><button class="bm-btn g" onclick="bPending()">+ මුදල් ලැබුණා</button>`}</div>
 ${Object.keys(groups).length?Object.keys(groups).map(day=>`<div class="bm-day">${bDayLabel(day,d.today)}</div><div class="bm-list">${groups[day].map(row).join('')}</div>`).join(''):`<div class="bm-list"><div class="empty">මේ මාසේ තාම මුකුත් නෑ.</div></div>`}
 ${!admin&&d.items.some(x=>x.canDelete)?`<div class="hint">${ic('info',15)}<span>අද ලියපු වියදමක් වැරදි නම් ඒක ඔබලා මකන්න පුළුවන්.</span></div>`:''}
 </div>`; }
function bMonth(n){ const cur=S.bYM||S.d.ym, now=S.d.today.slice(0,7); let [y,m]=cur.split('-').map(Number); m+=n; if(m<1){m=12;y--;} if(m>12){m=1;y++;} const ym=y+'-'+pad(m); if(ym>now) return; S.bYM=ym===now?'':ym; go('budget'); }
function bAdd(){ const today=S.d.today; S.bCat='';
 modal(`<h3>− වියදමක් ලියන්න</h3>
 <div class="field mt"><label>මොකටද?</label><div class="bm-pick">${Object.keys(BCAT).map(k=>`<button type="button" data-c="${k}" class="bm-b-big ${BCAT[k].c}" onclick="bPick('${k}')"><span class="bm-b ${BCAT[k].c}">${BCAT[k].l}</span>${BCAT[k].n}</button>`).join('')}</div></div>
 <div class="field"><label for="bAmt">මුදල (LKR)</label><input id="bAmt" class="input" type="number" inputmode="numeric" min="1" step="1" placeholder="1200"></div>
 <div class="field"><label for="bDesc">විස්තරය</label><input id="bDesc" class="input" maxlength="100" placeholder="උදා: Koombiyo branch එකට three-wheel"></div>
 <div class="field"><label for="bDate">දවස</label><input id="bDate" class="input" type="date" value="${today}" max="${today}"></div>
 <div class="acts"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="bSave()">${ic('check',18)} Save</button></div>`); }
function bPick(k){ S.bCat=k; document.querySelectorAll('.bm-b-big').forEach(b=>b.classList.toggle('on',b.dataset.c===k)); }
async function bSave(){ const amount=Number(v('bAmt')), desc=(v('bDesc')||'').trim(), date=v('bDate');
 if(!S.bCat) return toast('Transport, වැටුප් හෝ වෙනත් තෝරන්න.','err');
 if(!(amount>0)) return toast('මුදල දාන්න.','err');
 if(desc.length<2) return toast('මොකටද වියදම් කළේ කියලා ලියන්න.','err');
 const r=await run('budget.addExpense',{category:S.bCat,amount,desc,date}); if(!r) return; closeModal();
 toast(r.low?'Save වුණා. ඉතිරිය අඩුයි, admin ට කිව්වා.':'Save වුණා ✓', r.low?'':'ok'); reload(); }
function bDel(id){ const x=S.d.items.find(i=>i.id===id); if(!x) return;
 confirmDlg('මේ වියදම මකන්නද?',`<b>${esc(x.desc)}</b> · LKR ${bnum(x.amount)}`,'මකන්න',async()=>{ if(await run('budget.deleteExpense',{id},'මැකුවා')) reload(); },true); }
function bPending(){ const d=S.d, admin=d.isAdmin;
 if(!d.pending.length) return toast(admin?'දීලා තියෙන හැම මුදලක්ම ලැබුණා කියලා mark කරලා.':'Admin තාම අලුත් මුදලක් දීලා නෑ.','');
 modal(`<h3>${admin?'තාම ලැබුණා කියලා නැති මුදල්':'Admin දුන්න මුදල්'}</h3><div class="mt">${d.pending.map(f=>`<div class="list-item"><div class="bm-b in">+</div><div class="grow"><b>LKR ${bnum(f.amount)}</b><small>${esc(f.note||'')}${f.note?' · ':''}${esc(f.by)} · ${esc(String(f.at).slice(0,16))}</small></div>${admin?`<button class="btn btn-ghost" style="padding:8px 12px" onclick="bCancel('${esc(f.id)}')">Cancel</button>`:`<button class="btn btn-primary" style="padding:8px 14px" onclick="bRecv('${esc(f.id)}')">${ic('check',16)} ලැබුණා</button>`}</div>`).join('')}</div>
 <div class="acts"><button class="btn btn-ghost" onclick="closeModal()">Close</button></div>`); }
async function bRecv(id){ const r=await run('budget.receive',{id}); if(!r) return; closeModal(); toast('ලැබුණා ✓ ඉතිරිය LKR '+bnum(r.balance),'ok'); reload(); }
function bCancel(id){ confirmDlg('මේ මුදල cancel කරන්නද?','IMESHA ට තාම ලැබුණා කියලා නැති නිසා cancel කරන්න පුළුවන්.','Cancel කරන්න',async()=>{ if(await run('adm.budgetCancel',{id},'Cancel කළා')) reload(); },true); }
function bGive(){ modal(`<h3>+ මුදල් දෙන්න</h3><p class="muted">IMESHA ට notification එකක් යනවා. එයා "ලැබුණා" එබුවම ඉතිරියට එකතු වෙනවා.</p>
 <div class="field mt"><label for="bgAmt">මුදල (LKR)</label><input id="bgAmt" class="input" type="number" inputmode="numeric" min="1" step="1" placeholder="20000"></div>
 <div class="field"><label for="bgNote">සටහන (ඕන නම්)</label><input id="bgNote" class="input" maxlength="100" placeholder="උදා: දෙසැම්බර් transport"></div>
 <div class="acts"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="bGiveSave()">${ic('send',18)} දෙන්න</button></div>`); }
async function bGiveSave(){ const amount=Number(v('bgAmt')), note=(v('bgNote')||'').trim(); if(!(amount>0)) return toast('මුදල දාන්න.','err');
 const r=await run('adm.budgetGive',{amount,note}); if(!r) return; closeModal(); toast('දුන්නා. IMESHA ට කිව්වා ✓','ok'); reload(); }
const _showFreshB = showFresh;
showFresh = function(n){ _showFreshB(n); if(n && n.page==='budget' && S.page==='budget' && !document.hidden) setTimeout(reload,400); };

/* ---------------- location blocked: step-by-step help (iPhone and Android) ---------------- */
const isIOS = () => /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
function locHelp(){
 const steps = isIOS() ? [
  'iPhone එකේ <b>Settings</b> ඇරලා <b>Privacy &amp; Security</b> → <b>Location Services</b> → උඩම තියෙන එක <b>ON</b> කරන්න.',
  'ඒ පිටුවේම පල්ලෙහාට ගිහින් <b>Safari Websites</b> ඔබලා <b>While Using the App</b> තෝරන්න. <b>Precise Location</b> එකත් <b>ON</b> කරන්න.',
  'ආයෙත් <b>Settings</b> → <b>Apps</b> → <b>Safari</b> → පල්ලෙහාට ගිහින් <b>Location</b> → <b>Allow</b> (නැත්නම් <b>Ask</b>) තෝරන්න.',
  'App එක සම්පූර්ණයෙන් වහලා (පල්ලෙහා ඉඳන් උඩට swipe කරලා අයින් කරලා) ආයේ open කරලා <b>Check In</b> ඔබන්න. Location අහනකොට <b>Allow</b> ඔබන්න.'
 ] : [
  'Phone එකේ උඩ ඉඳන් පල්ලෙහාට swipe කරලා <b>Location / GPS</b> එක <b>ON</b> කරන්න.',
  '<b>Chrome</b> ඇරලා ⋮ → <b>Settings</b> → <b>Site settings</b> → <b>Location</b> → <b>rgh1214.github.io</b> → <b>Allow</b>.',
  'App එක වහලා ආයේ open කරලා <b>Check In</b> ඔබන්න.'
 ];
 modal(`<h3>📍 Location එක block වෙලා</h3><p class="muted">Check in කරන්න phone එකේ location ඕන. මේ පියවර කරන්න:</p>
 <ol class="loc-steps">${steps.map(s=>`<li>${s}</li>`).join('')}</ol>
 ${isIOS()?`<div class="hint">${ic('info',15)}<span>ඒත් හරි ගියේ නැත්නම්: Safari එකෙන් <b>rgh1214.github.io/rgh-employee</b> ඇරලා address bar එකේ <b>aA</b> → <b>Website Settings</b> → <b>Location</b> → <b>Allow</b>.</span></div>`:''}
 <div class="acts"><button class="btn btn-primary" onclick="closeModal()">හරි</button></div>`); }
const _withLoc0 = withLoc;
withLoc = async function(fn){ let loc; try{ loc=await getLoc(); }catch(e){ if(e && e.blocked) return locHelp(); return toast(e.message,'err'); } return fn(loc); };

/* ---------------- make sure every phone has notifications on (needed when the app is closed / screen off) ---------------- */
const isStandalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
function notifNudge(force){
 if(!S.user || !S.token || S.user.mustChange || pushPref()==='off') return;
 const k='rgh_nn_'+S.user.id, today=localToday();
 if(!force && store.get(k)===today) return;                       // at most once a day
 const m=document.getElementById('modal'); if(!force && m && m.innerHTML){ setTimeout(()=>notifNudge(false),8000); return; }
 const ios=isIOS(); let html='';
 if(ios && !isStandalone()){
  html=`<h3>🔔 Notification ලැබෙන්න app එක install කරන්න</h3><p class="muted">iPhone එකේ app එක වහලා තියෙද්දී notification එන්නේ Home Screen එකට දාපු app එකට විතරයි.</p>
  <ol class="loc-steps"><li>Safari එකේ පල්ලෙහා තියෙන <b>Share</b> බොත්තම (⬆️ කොටුව) ඔබන්න.</li><li><b>Add to Home Screen</b> → <b>Add</b> ඔබන්න.</li><li>Home Screen එකේ <b>RGH</b> icon එකෙන් app එක ඇරලා login වෙන්න.</li><li>එතකොට එන <b>Notification on කරන්න</b> බොත්තම ඔබලා <b>Allow</b> කරන්න.</li></ol>
  <div class="hint">${ic('info',15)}<span>iPhone එක iOS 16.4 හෝ ඊට අලුත් version එකක් වෙන්න ඕන.</span></div>`;
 } else if(!('Notification' in window)){ return; }
 else if(Notification.permission==='default'){
  html=`<div class="center"><div style="font-size:54px;line-height:1">🔔</div><h3 class="mt">Notification on කරන්න</h3><p class="muted">App එක වහලා තිබුණත්, phone එකේ screen එක off වෙලා තිබුණත් chat, tasks, නිවාඩු, reminders ඔක්කොම phone එකට එනවා.</p></div>
  <div class="acts"><button class="btn btn-ghost" onclick="closeModal()">පස්සේ</button><button class="btn btn-primary" onclick="closeModal();enablePush()">${ic('bell',18)} On කරන්න</button></div>`;
  store.set(k,today); modal(html); return;
 } else if(Notification.permission==='denied'){
  html=`<h3>🔕 Notification block වෙලා</h3><p class="muted">මේ phone එකට notification එන්නේ නෑ. මෙහෙම on කරන්න:</p><ol class="loc-steps">${ios
   ? `<li><b>Settings</b> → <b>Notifications</b> → <b>RGH</b> ඔබන්න.</li><li><b>Allow Notifications</b> <b>ON</b> කරන්න. <b>Lock Screen</b>, <b>Banners</b>, <b>Sounds</b> තුනම on කරන්න.</li><li>App එක වහලා ආයේ open කරන්න.</li>`
   : `<li><b>Chrome</b> ⋮ → <b>Settings</b> → <b>Site settings</b> → <b>Notifications</b> → <b>rgh1214.github.io</b> → <b>Allow</b>.</li><li>Phone එකේ <b>Settings</b> → <b>Apps</b> → <b>Chrome</b> (නැත්නම් <b>RGH</b>) → <b>Notifications</b> → <b>Allow</b>. <b>Pop on screen</b> එකත් on කරන්න.</li><li>App එක වහලා ආයේ open කරන්න.</li>`}</ol>`;
 } else return;                                                     // already on
 store.set(k,today);
 modal(html+`<div class="acts"><button class="btn btn-primary" onclick="closeModal()">හරි</button></div>`);
}
const _startSyncN = startSync;
startSync = function(){ _startSyncN(); setTimeout(()=>notifNudge(false),6000); };


/* ---------------- notifications stay ON until the person turns them OFF themselves ---------------- */
const pushPrefKey = () => 'rgh_pushpref_'+(S.user?S.user.id:'');
function pushPref(){ return store.get(pushPrefKey())||''; }
const _enablePushP = enablePush;
enablePush = async function(silent){ if(!silent) store.set(pushPrefKey(),'on'); else if(pushPref()==='off') return; await _enablePushP(silent); if(!silent) render(); };
function notifCardBody(){
 const can=('Notification' in window), perm=can?Notification.permission:'none', off=pushPref()==='off';
 if(perm==='granted' && !off) return `<div class="note ok">${ic('check',18)}<span><b>Notification ON</b> — app එක වහලා තිබුණත් මේ phone එකට එනවා. ඔබ off කරනකම් on එකේම තියෙනවා.</span></div><button class="btn btn-ghost btn-block mt" onclick="pushOffAsk()">🔕 Notification off කරන්න</button>`;
 if(perm==='granted' && off) return `<div class="note warn">${ic('bell',18)}<span><b>Notification OFF</b> — ඔබ off කරලා තියෙන්නේ. App එක වහලා තියෙද්දී මුකුත් එන්නේ නෑ.</span></div><button class="btn btn-primary btn-block mt" onclick="enablePush()">${ic('bell',18)} Notification on කරන්න</button>`;
 if(perm==='denied') return `<div class="note err">${ic('alert',18)}<span>මේ phone එකේ notification block කරලා. <a class="link" onclick="notifNudge(true)">On කරන හැටි බලන්න</a></span></div>`;
 if(!can && isIOS()) return `<div class="note">${ic('bell',18)}<span>iPhone එකේ notification ලැබෙන්න app එක Home Screen එකට දාන්න ඕන. <a class="link" onclick="notifNudge(true)">කරන හැටි බලන්න</a></span></div>`;
 if(!can) return `<div class="note">${ic('info',18)}<span>මේ browser එකට notification පෙන්නන්න බෑ.</span></div>`;
 return `<div class="note">${ic('bell',18)}<span>Chat, tasks, නිවාඩු, reminders app එක වහලා තිබුණත් phone එකට එන්න on කරන්න.</span></div><button class="btn btn-primary btn-block mt" onclick="enablePush()">${ic('bell',18)} Notification on කරන්න</button>`; }
function pushOffAsk(){ confirmDlg('Notification off කරන්නද?','Off කළාම app එක වහලා තියෙද්දී chat, tasks, reminders මේ phone එකට එන්නේ නෑ. ඕනම වෙලාවක ආයේ on කරන්න පුළුවන්.','Off කරන්න',async()=>{
 store.set(pushPrefKey(),'off'); let tok=''; try{ tok=(JSON.parse(store.get(pushKey())||'{}')).tok||''; }catch(e){}
 try{ await api('push.off',{token:tok}); }catch(e){}
 store.del(pushKey()); toast('Notification off කළා','ok'); render(); },true); }
// Google gave this phone a new notification key: get it and tell the server, so notifications never stop by themselves
let fcmResetAt=0;
async function fcmReset(){ if(Date.now()-fcmResetAt<600000 || pushPref()==='off' || !('Notification' in window) || Notification.permission!=='granted' || !fbOn()) return; fcmResetAt=Date.now();
 try{ if(window.firebase && firebase.apps.length){ try{ await firebase.messaging().deleteToken(); }catch(e){} }
  store.del(pushKey()); await quietFcmListen(); }catch(e){} }
const _apiP = api;
api = async function(a,d,q,t){ const r=await _apiP(a,d,q,t); if(a==='sync' && r && r.pushReset) setTimeout(fcmReset,500); return r; };
// on every open and when the app comes back to the screen: make sure this phone is still connected
document.addEventListener('visibilitychange',()=>{ if(!document.hidden && S.user && S.token && !S.user.mustChange && pushPref()!=='off') setTimeout(()=>enablePush(true),1500); });

/* ================= WORK FROM HOME + FLEXIBLE PAY (app side) ================= */
// check-in / check-out away from the shop: ask "work from home?" and send again
function askWfh(kind,msg){ return new Promise(res=>{ window.__wfhRes=res;
 modal(`<div class="center"><div style="font-size:54px;line-height:1">🏠</div><h3 class="mt">Work from home ද?</h3><p class="muted">${esc(msg)}</p></div>
 <div class="note mt">${ic('info',18)}<span>"ඔව්" ඔබුවොත් ${kind==='emp.checkIn'?'check in':'check out'} එක save වෙනවා. Admin approve කළාම තමයි ඒ දවස ගණන් ගන්නේ.</span></div>
 <div class="acts"><button class="btn btn-ghost" onclick="closeModal();__wfhRes(false)">නෑ</button><button class="btn btn-primary" onclick="closeModal();__wfhRes(true)">🏠 ඔව්, work from home</button></div>`);
 const ov=document.querySelector('#modal .ov'); if(ov) ov.onclick=null; }); }
const _runW = run;
run = async function(a,d,m){
 if(a!=='emp.checkIn' && a!=='emp.checkOut') return _runW(a,d,m);
 try{ const pl=PLD[pageKey()]; const r=await api(a,d,false,pl?{action:pl.action,data:pl.data||{}}:null); PC={}; try{ savePC(); }catch(e){} if(m) toast(m,'ok'); return r; }
 catch(e){
  if(e.code==='WFH_ASK'){ const yes=await askWfh(a,e.message); if(!yes) return null;
   return _runW(a,Object.assign({},d,{wfh:true}), a==='emp.checkIn'?'🏠 Check in කළා — admin approve කරනකම් ඉන්න':''); }
  if(e.code==='NO_OUT'){ chime(true); modal(`<div class="nq"><div class="nq-ic">🚫</div><h3>Check out</h3><p>${esc(e.message)}</p></div><div class="acts"><button class="btn btn-primary" onclick="closeModal()">OK</button></div>`); return null; }
  if(e.code!=='AUTH') toast(e.message,'err'); return null; } };
// flexible pay: no late / early money in the check-in questions
const _doIn = doCheckIn, _doOut = doCheckOut;
doCheckIn = function(cut){ if(!(S.d&&S.d.flex)) return _doIn(cut);
 confirmDlg('Check in now?',`Current time: <b>${fmt12(nowHM())}</b>.${LOC_NOTE}`,'Check In',()=>withLoc(async loc=>{ const r=await run('emp.checkIn',{location:loc},'Checked in successfully'); if(r) reload(); })); };
doCheckOut = function(cut){ if(!(S.d&&S.d.flex)) return _doOut(cut);
 confirmDlg('Check out now?',`Current time: <b>${fmt12(nowHM())}</b>.${LOC_NOTE}`,'Check Out',()=>withLoc(async loc=>{ const r=await run('emp.checkOut',{location:loc}); if(r){ toast('Checked out — පැය '+(Math.floor((r.worked||0)/60))+' විනාඩි '+((r.worked||0)%60),'ok'); reload(); } })); };
const WFHS = { PENDING:'⏳ Admin approve කරනකම්', APPROVED:'✅ Approve කළා', REJECTED:'❌ Approve කළේ නෑ' };
function wfhNote(rec){ if(!rec||!rec.wfh) return ''; const w=rec.wfh;
 return `<div class="note ${w.in==='REJECTED'||w.out==='REJECTED'?'err':(w.in==='PENDING'||w.out==='PENDING')?'warn':'ok'} mt">🏠<span><b>අද work from home</b><br>Check in: ${WFHS[w.in]||'කඩේ ඉඳන්'}${w.out?'<br>Check out: '+WFHS[w.out]:''}</span></div>`; }
const _evDashW = EV.dashboard;
EV.dashboard = function(){ const d=S.d; if(d && d.flex){ d.ot=null; S.otS=null; d.perfect=null; } const h=_evDashW(); return injectTop(h, wfhNote(d&&d.rec)); };
// the 5:30 OT question never comes for flexible pay
setInterval(()=>{ if(S.d && S.d.flex) S.otS=null; }, 2000);

// ---- admin: work-from-home page, pop-up with Approve / එපා, dashboard card
function wfhRowHTML(q,act){ const k=q.kind==='IN'?'Check in':'Check out', ll=(String(q.loc||'').match(/(-?\d+\.\d+),(-?\d+\.\d+)/)||[]);
 return `<div class="list-item">${avatar(q.name)}<div class="grow"><b>${esc(q.name)} · ${k} ${fmt12(q.time)}</b><small>${niceDate(q.date)}${ll[1]?` · <a class="link" target="_blank" href="${mapLink(ll[1],ll[2])}">📍 map</a>`:''}${!act?' · '+(q.status==='APPROVED'?'✅ '+esc(q.by):'❌ '+esc(q.by)):''}</small></div>
 ${act?`<button class="btn btn-ghost btn-sm" onclick="decideWfh('${esc(q.id)}',false)">එපා</button><button class="btn btn-primary btn-sm" onclick="decideWfh('${esc(q.id)}',true)">${ic('check',16)} OK</button>`:''}</div>`; }
function wfhView(){ const d=S.d;
 return `<div class="grid g2" style="align-items:start"><div class="card"><div class="card-h"><h3>🏠 Approve කරන්න (${d.pending.length})</h3></div>${d.pending.map(q=>wfhRowHTML(q,true)).join('')||'<div class="empty">බලාපොරොත්තුවෙන් ඉන්න කවුරුත් නෑ.</div>'}
 <div class="hint">${ic('info',15)}<span>OK කළාම check in කරපු වෙලාවේ ඉඳන් වැඩ කළා කියලා ගණන් ගන්නවා. Check in එකට "එපා" කිව්වොත් ඒ දවස absent. Check out එකට "එපා" කිව්වොත් check out එක අයින් වෙනවා (Attendance එකෙන් හරි වෙලාව දාන්න).</span></div></div>
 <div class="card"><div class="card-h"><h3>Work from home පුළුවන් අය</h3></div>${d.staff.map(e=>`<div class="list-item">${avatar(e.name)}<div class="grow"><b>${esc(e.name)}</b><small>${e.wfh?'🏠 පුළුවන්':'කඩේ විතරයි'}</small></div></div>`).join('')}<div class="hint">${ic('info',15)}<span>වෙනස් කරන්න: Employees → නම → Edit.</span></div></div>
 <div class="card" style="grid-column:1/-1"><div class="card-h"><h3>කලින් තීරණ</h3></div>${d.recent.map(q=>wfhRowHTML(q,false)).join('')||'<div class="empty">තාම නෑ.</div>'}</div></div>`; }
async function decideWfh(id,ok){ const r=await run('adm.decideWfh',{id,ok},ok?'Approve කළා ✅':'එපා කිව්වා'); if(r && (S.page==='wfh'||S.page==='dashboard')) reload(); return r; }
const _pagesW = pages;
pages = function(){ const P=_pagesW(); if(!(S.user && S.user.role==='ADMIN')) return P;
 const out={}; Object.keys(P).forEach(k=>{ out[k]=P[k]; if(k==='attendance') out.wfh={t:'Work from home',i:'home',load:()=>api('adm.wfh'),v:()=>wfhView()}; }); return out; };
const _handleW = handlePageCode;
handlePageCode = function(code){ const c=String(code||'').replace(/^#/,''); if(c.indexOf('wfh')===0 && S.user && S.user.role==='ADMIN') return go('wfh'); return _handleW(code); };
const _avDashW = AV.dashboard;
AV.dashboard = function(){ const d=S.d; const h=_avDashW(); const w=d.wfhPending||[]; if(!w.length) return h;
 return injectTop(h, `<div class="card mt" style="border:2px solid #f59e0b"><div class="card-h"><h3>🏠 Work from home — approve කරන්න (${w.length})</h3><button class="btn btn-ghost btn-sm" onclick="go('wfh')">All →</button></div>${w.slice(0,5).map(q=>wfhRowHTML(q,true)).join('')}</div>`); };
// the pop-up for a work-from-home request gets its own Approve / එපා buttons
const _pumpW = pumpNotif;
pumpNotif = function(){ if(nqShowing && !document.getElementById('nqPop')){ NQ.unshift(nqShowing); nqShowing=null; }   // a pop-up was closed by another screen: show it again
 const n=NQ[0]; if(!nqShowing && n && String(n.page||'').indexOf('wfh:')===0 && !document.hidden && S.user && S.user.role==='ADMIN'){
  const m=document.getElementById('modal'); if(m.innerHTML && !document.getElementById('nqPop')){ setTimeout(pumpNotif,2500); return; }
  NQ.shift(); nqShowing=n; chime(true); const id=n.page.slice(4);
  modal(`<div id="nqPop" class="nq"><div class="nq-ic">🏠</div><h3>${esc(n.title)}</h3><p>${esc(n.body)}</p><small class="muted">${new Date(n.at).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}${NQ.length?' · තව '+NQ.length+' ක් තියෙනවා':''}</small></div>
  <div class="acts"><button class="btn btn-ghost" onclick="ackNotif(false)">පස්සේ</button><button class="btn btn-red solid" onclick="wfhPop('${esc(id)}',false)">එපා</button><button class="btn btn-primary" onclick="wfhPop('${esc(id)}',true)">${ic('check',18)} OK</button></div>`);
  const ov=document.querySelector('#modal .ov'); if(ov) ov.onclick=null; return; }
 return _pumpW(); };
async function wfhPop(id,ok){ const r=await decideWfh(id,ok); if(r) ackNotif(false); }

// ---- admin: employee settings (work from home + pay)
const _editEmpW = editEmp;
editEmp = function(id){ _editEmpW(id); if(!id) return; const e=S.d.rows.find(x=>x.id===id)||{}, st=document.getElementById('eEmP'); if(!st) return;
 st.closest('.grid').insertAdjacentHTML('afterend',`<div class="card" style="background:#f8fafc;box-shadow:none;border:1px solid var(--line);margin-bottom:14px"><b>🏠 Work from home සහ පඩි ක්‍රමය</b>
 <label class="mt" style="display:flex;align-items:flex-start;gap:10px;cursor:pointer;flex-wrap:nowrap"><input type="checkbox" id="eWfh" ${e.wfh?'checked':''} style="width:20px;height:20px;flex:none;margin-top:2px"><span>Work from home කරන්න පුළුවන් (කඩෙන් පිට check in කළාම admin approve කරනවා)</span></label>
 <div class="field mt"><label for="ePay">පඩි ක්‍රමය</label><select id="ePay" class="input" onchange="document.getElementById('ePayFromW').style.display=this.value==='FLEX'?'':'none'"><option value="">සාමාන්‍ය (පරක්කුවට කැපීම, OT, bonus)</option><option value="FLEX" ${e.payMode==='FLEX'?'selected':''}>Flexible — check in / out විතරයි</option></select></div>
 <div class="field" id="ePayFromW" style="${e.payMode==='FLEX'?'':'display:none'}"><label for="ePayFrom">කවදා ඉඳන්ද?</label><input id="ePayFrom" type="date" class="input" value="${esc(e.payFrom||'')}">
 <div class="hint">${ic('info',15)}<span>Flexible: පරක්කුවට / කලින් යන එකට කපන්නේ නෑ, OT, perfect bonus, delivery bonus නෑ. පැය 4ට අඩු දවස බාග දවසක්. නිවාඩු 4, නොගත්ත නිවාඩු bonus, advance/loan අනිත් අයට වගේමයි.</span></div></div></div>`); };
const _saveEmpW = saveEmp;
saveEmp = async function(id){ if(id && document.getElementById('ePay')){
  const e=S.d.rows.find(x=>x.id===id)||{}, wfh=document.getElementById('eWfh').checked, payMode=v('ePay'), payFrom=v('ePayFrom');
  if(payMode==='FLEX' && !payFrom) return toast('Flexible පඩිය පටන් ගන්න දවස තෝරන්න.','err');
  if(wfh!==!!e.wfh || payMode!==(e.payMode||'') || (payMode==='FLEX' && payFrom!==(e.payFrom||''))){ const r=await run('adm.saveEmpOptions',{empId:id,wfh,payMode,payFrom}); if(!r) return; } }
 return _saveEmpW(id); };

setInterval(()=>{ if(S.user && !document.hidden) pumpNotif(); }, 5000);

/* ---------------- flexible pay: 11:30 PM "still working?" pop-up ---------------- */
async function flexYes(){ const r=await run('emp.flexAnswer',{}); if(nqShowing && nqShowing.page==='flexask') ackNotif(false); else closeModal(); if(r){ toast('හරි, දිගටම වැඩ කරන්න 👍','ok'); if(S.page==='dashboard') reload(); } }
function flexOut(){ if(nqShowing && nqShowing.page==='flexask') ackNotif(false); else closeModal(); setTimeout(()=>doCheckOut(),200); }
function flexPopHTML(title,body){ return `<div id="nqPop" class="nq"><div class="nq-ic">⏰</div><h3>${esc(title||'⏰ තාම වැඩද?')}</h3><p>${esc(body||'')}</p></div>
 <div class="acts"><button class="btn btn-ghost" onclick="flexOut()">Check out කරන්න</button><button class="btn btn-primary" onclick="flexYes()">✅ ඔව්, තාම වැඩ</button></div>`; }
const _pumpF = pumpNotif;
pumpNotif = function(){ if(nqShowing && !document.getElementById('nqPop')){ NQ.unshift(nqShowing); nqShowing=null; }
 const n=NQ[0]; if(!nqShowing && n && n.page==='flexask' && !document.hidden && S.user && S.user.role==='EMPLOYEE'){
  const m=document.getElementById('modal'); if(m.innerHTML && !document.getElementById('nqPop')){ setTimeout(pumpNotif,2500); return; }
  NQ.shift(); nqShowing=n; chime(true); modal(flexPopHTML(n.title,n.body)); const ov=document.querySelector('#modal .ov'); if(ov) ov.onclick=null; return; }
 return _pumpF(); };
// also on the dashboard, in case the pop-up was missed
const _evDashF = EV.dashboard;
EV.dashboard = function(){ const d=S.d, h=_evDashF(), rec=d&&d.rec; if(!(d&&d.flex&&rec&&rec.otAsk&&!rec.out)) return h;
 return injectTop(h, `<div class="note warn mt" style="align-items:center">⏰<span class="grow"><b>තාම වැඩද?</b> විනාඩි 10ක් ඇතුළත උත්තර නොදුන්නොත් ${fmt12(rec.otAsk)} ට ඉබේම check out වෙනවා.</span><button class="btn btn-primary btn-sm" onclick="flexYes()">ඔව්, තාම වැඩ</button></div>`); };

/* ================= REGISTER LINK (new staff fill in their own details) ================= */
(function(){ const m=/^#join=([A-Za-z0-9_-]{20,64})$/.exec(location.hash||''); if(m){ try{ sessionStorage.setItem('rgh_join',m[1]); }catch(e){} history.replaceState(null,'',location.pathname); } })();
const joinCode = () => { try{ return sessionStorage.getItem('rgh_join')||''; }catch(e){ return ''; } };
S.joinState=null; S.joinPhoto='';
const _loginViewJ = loginView;
loginView = function(){ if(!joinCode()) return _loginViewJ();
 if(!S.joinState){ S.joinState='checking'; api('join.check',{code:joinCode()},true).then(()=>{ S.joinState='ok'; render(); }).catch(e=>{ S.joinState='bad:'+e.message; render(); }); }
 const st=S.joinState;
 if(st==='checking') return `<div class="login" style="overflow:auto;align-items:flex-start;padding-top:20px;padding-bottom:20px"><div class="login-card" style="max-width:460px;width:100%"><div class="spin"></div><p class="muted mt">Link එක බලනවා…</p></div></div>`;
 if(String(st).indexOf('bad:')===0) return `<div class="login" style="overflow:auto;align-items:flex-start;padding-top:20px;padding-bottom:20px"><div class="login-card" style="max-width:460px;width:100%"><div style="font-size:48px">🔗</div><h3 class="mt">Link එක වැඩ කරන්නේ නෑ</h3><p class="muted">${esc(st.slice(4))}</p><button class="btn btn-ghost mt" onclick="joinLeave()">Login පිටුවට යන්න</button></div></div>`;
 setTimeout(joinRestore,0); return joinView(); };
function joinLeave(){ try{ sessionStorage.removeItem('rgh_join'); sessionStorage.removeItem('rgh_join_draft'); }catch(e){} S.joinState=null; render(); }
const jf = (id,label,attrs,ph) => `<div class="field"><label for="${id}">${label}</label><input id="${id}" class="input" ${attrs||''} placeholder="${ph||''}"></div>`;
function joinView(){ return `<div class="login" style="overflow:auto;align-items:flex-start;padding-top:20px;padding-bottom:20px"><div class="login-card" style="max-width:520px;width:100%">
 <div class="center"><img src="icons/icon-192.png" alt="" style="width:64px;height:64px;border-radius:16px"><h2 style="margin:10px 0 4px">R.G.H Online Shop</h2><p class="muted">අලුත් staff register වීම · ඔබේ විස්තර පුරවන්න</p></div>
 <div class="center mt"><label style="cursor:pointer;display:inline-block"><input type="file" accept="image/*" style="display:none" onchange="joinPickPhoto(this)">
  <div id="jPhotoBox" style="width:110px;height:110px;border-radius:50%;margin:auto;background:#eef2ff;display:grid;place-items:center;overflow:hidden;border:3px solid #c7d2fe">${S.joinPhoto?`<img src="${S.joinPhoto}" style="width:100%;height:100%;object-fit:cover">`:`<span style="font-size:34px">📷</span>`}</div>
  <div class="link mt" style="font-size:13.5px">${S.joinPhoto?'Photo එක වෙනස් කරන්න':'Profile photo එකක් තෝරන්න *'}</div></label></div>
 ${jf('jName','නම (ඉංග්‍රීසි අකුරෙන්) * — මේක තමයි username එක','maxlength="30" autocapitalize="characters" style="text-transform:uppercase"','KASUN')}
 ${jf('jPhone','WhatsApp number *','inputmode="tel"','07X XXX XXXX')}
 <div class="grid" style="grid-template-columns:1fr 1fr;gap:12px">${jf('jNIC','NIC අංකය *','maxlength="12" style="text-transform:uppercase"','200012345678')}<div class="field"><label for="jBday">උපන්දිනය *</label><input id="jBday" type="date" class="input" max="${localToday()}"></div></div>
 ${jf('jAddr','ලිපිනය *','maxlength="200"','No 5, Main Street, Matara')}
 <div class="grid" style="grid-template-columns:1fr 1fr;gap:12px">${jf('jEmN','හදිසියකට කතා කරන්න කෙනෙක් *','maxlength="60"','නම')}${jf('jEmP','ඒ කෙනාගේ phone *','inputmode="tel"','07X XXX XXXX')}</div>
 <div style="border-top:1px solid var(--line);margin:6px 0 14px"></div>
 ${pwField('pw1','ඔබේ password එක *','new-password')}${pwField('pw2','Password එක ආයේ *','new-password')}
 <div id="pwRules" class="pw-rules">${pwRulesHTML()}</div>
 <button class="btn btn-primary btn-block mt" onclick="joinSubmit()">${ic('check',18)} Register වෙන්න</button>
 <p class="muted center" style="font-size:12.5px;margin-top:10px">මේ phone එකෙන් තමයි ඔබ app එකට login වෙන්නේ.</p></div></div>`; }
async function joinPickPhoto(inp){ const f=inp.files&&inp.files[0]; if(!f) return;
 const b=document.getElementById('jPhotoBox'); if(b) b.innerHTML='<div class="spin" style="width:28px;height:28px"></div>';
 try{ S.joinPhoto=await squareImage(f,256,58000); joinSave(); if(b) b.innerHTML=`<img src="${S.joinPhoto}" style="width:100%;height:100%;object-fit:cover">`; const l=b&&b.parentNode.querySelector('.link'); if(l) l.textContent='✅ Photo එක හරි — වෙනස් කරන්න ඔබන්න'; }
 catch(e){ if(b) b.innerHTML=S.joinPhoto?`<img src="${S.joinPhoto}" style="width:100%;height:100%;object-fit:cover">`:'<span style="font-size:34px">📷</span>'; toast(e.message,'err'); }
 inp.value=''; }
/* keep what was typed (and the photo) if the phone reloads the page while the camera / gallery is open */
const J_FIELDS=['jName','jPhone','jNIC','jBday','jAddr','jEmN','jEmP'];
function joinSave(){ try{ const o={photo:S.joinPhoto||''}; J_FIELDS.forEach(k=>{ const e=document.getElementById(k); if(e) o[k]=e.value; }); sessionStorage.setItem('rgh_join_draft',JSON.stringify(o)); }catch(e){} }
function joinRestore(){ try{ const o=JSON.parse(sessionStorage.getItem('rgh_join_draft')||'null'); if(!o) return; J_FIELDS.forEach(k=>{ const e=document.getElementById(k); if(e && !e.value && o[k]) e.value=o[k]; });
 if(!S.joinPhoto && o.photo){ S.joinPhoto=o.photo; const b=document.getElementById('jPhotoBox'); if(b) b.innerHTML=`<img src="${S.joinPhoto}" style="width:100%;height:100%;object-fit:cover">`; } }catch(e){} }
document.addEventListener('input',e=>{ if(e.target && J_FIELDS.indexOf(e.target.id)>=0) joinSave(); });
// never reload the page by itself while someone is filling the register form
const _typingJ = typing;
typing = function(){ return (!S.user && !!joinCode()) || _typingJ(); };
async function joinSubmit(){
 const n1=(v('pw1')||'').trim(), n2=(v('pw2')||'').trim(), bad=pwChecks().find(c=>!c[0]);
 if(!S.joinPhoto) return toast('Profile photo එකක් තෝරන්න.','err');
 if(bad) return toast(bad[2],'err');
 if(n1!==n2) return toast('Password දෙක එක වගේ නෑ. ආයේ type කරන්න.','err');
 const data={code:joinCode(),name:(v('jName')||'').trim(),phone:v('jPhone'),nic:v('jNIC'),birthday:v('jBday'),address:v('jAddr'),emName:v('jEmN'),emPhone:v('jEmP'),password:n1,photo:S.joinPhoto,device:devId(),ua:navigator.userAgent.slice(0,200)};
 try{ const r=await api('join.submit',data);
  try{ sessionStorage.removeItem('rgh_join'); sessionStorage.removeItem('rgh_join_draft'); }catch(e){} S.joinPhoto=''; S.joinState=null;
  saveSession(r.token,r.user); S.page='dashboard'; S.counts={leaves:0,att:0}; render(); toast('ආයුබෝවන් '+r.user.name+'! Register වුණා 🎉','ok'); loadPage(); startSync(); setTimeout(()=>enablePush(true),1500);
 }catch(e){ toast(e.message,'err'); if(e.code==='INVITE'){ S.joinState='bad:'+e.message; render(); } } }
const _handleJ = handlePageCode;
handlePageCode = function(code){ if(/^#?join=/.test(String(code||''))){ toast('අලුත් කෙනෙක් register කරන්න මේ link එක එයාගේ phone එකෙන් open කරන්න.',''); return; } return _handleJ(code); };

// ---- admin: make / share / cancel links
async function inviteMenu(){ const r=await run('adm.invites'); if(!r) return;
 const open=r.rows.filter(x=>x.status==='OPEN');
 modal(`<h3>🔗 Register link</h3><p class="muted">අලුත් staff කෙනාට link එක යවන්න. එයා තමන්ගේ විස්තර, photo එක, password එක දාලා register වෙනවා. Link එක <b>එක පාරයි</b>, <b>දවස් 7යි</b>.</p>
 <button class="btn btn-primary btn-block mt" onclick="inviteNew()">${ic('plus',18)} අලුත් link එකක් හදන්න</button>
 ${r.rows.length?`<div class="mt" style="max-height:40vh;overflow:auto">${r.rows.map(x=>`<div class="list-item"><div class="grow"><b>${x.status==='OPEN'?'🟢 පාවිච්චි කරන්න පුළුවන්':x.status==='USED'?'✅ '+esc(x.usedBy)+' register වුණා':x.status==='EXPIRED'?'⌛ කාලය ඉවරයි':'✖ Cancel කළා'}</b><small>හැදුවේ ${esc(String(x.created).slice(0,16))} · ${x.status==='OPEN'?'ඉවර වෙන්නේ '+esc(x.expires):''}</small></div>${x.status==='OPEN'?`<a class="link" onclick="inviteCancel('${esc(x.id)}')">Cancel</a>`:''}</div>`).join('')}</div>`:''}
 <div class="acts"><button class="btn btn-ghost" onclick="closeModal()">Close</button></div>`); }
async function inviteNew(){ const r=await run('adm.createInvite'); if(!r) return; S.lastInvite=r.link;
 const msg='R.G.H Online Shop — staff app එකට register වෙන්න මේ link එක ඔබේ phone එකෙන් open කරන්න: '+r.link;
 modal(`<h3>✅ Link එක හැදුවා</h3><p class="muted">මේක අලුත් කෙනාට යවන්න. ${esc(r.expires)} වෙනකම් එක පාරක් වැඩ කරනවා.</p>
 <div class="pw-box" style="font-size:13px;word-break:break-all;user-select:all">${esc(r.link)}</div>
 <a class="btn btn-block mt" style="background:#16a34a;color:#fff" target="_blank" href="https://wa.me/?text=${encodeURIComponent(msg)}">${ic('send',18)} WhatsApp එකෙන් යවන්න</a>
 <button class="btn btn-ghost btn-block mt" onclick="inviteCopy()">📋 Copy කරන්න</button>
 <div class="acts"><button class="btn btn-primary" onclick="closeModal()">Done</button></div>`); }
async function inviteCopy(){ try{ await navigator.clipboard.writeText(S.lastInvite); toast('Copy කළා','ok'); }catch(e){ toast('Link එක ඔබලා අල්ලාගෙන copy කරන්න.',''); } }
function inviteCancel(id){ confirmDlg('මේ link එක cancel කරන්නද?','ඊට පස්සේ ඒ link එකෙන් register වෙන්න බෑ.','Cancel කරන්න',async()=>{ if(await run('adm.cancelInvite',{id},'Cancel කළා')) inviteMenu(); },true); }
const _avEmpJ = AV.employees;
AV.employees = function(){ const h=_avEmpJ(); const k='onclick="editEmp()">'; const i=h.indexOf(k); if(i<0) return h; const j=h.lastIndexOf('<button',i);
 return h.slice(0,j)+`<button class="btn btn-ghost" style="margin-right:8px" onclick="inviteMenu()">🔗 Register link</button>`+h.slice(j); };
// ---- admin: people who registered with a link → set join date + salary
const _avDashJ = AV.dashboard;
AV.dashboard = function(){ const d=S.d, h=_avDashJ(), n=d.newStaff||[]; if(!n.length) return h;
 return injectTop(h, `<div class="card mt" style="border:2px solid #6366f1"><div class="card-h"><h3>🆕 අලුත් staff — ආපු දවසයි basic පඩියයි දාන්න</h3></div>${n.map(x=>`<div class="list-item">${avatar(x.name)}<div class="grow"><b>${esc(x.name)}</b><small>Register වුණේ ${esc(String(x.created).slice(0,16))}</small></div><button class="btn btn-primary btn-sm" onclick="setupNew('${esc(x.id)}')">පඩිය දාන්න</button></div>`).join('')}</div>`); };
async function setupNew(id){ S.setupAfter=id; await go('employees'); setTimeout(()=>{ if(S.d && S.d.rows && S.d.rows.find(x=>x.id===id)) editEmp(id); },300); }
const _editEmpJ = editEmp;
editEmp = function(id){ _editEmpJ(id); if(!id) return; const e=S.d.rows.find(x=>x.id===id)||{}; if(e.joinDate || e.salary>0) return;
 const f=document.getElementById('eSal'); if(!f) return; const d=S.d;
 f.closest('.field').outerHTML=`<div class="note warn">${ic('info',18)}<span>මේ කෙනා register link එකෙන් ආවේ. ආපු දවසයි basic පඩියයි දාන්න.</span></div>
 <div class="field mt"><label for="eJoinNew">Join date (වැඩට ආපු දවස)</label><input id="eJoinNew" type="date" class="input" value="${d.today}"></div>
 <div class="field"><label for="eProb">Basic salary — first ${d.probationMonths} months</label><input id="eProb" type="number" min="1" step="1" class="input" inputmode="numeric" value="${Number(d.probationSalary)||''}" placeholder="LKR"></div>
 <div class="field"><label for="eReg">Basic salary after ${d.probationMonths} months</label><input id="eReg" type="number" min="1" step="1" class="input" inputmode="numeric" value="${Number(d.options[0])||''}" placeholder="LKR"></div>`; };
const _saveEmpJ = saveEmp;
saveEmp = async function(id){ const j=document.getElementById('eJoinNew'); if(id && j){ if(!j.value) return toast('Join date එක දාන්න.','err');
  if(document.getElementById('eProb') && !(Number(v('eProb'))>0)) return toast('Enter the basic salary for the first months.','err');
  const r=await run('adm.setupJoin',{id,joinDate:j.value,regularSalary:Number(v('eReg')),probationSalary:Number(v('eProb'))}); if(!r) return; }
 return _saveEmpJ(id); };

/* ---------------- this month's salary: full amount first, then every + and − ---------------- */
function monthPayCard(m){ if(!m) return ''; const mo=MONTHS[+m.ym.slice(5)-1];
 return `<div class="card mt mpay"><div class="card-h"><h3>💰 ${mo} මාසේ ඔයාගේ පඩිය</h3><a class="link" onclick="go('salary')">විස්තර →</a></div>
 <div class="mp-now">LKR ${bnum(m.now)}</div>
 <div class="muted" style="font-size:12.5px">${m.items.length?'සම්පූර්ණ පඩිය LKR '+bnum(m.full)+' · වෙනස්කම් පහළින්':'නිවාඩු 4ම නොගෙන වැඩ කළොත් ලැබෙන සම්පූර්ණ පඩිය'}</div>
 <div class="mp-list"><div class="mp-row"><span>සම්පූර්ණ පඩිය<small>basic + නොගත්ත නිවාඩු bonus</small></span><b>${bnum(m.full)}</b></div>
 ${m.items.map(i=>`<div class="mp-row${/^(🏆|🚚)/.test(i.t)?' mp-bonus':''}"><span>${esc(i.t)}${i.s?`<small>${esc(i.s)}</small>`:''}</span><b class="${i.a<0?'neg':'pos'}">${i.a<0?'−':'+'} ${bnum(Math.abs(i.a))}</b></div>`).join('')}
 <div class="mp-row tot"><span>දැනට ඔයාගේ පඩිය</span><b>LKR ${bnum(m.now)}</b></div></div>
 </div>`; }
/* Bonus celebration: from the day before the month's last day, once per bonus per month */
function bonusCelebrate(m){
  const b=m&&m.bonus; if(!b||!(b.perfect||b.delivery)||!S.user) return;
  const k='rgh_bonus_'+S.user.id+'_'+m.ym+'_'+(b.perfect?'p':'')+(b.delivery?'d':''); if(store.get(k)) return;
  if(document.querySelector('#modal .dlg')){ setTimeout(()=>bonusCelebrate(m),3000); return; }
  store.set(k,'1');
  const rows=[b.perfect?`<div class="bc-row" style="animation-delay:.5s"><span>🏆 Perfect attendance bonus</span><b>+ ${bnum(b.perfect)}</b></div>`:'',
    b.delivery?`<div class="bc-row" style="animation-delay:.9s"><span>🚚 Delivery bonus${b.pct!=null?' ('+b.pct+'%)':''}</span><b>+ ${bnum(b.delivery)}</b></div>`:''].join('');
  confetti(160); try{beep();}catch(e){}
  modal(`<div class="center bc"><div class="bc-trophy">${b.perfect?'🏆':'🚚'}</div><h3 class="mt">සුබ පැතුම්! 🎉</h3>
   <p class="muted">${b.perfect&&b.delivery?'Perfect attendance එකයි team එකේ delivery ඉලක්කයයි දෙකම දිනුවා!':b.perfect?'මාසෙම නිවාඩු, පරක්කු නැතුව වැඩ කරලා perfect bonus එක දිනුවා!':'Team එකේ delivery success rate එක ඉලක්කය පැන්නා!'}</p>
   <div class="bc-list">${rows}</div><div class="bc-tot">ඔයාගේ පඩියට එකතු වුණා ✅<b>LKR ${bnum(m.now)}</b></div></div>
   <div class="acts"><button class="btn btn-primary" onclick="closeModal();setTimeout(()=>confetti(80),200)">ස්තූතියි 🙏</button></div>`);
}
const _evDashM = EV.dashboard;
EV.dashboard = function(){ const d=S.d, h=_evDashM(); if(d&&d.month) setTimeout(()=>bonusCelebrate(d.month),1200); return d&&d.month ? injectTop(h, monthPayCard(d.month)) : h; };
const _evSalM = EV.salary;
EV.salary = function(){ const p=S.d, h=_evSalM(); return p&&p.month ? monthPayCard(p.month)+'<div style="height:14px"></div>'+h : h; };

/* ---------------- 8:45 start + grace time countdown ---------------- */
const _lossBoxG = lossBox;
lossBox = function(d){
  const rec=d&&d.rec, R=(d&&d.rules)||{}; if(!R.start||!R.inCut) return _lossBoxG(d);
  if(rec&&(rec.in||rec.type==='ABSENT')) return _lossBoxG(d); if(d.leaveToday==='FULL'||d.today!==localToday()||d.flex) return _lossBoxG(d);
  const now=toMin(nowHM()); if(now<=toMin(R.start)||now>toMin(R.inCut)) return _lossBoxG(d);
  return `<div class="grace-box" id="graceBox"><span id="lossAmt" hidden></span><div class="gr-t">⏳ සහන කාලය · ඉක්මනට check in වෙන්න!</div>
   <div class="gr-c" id="graceT">${graceLeft(R)}</div><div class="gr-s">${fmt12(R.inCut)} න් පස්සේ පඩි කැපෙනවා${graceBonusLine(d)}</div></div>`;
};
function graceLeft(R){ const n=new Date(), end=toMin(R.inCut)*60, cur=n.getHours()*3600+n.getMinutes()*60+n.getSeconds(), left=Math.max(0,end+59-cur); return String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0'); }
setInterval(()=>{ const el=document.getElementById('graceT'); if(!el) return; const R=(S.d&&S.d.rules)||{}; if(!R.inCut) return; if(toMin(nowHM())>toMin(R.inCut)){ render(); return; } el.textContent=graceLeft(R); },1000);

/* ---------------- stay until 5:25 (admin says there is work today) ---------------- */
function stayActive(){ const d=S.d; if(!d||!d.stay||d.flex) return null; const rec=d.rec||d.today; if(!rec||typeof rec!=='object'||!rec.in||rec.out||rec.type==='ABSENT') return null; return toMin(nowHM())<toMin(d.stay.until)?d.stay:null; }
const _evDashS = EV.dashboard;
EV.dashboard = function(){ const h=_evDashS(), s=stayActive(); if(!s) return h;
 return injectTop(h, `<div class="stay-box">🕔 <b>අද ${fmt12(s.until)} දක්වා ඉන්න</b><small>අද වැඩ තියෙනවා. කරුණාකර ${fmt12(s.until)} දක්වා shop එකේ ඉඳලා ඊට පස්සේ check out කරන්න.</small></div>`); };
const _doOutS = doCheckOut;
doCheckOut = function(cut){ const s=stayActive(); if(!s) return _doOutS(cut);
 window.__stayOutGo=()=>{ closeModal(); _doOutS(cut); };
 window.__stayCancel=()=>{ closeModal(); modal(`<div class="nq"><div class="nq-ic">🕔</div><h3>එහෙනම් දැන් check out වෙනවද?</h3>
 <div class="acts" style="flex-wrap:wrap;gap:8px"><button class="btn btn-ghost" data-wait onclick="closeModal()">නෑ</button><button class="btn btn-primary" data-wait onclick="__stayOutGo()">ඔව්, check out</button></div></div>`); waitBtns(5); };
 modal(`<div class="nq"><div class="nq-ic">🕔</div><h3>අද හවස ${fmt12(s.until)} දක්වා ඉන්න</h3><p>අද වැඩ තියෙනවා. කරුණාකර හවස <b>${fmt12(s.until)}</b> දක්වා shop එකේ ඉඳලා ඊට පස්සේ check out කරන්න.</p>
 <div class="acts" style="flex-wrap:wrap;gap:8px"><button class="btn btn-ghost" data-wait onclick="__stayCancel()">Cancel</button><button class="btn btn-primary" data-wait onclick="closeModal()">OK</button></div></div>`); waitBtns(5); };
/* buttons marked data-wait stay locked for n seconds so the message is read first */
function waitBtns(n){ const bs=[...document.querySelectorAll('#modal [data-wait]')]; const lab=bs.map(b=>b.innerHTML); let t=n;
 const show=()=>bs.forEach((b,i)=>{ b.disabled=t>0; b.style.opacity=t>0?'.45':''; b.innerHTML=lab[i]+(t>0?' ('+t+')':''); });
 show(); const iv=setInterval(()=>{ t--; if(!document.body.contains(bs[0])){ clearInterval(iv); return; } show(); if(t<=0) clearInterval(iv); },1000); }
const _avDashS = AV.dashboard;
AV.dashboard = function(){ const d=S.d, h=_avDashS(); if(!d||!d.stayAt) return h; const until=d.stay?d.stay.until:d.stayAt, past=toMin(nowHM())>=toMin(until);
 if(!d.stay && past) return h;
 return injectTop(h, d.stay
  ? `<div class="card mt sh-card sh-on"><div class="sh-top"><span class="sh-ok">✅</span><div class="grow"><h3>අද ${fmt12(d.stay.until)} දක්වා ඉන්න කිව්වා</h3><p>${fmt12(d.stay.at)} ට team එකට කිව්වා · ඊට කලින් check out කරන අයට perfect bonus නෑ</p></div></div>${past?'':`<button class="btn btn-ghost btn-sm sh-cancel" onclick="stayCancel()">Cancel කරන්න</button>`}</div>`
  : `<div class="card mt sh-card"><h3>🕔 අද ${fmt12(until)} දක්වා ඉන්න කියන්න</h3><p>Button එක තත්පර 1ක් ඔබාගෙන ඉන්න · check in වෙලා ඉන්න හැමෝටම notification එකක් යනවා · අමතර පඩියක් නෑ</p><div class="hold" id="stayHold" onpointerdown="holdStart(event)" onpointerup="holdStop()" onpointerleave="holdStop()" onpointercancel="holdStop()" oncontextmenu="return false"><i></i><span>👆 ඔබාගෙන ඉන්න…</span></div></div>`); };
let __holdT=null;
function holdStart(e){ e.preventDefault(); const el=document.getElementById('stayHold'); if(!el||el.classList.contains('done')) return; el.classList.add('on'); try{ navigator.vibrate&&navigator.vibrate(15); }catch(x){}
 clearTimeout(__holdT); __holdT=setTimeout(async()=>{ el.classList.remove('on'); el.classList.add('done'); el.querySelector('span').textContent='📣 Team එකට කියනවා…'; try{ navigator.vibrate&&navigator.vibrate([30,40,30]); }catch(x){}
  const r=await run('adm.stayLate',{},'Team එකට කිව්වා ✅'); if(r) go('dashboard'); else { el.classList.remove('done'); el.querySelector('span').textContent='👆 ඔබාගෙන ඉන්න…'; } },1000); }
function holdStop(){ const el=document.getElementById('stayHold'); if(!el||el.classList.contains('done')) return; clearTimeout(__holdT); el.classList.remove('on'); }
function stayLate(u){ confirmDlg('අද '+fmt12(u)+' දක්වා ඉන්න කියන්නද?','Check in වෙලා ඉන්න හැමෝටම notification එකක් යනවා. '+fmt12(u)+' ට කලින් check out කරන අයට මේ මාසේ perfect bonus එක නැති වෙනවා.','ඔව්, කියන්න',async()=>{ const r=await run('adm.stayLate',{},'කිව්වා ✅'); if(r) go('dashboard'); }); }
function stayCancel(){ confirmDlg('අද ඉන්න කිව්ව එක cancel කරන්නද?','Staff ලාට "අද ඉන්න ඕන නෑ" කියලා notification එකක් යනවා.','Cancel කරන්න',async()=>{ const r=await run('adm.stayCancel',{},'Cancel කළා'); if(r) go('dashboard'); },true); }

/* ---------------- 12:00 no-show question (admin) ---------------- */
function noShowBtns(id,date,pop,pend,left,name){ const a=`'${esc(id)}','${esc(date)}',${pop},${left==null?'null':Number(left)},'${esc(name||'')}'`;
 if(pend) return `<button class="btn btn-primary btn-sm" onclick="noShowAsk('APPROVE',${a},'${esc(pend)}')">✅ නිවාඩුව approve කරන්න</button><button class="btn btn-ghost btn-sm" onclick="noShowAsk('WORKED',${a})">💼 දවසම වැඩ</button>`;
 return `<button class="btn btn-primary btn-sm" onclick="noShowAsk('FULL',${a})">🌴 නිවාඩු</button><button class="btn btn-ghost btn-sm" onclick="noShowAsk('HALF',${a})">🌗 Half day</button><button class="btn btn-green btn-sm" onclick="noShowAsk('WORKED',${a})">💼 දවසම වැඩ</button>`; }
// every choice asks the admin to confirm first, and says what will happen to the salary
function noShowAsk(choice,id,date,pop,left,name,pendType){ const ns=((S.d&&S.d.noShow)||[]).find(x=>x.id===id)||{}; if(left==null&&ns.left!=null) left=ns.left; if(!pendType&&ns.pending) pendType=ns.pending; name=name||ns.name;
 const who=name||'මෙයා', t=choice==='APPROVE'?pendType:choice, need=t==='FULL'?1:0.5, L=left==null?null:Number(left);
 let title, body, ok;
 if(choice==='WORKED'){ title=`${who} අද දවසම වැඩ කළාද?`; body=`අද දවස <b>සම්පූර්ණ වැඩ දවසක්</b> විදියට දානවා. පඩි කැපෙන්නේ නෑ, නිවාඩු වලින් අඩු වෙන්නේ නෑ.${pendType?'<br>එයාගේ නිවාඩු request එක reject වෙනවා.':''}`; ok='💼 ඔව්, දවසම වැඩ'; }
 else { const word=t==='FULL'?'මුළු දවසේ නිවාඩුවක්':'half day නිවාඩුවක්';
  const money = L==null?'' : L>=need ? `<br><br>🌴 එයාට මේ මාසේ නිවාඩු <b>${L}ක්</b> ඉතුරුයි — <b>නිවාඩුවෙන් අඩු වෙනවා</b>, පඩි කැපෙන්නේ නෑ.`
   : (t==='FULL'&&L<=0) ? `<br><br>⚠️ එයාට මේ මාසේ පඩි සහිත නිවාඩු <b>ඉවරයි</b> — <b>Absent</b> විදියට mark වෙලා <b>පඩියෙන් කැපෙනවා</b>.`
   : `<br><br>⚠️ එයාට ඉතුරු නිවාඩු <b>${L}යි</b> — ඉතුරු කොටස <b>පඩියෙන් කැපෙනවා</b>.`;
  title=`${who} අද නිවාඩුද?`; body=`අද දවස ${word} විදියට දානවා.${money}`; ok=choice==='APPROVE'?'✅ ඔව්, approve කරන්න':'ඔව්, හරි'; }
 confirmDlg(title, body, ok, ()=>noShowAns(id,date,choice,pop)); }
async function noShowAns(id,date,choice,pop){ const r=await run('adm.noShow',{empId:id,date:date,choice:choice});
 if(r) toast(r.mode==='WORKED'?'දවසම වැඩ කියලා දැම්මා 💼':r.mode==='ABSENT'?'නිවාඩු ඉවර නිසා Absent වුණා':'නිවාඩු දැම්මා 🌴','ok');
 if(pop&&nqShowing) ackNotif(false); if(S.page==='dashboard') go('dashboard'); }
const _avDashN = AV.dashboard;
AV.dashboard = function(){ const d=S.d, h=_avDashN(), n=(d&&d.noShow)||[]; if(!n.length) return h;
 return injectTop(h, `<div class="card mt" style="border:2px solid #dc2626"><div class="card-h"><h3>❓ අද තවම ආවේ නෑ — නිවාඩුද? (${n.length})</h3></div>${n.map(x=>`<div class="list-item" style="flex-wrap:wrap;gap:8px"><div class="grow" style="flex:1 1 100%"><b>${esc(x.name)}</b> <small style="display:inline">· Check in නෑ · ${x.pending?`<b style="color:#b45309">${x.pending==='FULL'?'මුළු දවසේ':'Half day'} නිවාඩු request එකක් — තාම approve කරලා නෑ</b>`:'නිවාඩු දාලා නෑ'}</small></div><div class="row" style="gap:6px;flex-wrap:wrap">${noShowBtns(x.id,d.today,false,x.pending||'',x.left,x.name)}</div></div>`).join('')}</div>`); };
const _pumpN = pumpNotif;
pumpNotif = function(){ const n=NQ[0];
 if(!nqShowing && n && String(n.page||'').indexOf('noshow:')===0 && !document.hidden && S.user && S.user.role==='ADMIN'){
  const m=document.getElementById('modal'); if(m.innerHTML && !document.getElementById('nqPop')){ setTimeout(pumpNotif,2500); return; }
  NQ.shift(); nqShowing=n; chime(true); const pr=n.page.split(':'), id=pr[1], date=pr[2], pend=pr[3]==='P';
  modal(`<div id="nqPop" class="nq"><div class="nq-ic">🕛</div><h3>${esc(n.title)}</h3><p>${esc(n.body)}</p><small class="muted">${new Date(n.at).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}${NQ.length?' · තව '+NQ.length+' ක් තියෙනවා':''}</small></div>
  <div class="acts" style="flex-wrap:wrap;gap:8px">${noShowBtns(id,date,true,pend?(String(n.body).indexOf('Half day')>=0?'HALF':'FULL'):'',null,String(n.title).replace(/^❓\s*/,'').replace(/ තවම ආවේ නෑ$/,''))}<button class="btn btn-ghost btn-sm" onclick="ackNotif(false)">පස්සේ</button></div>`);
  const ov=document.querySelector('#modal .ov'); if(ov) ov.onclick=null; return; }
 return _pumpN(); };

/* ---------------- check in on a leave day: ask first ---------------- */
const SI_MON=['ජනවාරි','පෙබරවාරි','මාර්තු','අප්‍රේල්','මැයි','ජූනි','ජූලි','අගෝස්තු','සැප්තැම්බර්','ඔක්තෝබර්','නොවැම්බර්','දෙසැම්බර්'];
const siDate = s => s ? SI_MON[+s.slice(5,7)-1]+' '+(+s.slice(8,10)) : '';
function leaveAsk(type){ return new Promise(res=>{ window.__lvRes=res; const dt=siDate(localToday());
 const full=type==='FULL';
 modal(`<div class="nq"><div class="nq-ic">${full?'🌴':'🌗'}</div><h3>${full?'අද ඔයාට නිවාඩු දාලා තියෙන්නේ':'අද ඔයාට half day නිවාඩුවක්'}</h3><p>ඔයා අද (<b>${esc(dt)}</b>) <b>${full?'මුළු දවසේ නිවාඩුවක්':'half day නිවාඩුවක්'}</b> ඉල්ලලා තියෙනවා.${full?' ඒත් දැන් check in වෙනවා.':''}<br><br>${full?'අද නිවාඩු නේද?':'අද මුළු දවසම වැඩ කරනවද?'}</p></div>
 <div class="acts">${full?`<button class="btn btn-ghost" onclick="closeModal();__lvRes(null)">ඔව්, නිවාඩු</button><button class="btn btn-primary" onclick="closeModal();__lvRes('WORK')">💼 නෑ, අද වැඩ කරනවා</button>`
  :`<button class="btn btn-ghost" onclick="closeModal();__lvRes('KEEP')">නෑ, half day විතරයි</button><button class="btn btn-primary" onclick="closeModal();__lvRes('WORK')">💼 ඔව්, මුළු දවසම</button>`}</div>`);
 const ov=document.querySelector('#modal .ov'); if(ov) ov.onclick=null; }); }
function leaveWorkDone(left){ modal(`<div class="nq"><div class="nq-ic">✅</div><h3>හරි! අද වැඩ දවසක් 💪</h3><p>අද නිවාඩුව cancel කළා. අද ඔයා වැඩ කරපු දවසක් විදියට ගණන් වෙනවා.<br><br>🌴 ඔයාගේ නිවාඩු දවසක් ඉතුරු වුණා — <b>මේ මාසේ තව නිවාඩු ${esc(String(left))}ක් තියෙනවා</b>.</p></div><div class="acts"><button class="btn btn-primary" onclick="closeModal()">OK</button></div>`); }
const _runL = run;
run = async function(a,d,m){
 if(a!=='emp.checkIn') return _runL(a,d,m);
 if(d&&d.leaveAns) return _runL(a,d,m);
 try{ const pl=PLD[pageKey()]; const r=await api(a,d,false,pl?{action:pl.action,data:pl.data||{}}:null); PC={}; try{ savePC(); }catch(e){} if(m) toast(m,'ok'); return r; }
 catch(e){
  if(String(e.code||'').indexOf('LEAVE_ASK_')===0){ const ans=await leaveAsk(e.code.slice(10)); if(!ans) return null;
   const r=await run(a,Object.assign({},d,{leaveAns:ans}),m); if(r&&r.leaveCancelled) setTimeout(()=>leaveWorkDone(r.leaveLeft),400); return r; }
  if(e.code==='WFH_ASK') return _runL(a,d,m);
  if(e.code!=='AUTH') toast(e.message,'err'); return null; } };

/* ---------------- leave request: someone already has approved leave that day ---------------- */
const _submitLeaveC = submitLeave;
submitLeave = async function(){ const date=v('lvDate'), reason=v('lvReason'); if(!date||!reason||reason.trim().length<3) return _submitLeaveC();
 let names=[]; try{ names=(await api('emp.leaveClash',{date:date},true)).approved||[]; }catch(e){}
 if(!names.length) return _submitLeaveC();
 window.__clashGo=()=>{ closeModal(); _submitLeaveC(); };
 modal(`<div class="nq"><div class="nq-ic">👥</div><h3>ඒ දවසට තව කෙනෙක් නිවාඩු</h3><p><b>${esc(siDate(date))}</b> දවසට <b>${names.map(esc).join(', ')}</b> දැනටමත් නිවාඩු අරන් තියෙනවා (approve වෙලා).<br><br>එකම දවසේ දෙන්නෙක් නැති වුණොත් shop එකේ වැඩ ටිකක් අමාරු වෙන්න පුළුවන්. තාමත් මේ දවසටම නිවාඩු ඉල්ලන්නද?</p></div>
 <div class="acts"><button class="btn btn-ghost" onclick="closeModal();const e=document.getElementById('lvDate'); if(e){e.focus(); try{e.showPicker()}catch(x){}}">📅 වෙන දවසක් තෝරන්න</button><button class="btn btn-primary" onclick="__clashGo()">ඔව්, ඉල්ලන්න</button></div>`); };

/* ---------------- team leave ---------------- */
function teamLine(t){ return `${t.type==='FULL'?'🏖️ මුළු දවසම':'🌗 Half day · '+fmt12(t.from)+' – '+fmt12(t.to)+' වැඩ'} · ${t.paid?'<b style="color:#15803d">පඩි කැපෙන්නේ නෑ</b>':'<b style="color:#b45309">නිවාඩුවෙන් අඩු වෙනවා</b>'}${t.note?' · '+esc(t.note):''}`; }
function teamView(){ const d=S.d, up=d.rows.filter(t=>t.date>=d.today).reverse(), old=d.rows.filter(t=>t.date<d.today);
 const row=(t,can)=>`<div class="list-item" style="flex-wrap:wrap;gap:8px"><div class="grow"><b>${esc(niceDate(t.date))}</b><small>${teamLine(t)}</small></div>${can?`<button class="btn btn-ghost btn-sm" onclick="teamCancel('${esc(t.id)}','${esc(t.date)}')">Cancel</button>`:''}</div>`;
 return `<div class="grid g2" style="align-items:start"><div class="card"><div class="card-h"><h3>🏖️ Team එකටම නිවාඩුවක් දෙන්න</h3></div>
 <div class="field"><label for="tlDate">දවස</label><input id="tlDate" type="date" class="input" min="${esc(d.today.slice(0,7))}-01"></div>
 <div class="field"><label>කොච්චරද?</label><div class="row" style="gap:16px;flex-wrap:wrap"><label><input type="radio" name="tlType" value="FULL" checked onchange="teamType()"> මුළු දවසම</label><label><input type="radio" name="tlType" value="HALF" onchange="teamType()"> Half day</label></div></div>
 <div id="tlTimes" class="grid g2" style="display:none"><div class="field"><label for="tlFrom">වැඩ පටන් ගන්නේ</label><input id="tlFrom" type="time" class="input" value="08:45"></div><div class="field"><label for="tlTo">වැඩ ඉවර වෙන්නේ</label><input id="tlTo" type="time" class="input" value="13:00"></div></div>
 <div class="field"><label>පඩිය</label><div style="display:flex;flex-direction:column;gap:8px"><label><input type="radio" name="tlPaid" value="1" checked> ✅ පඩි කපන්නේ නැතුව (නිවාඩු දවස් වලිනුත් අඩු වෙන්නේ නෑ)</label><label><input type="radio" name="tlPaid" value="0"> ✂️ පඩි කපලා — එක්කෙනාගේ නිවාඩුවෙන් අඩු වෙනවා (නිවාඩු ඉවර නම් පඩියෙන්)</label></div></div>
 <div class="field"><label for="tlNote">හේතුව (ඕන නම්)</label><input id="tlNote" class="input" maxlength="120" placeholder="උදා: පෝය දවස"></div>
 <button class="btn btn-primary btn-block" onclick="teamAdd()">🏖️ Team එකට දෙන්න</button>
 <div class="hint mt">${ic('info',15)}<span>හැමෝටම notification එකක් යනවා. Perfect bonus එකට බලපාන්නේ නෑ. ISHANI වගේ flexible පඩි ක්‍රමයේ අයට අදාළ නෑ.</span></div></div>
 <div class="card"><div class="card-h"><h3>ඉස්සරහට එන team නිවාඩු</h3></div>${up.map(t=>row(t,true)).join('')||'<div class="empty">තාම නෑ.</div>'}
 ${old.length?`<div class="card-h mt"><h3>කලින් දුන්නු</h3></div>${old.map(t=>row(t,false)).join('')}`:''}</div></div>`; }
function teamType(){ const h=(document.querySelector('input[name=tlType]:checked')||{}).value==='HALF'; const e=document.getElementById('tlTimes'); if(e) e.style.display=h?'':'none'; }
function teamAdd(){ const date=v('tlDate'), type=(document.querySelector('input[name=tlType]:checked')||{}).value, paid=(document.querySelector('input[name=tlPaid]:checked')||{}).value==='1', from=v('tlFrom'), to=v('tlTo'), note=v('tlNote');
 if(!date) return toast('දවස තෝරන්න.','err');
 const o={date,type,paid,from,to,note};
 confirmDlg('Team එකටම නිවාඩුවක් දෙන්නද?',`<b>${esc(niceDate(date))}</b><br>${teamLine(o)}<br><br>හැමෝටම notification එකක් යනවා.`,'ඔව්, දෙන්න',async()=>{ const r=await run('adm.addTeamLeave',o,'Team නිවාඩුව දැම්මා ✅'); if(r) reload(); }); }
function teamCancel(id,date){ confirmDlg('Team නිවාඩුව cancel කරන්නද?',`${esc(niceDate(date))} දවස සාමාන්‍ය වැඩ දවසක් වෙනවා. හැමෝටම notification එකක් යනවා.`,'Cancel කරන්න',async()=>{ const r=await run('adm.cancelTeamLeave',{id},'Cancel කළා'); if(r) reload(); },true); }
const _pagesT = pages;
pages = function(){ const P=_pagesT(); if(!(S.user && S.user.role==='ADMIN')) return P;
 const out={}; Object.keys(P).forEach(k=>{ out[k]=P[k]; if(k==='leaves') out.teamleave={t:'Team නිවාඩු',i:'calendar',load:()=>api('adm.teamLeaves'),v:()=>teamView()}; }); if(!out.teamleave) out.teamleave={t:'Team නිවාඩු',i:'calendar',load:()=>api('adm.teamLeaves'),v:()=>teamView()}; return out; };
// staff: coming team leave on the dashboard
const _evDashT = EV.dashboard;
EV.dashboard = function(){ const d=S.d, h=_evDashT(), t=(d&&d.team)||[]; if(!t.length) return h;
 return injectTop(h, `<div class="note ok mt" style="background:#ecfdf5;border-color:#86efac">🏖️<span><b>Team නිවාඩු</b><br>${t.slice(0,3).map(x=>`${x.date===d.today?'<b>අද</b>':esc(niceDate(x.date))} — ${teamLine(x)}`).join('<br>')}</span></div>`); };

/* ---------------- perfect bonus: 8:50 in, 5:10 out, 2 leave days ---------------- */
function perfOn(d){ const P=d&&d.perf; return P&&P.applies&&localToday()>=(P.from||'2027-01-01')?P:null; }
function graceBonusLine(d){ const P=perfOn(d); if(!P) return ''; return toMin(nowHM())<=toMin(P.inBy)
 ? ` · <b>${fmt12(P.inBy)} ට කලින් check in වුණොත් perfect bonus එක බේරගන්න පුළුවන්!</b>` : ` · ${fmt12(P.inBy)} පහු වුණ නිසා මේ මාසේ perfect bonus එක ලැබෙන්නේ නෑ`; }
function perfLostIn(r){ const P=(S.d&&S.d.perf)||{}; modal(`<div class="nq"><div class="nq-ic">⚠️</div><h3>අද ${fmt12(r.perfInBy||P.inBy||'08:50')} ට පස්සේ ආවා</h3><p>අද ඔයා check in වුණේ <b>${fmt12(r.in)}</b> ට. Perfect bonus එකට හැම වැඩ දවසකම <b>${fmt12(r.perfInBy||P.inBy||'08:50')} ට කලින්</b> check in වෙන්න ඕන.</p></div><div class="acts"><button class="btn btn-primary" onclick="closeModal()">හරි</button></div>`); }
const _runP = run;
run = async function(a,d,m){ const r=await _runP(a,d,m);
 if(a==='emp.checkIn' && r && r.perfectLost==='IN' && !r.leaveCancelled && !r.__perfShown){ r.__perfShown=true; setTimeout(()=>perfLostIn(r),600); }
 return r; };
const _doOutP = doCheckOut;
doCheckOut = function(cut){ const P=perfOn(S.d), now=nowHM();
 if(!P || stayActive() || toMin(now)>=toMin(P.outAfter)) return _doOutP(cut);
 window.__perfOutGo=()=>{ closeModal(); _doOutP(cut); };
 modal(`<div class="nq"><div class="nq-ic">⏰</div><h3>තව ටිකක් ඉන්න!</h3><p>දැන් වෙලාව <b>${fmt12(now)}</b>. Perfect bonus එකට <b>${fmt12(P.outAfter)} න් පස්සේ</b> check out කරන්න ඕන.<br><br>දැන් check out කළොත් මේ මාසේ perfect bonus එක${P.amount?' (රු. '+bnum(P.amount)+')':''} නැති වෙනවා.</p></div>
 <div class="acts" style="flex-wrap:wrap;gap:8px"><button class="btn btn-primary" onclick="closeModal()">⏳ ${fmt12(P.outAfter)} වෙනකම් ඉන්නවා</button><button class="btn btn-ghost" onclick="__perfOutGo()">ඔව්, check out</button></div>`); };
const _submitLeaveP = submitLeave;
submitLeave = async function(){ const date=v('lvDate'), type=(document.querySelector('input[name=lvType]:checked')||{}).value||'FULL', reason=v('lvReason');
 if(!date||!reason||reason.trim().length<3) return _submitLeaveP();
 let c=null; try{ c=await api('emp.leaveClash',{date:date,type:type},true); }catch(e){}
 if(!c||!c.perfOver) return _submitLeaveP();
 window.__perfLvGo=()=>{ closeModal(); _submitLeaveP(); };
 modal(`<div class="nq"><div class="nq-ic">🌴</div><h3>මේ මාසේ නිවාඩු ${esc(String(c.maxLeave))}ක් පනිනවා</h3><p>Perfect bonus එකට මාසෙකට නිවාඩු <b>${esc(String(c.maxLeave))}ක් විතරයි</b> ගන්න පුළුවන්. මේ නිවාඩුවත් එක්ක <b>${esc(SI_MON[+c.month.slice(5,7)-1])}</b> මාසේ නිවාඩු <b>${esc(String(c.leaveDays))}ක්</b> වෙනවා.<br><br>ඒ නිසා මේ මාසේ perfect bonus එක ලැබෙන්නේ නෑ. තාමත් ඉල්ලන්නද?</p></div>
 <div class="acts"><button class="btn btn-ghost" onclick="closeModal()">නෑ, එපා</button><button class="btn btn-primary" onclick="__perfLvGo()">ඔව්, ඉල්ලන්න</button></div>`); };

/* ---------------- every pop-up: sound + vibrate ---------------- */
let __lastBeep=0; const _beep0=beep; beep=function(x){ __lastBeep=Date.now(); return _beep0(x); };
const __sig=h=>{ const m=String(h||'').match(/<h3[^>]*>([\s\S]*?)<\/h3>/); return (m?m[1]:String(h||'').replace(/<[^>]+>/g,'').slice(0,60)).trim(); };
let __lastSig=''; const _modal0=modal; modal=function(html){ const el=document.getElementById('modal'), was=!!(el&&el.innerHTML), sig=__sig(html), fresh=!was||sig!==__lastSig; __lastSig=sig; _modal0(html);
 if(fresh) setTimeout(()=>{ if(Date.now()-__lastBeep>800) beep(); try{ navigator.vibrate&&navigator.vibrate([180,80,180]); }catch(x){} },60); };

/* ---------------- pay growth: each person's pay growing from 0, day by day (admin) ---------------- */
function growthCard(){ const d=S.d, G=d.growth||[]; if(!G.length) return '';
 const total=G.reduce((s,g)=>s+g.sofar,0), sel=G.find(g=>g.days)||G[0], upTo=(G.find(g=>g.upTo)||{}).upTo;
 if(!upTo) return `<div class="card" style="margin-bottom:16px"><div class="card-h"><h3>📈 දවසින් දවස පඩිය — ${ymLabel(d.ym)}</h3></div><div class="empty">මේ මාසේ තාම පටන් ගත්තේ නෑ. පළවෙනි දවසේ ඉඳන් 0 සිට එකතු වෙනවා.</div></div>`;
 const rows=G.map(g=>`<div class="list-item" style="cursor:pointer;${g.empId===sel.empId?'background:#eff6ff;border-radius:12px':''}" onclick="S.salEmp='${esc(g.empId)}';go('salary')">${avatar(g.name)}<div class="grow"><b>${esc(g.name)}</b><small>දවසකට ${lkr(g.rate)}</small></div><b>${lkr(g.sofar)}</b></div>`).join('');
 const days=(sel.days||[]).map(x=>`<tr><td>${niceDate(x.date)}</td><td style="font-size:12.5px">${esc(x.what)}</td><td class="num" style="color:${x.add>0?'#15803d':x.add<0?'#b91c1c':'#64748b'}">${x.add>0?'+':''}${lkr(x.add)}</td><td class="num"><b>${lkr(x.run)}</b></td></tr>`).join('');
 const end=sel.final!=null?`<div class="kv mt"><span>මාස අවසානය: නිවාඩු bonus, අනිත් bonus, loans</span><b>${sel.monthEnd>=0?'+':''}${lkr(sel.monthEnd)}</b></div><div class="kv"><span>අවසාන පඩිය</span><b>${lkr(sel.final)}</b></div>`
  :`<div class="note mt">${ic('info',18)}<span>නිවාඩු නොගත්ත දවස් වල bonus එක (දැනට ${lkr(sel.leaveBonus)}), perfect / delivery bonus සහ loans මාසේ අන්තිමට එකතු වෙනවා.</span></div>`;
 return `<div class="card" style="margin-bottom:16px"><div class="card-h"><div><h3>📈 දවසින් දවස පඩිය — ${ymLabel(d.ym)}</h3><small class="muted">${niceDate(upTo)} දක්වා · 0 සිට එකතු වුණ ගාණ</small></div></div>
  <div class="kv"><span>හැමෝගෙම එකතුව</span><b style="font-size:20px">${lkr(total)}</b></div>
  <div class="grid g2 mt" style="align-items:start"><div>${rows}</div>
  <div><h4 style="margin:4px 0 8px">${esc(sel.name)} — දවසින් දවස</h4><div style="max-height:420px;overflow:auto"><table class="tbl"><thead><tr><th>දවස</th><th>විස්තරය</th><th class="num">එකතු වුණා</th><th class="num">එකතුව</th></tr></thead><tbody>${days||'<tr><td colspan="4" class="muted">තාම දවස් නෑ</td></tr>'}</tbody></table></div>${end}</div></div></div>`; }
const _avSalG = AV.salary; AV.salary = function(){ let g=''; try{ g=growthCard(); }catch(e){ g=''; } return g+_avSalG(); };

/* ---------------- daily tasks: 4:30 PM "did you do it?" (staff), 4:45 PM summary (admin), dashboard card ---------------- */
const TK_ASK = '📋 අද වැඩ කළාද?', TK_SUM = '📊 අද report';
function taskLine(x){ const s=x.st==='done'?`<span style="color:#15803d">✅ කළා${x.at?' · '+esc(x.at):''}</span>`:x.st==='no'?'<span style="color:#b91c1c"><b>❌ කළේ නෑ</b></span>':'<span style="color:#b45309">⏳ තාම නෑ</span>';
 return `<div class="list-item" style="padding:8px 0"><div class="grow"><b>${esc(x.title)}</b><small>${esc(x.name)}</small></div><small style="white-space:nowrap">${s}</small></div>`; }
function taskSumHTML(list){ const by={}; list.forEach(x=>{ (by[x.name]=by[x.name]||[]).push(x); });
 const names=Object.keys(by).sort((a,b)=>{ const f=n=>by[n].some(x=>x.st==='no')?0:by[n].some(x=>x.st==='wait')?1:2; return f(a)-f(b); });
 return names.map(n=>{ const L=by[n], ok=L.filter(x=>x.st==='done').length, no=L.filter(x=>x.st==='no'), wait=L.filter(x=>x.st==='wait');
  return `<div class="list-item" style="align-items:flex-start;padding:8px 0">${avatar(n)}<div class="grow"><b>${esc(n)}</b>
   <small>✅ ${ok} / ${L.length} ඉවරයි${wait.length?' · ⏳ '+wait.length+' ක් තාම උත්තර නෑ':''}</small>
   ${no.map(x=>`<small style="color:#b91c1c"><b>❌ කළේ නෑ:</b> ${esc(x.title)}</small>`).join('')}
   ${wait.length?`<small style="color:#b45309">⏳ ${wait.map(x=>esc(x.title)).join(' · ')}</small>`:''}</div></div>`; }).join(''); }
function adminTasksFlat(d){ const out=[]; (d.rows||[]).forEach(k=>(k.people||[]).forEach(p=>out.push({title:k.title,name:p.name,st:p.done?'done':p.no?'no':'wait',at:p.at}))); return out; }
async function showTaskAsk(n){ let d; try{ d=await api('tasks',{},true); }catch(e){ return ackNotif(false); }
 const left=d.rows.filter(k=>!k.done&&!k.no); if(!left.length){ return ackNotif(false); }
 const at=new Date(n.at), askNo=at.getHours()*60+at.getMinutes()>=16*60+30;   // earlier ones are only reminders: no "No" button
 modal(`<div id="nqPop" class="nq"><div class="nq-ic">📋</div><h3>අද වැඩ කළාද?</h3><p>මේ වැඩ තාම ✅ කරලා නෑ.${askNo?' හැම එකකටම කළාද නැද්ද කියලා කියන්න.':''}</p></div>
 <div id="tkAsk">${left.map(k=>`<div class="list-item" id="tka_${esc(k.id)}" style="flex-wrap:wrap;gap:8px"><div class="grow" style="flex:1 1 100%"><b>${esc(k.title)}</b></div>
  <button class="btn btn-green btn-sm" onclick="answerTask('${esc(k.id)}',true)">✅ කළා</button>${askNo?`<button class="btn btn-red btn-sm" onclick="answerTask('${esc(k.id)}',false)">❌ නෑ</button>`:''}</div>`).join('')}</div>
 <div class="acts"><button class="btn btn-ghost btn-sm" onclick="ackNotif(false)">පස්සේ</button></div>`);
 const ov=document.querySelector('#modal .ov'); if(ov) ov.onclick=null; }
async function answerTask(id,yes){ const r=await run(yes?'task.done':'task.notDone',yes?{id,done:true}:{id}); if(!r) return;
 const el=document.getElementById('tka_'+id); if(el) el.remove(); toast(yes||r.done?'නියමයි! ✅':'හරි, admin ට කිව්වා','ok');
 const box=document.getElementById('tkAsk'); if(box && !box.children.length){ ackNotif(false); if(S.page==='tasks'||S.page==='dashboard') reload(); } }
function repSec(icon,title,list,fmt,color){ if(!list.length) return ''; return `<h4 style="margin:12px 0 4px;color:${color||'#1e293b'}">${icon} ${title} (${list.length})</h4>`+list.map(x=>`<div class="list-item" style="padding:6px 0">${avatar(x.name)}<div class="grow"><b>${esc(x.name)}</b>${fmt?`<small>${fmt(x)}</small>`:''}</div></div>`).join(''); }
function reportHTML(r){ const t=r.tasks||[], tok=t.filter(x=>x.st==='done').length;
 return `<div class="grid" style="grid-template-columns:repeat(3,1fr);gap:8px;margin:6px 0 4px">
  <div class="kpi" style="background:#f0fdf4;border-radius:12px;padding:10px;text-align:center"><b style="font-size:22px;color:#15803d">${r.came.length}</b><br><small>ආවා / ${r.total}</small></div>
  <div style="background:#fffbeb;border-radius:12px;padding:10px;text-align:center"><b style="font-size:22px;color:#b45309">${r.late.length}</b><br><small>පරක්කු</small></div>
  <div style="background:#fef2f2;border-radius:12px;padding:10px;text-align:center"><b style="font-size:22px;color:#b91c1c">${r.notCame.length+r.absent.length}</b><br><small>ආවේ නෑ</small></div></div>
 ${r.team?`<div class="note mt">🌴 අද team ${r.team.type==='FULL'?'නිවාඩු':'half day'}</div>`:''}${r.stay?`<div class="note mt">🕔 අද ${fmt12(r.stay.until)} දක්වා ඉන්න කිව්වා</div>`:''}
 ${repSec('⏰','පරක්කු වුණා',r.late,x=>'ආවේ '+fmt12(x.in)+' · විනාඩි '+x.min,'#b45309')}
 ${repSec('❌','ආවේ නෑ',r.notCame.concat(r.absent.map(x=>Object.assign({abs:1},x))),x=>x.abs?'Absent':'Check in නෑ · නිවාඩුවකුත් නෑ','#b91c1c')}
 ${repSec('🌴','නිවාඩු',r.leave,x=>x.type==='FULL'?'මුළු දවස':'Half day'+(x.part==='AM'?' (උදේ)':x.part==='PM'?' (හවස)':''),'#4338ca')}
 ${repSec('🏠','Work from home',r.wfh,null,'#0f766e')}
 ${repSec('🏃','කලින් ගියා',r.early,x=>fmt12(x.out)+' · විනාඩි '+x.min,'#b45309')}
 ${repSec('🟢','තාම වැඩ (check in වෙලා)',r.working,x=>'ආවේ '+fmt12(x.in))}
 ${t.length?`<h4 style="margin:12px 0 4px">📋 Daily tasks — ${tok} / ${t.length} ඉවරයි</h4>${taskBarsHTML(t)}`:''}
 ${(r.pendingLeave||r.pendingAdvance||r.pendingWfh)?`<div class="note warn mt">${ic('alert',18)}<span>බලන්න තියෙනවා: ${[r.pendingLeave?'නිවාඩු requests '+r.pendingLeave:'',r.pendingAdvance?'Advance requests '+r.pendingAdvance:'',r.pendingWfh?'WFH requests '+r.pendingWfh:''].filter(Boolean).join(' · ')}</span></div>`:''}`; }
async function showTaskSum(n){ let r; try{ r=await api('adm.dailyReport',{},true); }catch(e){ return ackNotif(false); }
 modal(`<div id="nqPop" class="nq"><div class="nq-ic">📊</div><h3>අද report — ${niceDate(r.date)}</h3></div><div style="max-height:60vh;overflow:auto">${reportHTML(r)}</div>
 <div class="acts"><button class="btn btn-primary" onclick="ackNotif(false)">${ic('check',18)} OK</button></div>`);
 const ov=document.querySelector('#modal .ov'); if(ov) ov.onclick=null; }
const _pumpTK = pumpNotif;
pumpNotif = function(){ const n=NQ[0];
 if(!nqShowing && n && n.page==='tasks' && !document.hidden && S.user && (String(n.title).indexOf(TK_ASK)===0 || String(n.title).indexOf(TK_SUM)===0)){
  const m=document.getElementById('modal'); if(m.innerHTML && !document.getElementById('nqPop')){ setTimeout(pumpNotif,2500); return; }
  NQ.shift(); nqShowing=n; chime(true);
  if(String(n.title).indexOf(TK_ASK)===0 && S.user.role!=='ADMIN') showTaskAsk(n); else if(S.user.role==='ADMIN') showTaskSum(n); else ackNotif(false);
  return; }
 return _pumpTK(); };
function sharedTasksHTML(list){ return list.filter(x=>x.empId==='ALL').map(x=>`<div class="list-item" style="padding:8px 0"><div class="grow"><b>${x.st==='done'?'✅':x.st==='no'?'❌':'⏳'} ${esc(x.title)}</b><small>හැමෝටම${x.by?' · '+esc(x.by)+' කළා '+esc(x.at):''}</small></div></div>`).join(''); }
function taskBarsHTML(all){ const by={}, list=all.filter(x=>x.empId!=='ALL'); list.forEach(x=>{ (by[x.name]=by[x.name]||[]).push(x); });
 return sharedTasksHTML(all)+Object.keys(by).map(n=>{ const L=by[n], ok=L.filter(x=>x.st==='done').length, all=ok===L.length;
  return `<div class="list-item" style="align-items:flex-start;padding:9px 0">${avatar(n)}<div class="grow"><div style="display:flex;justify-content:space-between"><b>${esc(n)}</b><small>${ok}/${L.length}</small></div>
   <div style="height:9px;background:#eef2f7;border-radius:9px;margin:6px 0;overflow:hidden"><div style="height:100%;width:${Math.round(100*ok/L.length)}%;background:${all?'#16a34a':'#f59e0b'}"></div></div>
   ${L.filter(x=>x.st!=='done').map(x=>`<span style="display:inline-block;font-size:11.5px;padding:2px 8px;border-radius:20px;margin:2px;background:${x.st==='no'?'#fee2e2':'#fef3c7'};color:${x.st==='no'?'#b91c1c':'#b45309'}">${x.st==='no'?'❌':'⏳'} ${esc(x.title)}</span>`).join('')}</div></div>`; }).join(''); }
function toggleTaskMore(){ S.tkMore=!S.tkMore; render(); }
const _avDashTK = AV.dashboard;
AV.dashboard = function(){ const d=S.d, h=_avDashTK(), list=(d&&d.tasksToday)||[]; if(!list.length) return h;
 const by={}; list.filter(x=>x.empId!=='ALL').forEach(x=>{ (by[x.name]=by[x.name]||[]).push(x); }); const ok=list.filter(x=>x.st==='done').length;
 const chips=Object.keys(by).map(n=>{ const all=by[n].every(x=>x.st==='done'); return `<span style="display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:20px;margin:3px;font-size:13px;font-weight:600;background:${all?'#dcfce7':'#fee2e2'};color:${all?'#15803d':'#b91c1c'}">${all?'✅':'❌'} ${esc(n)}</span>`; }).join('');
 return injectTop(h, `<div class="card mt"><div class="card-h"><h3>📋 අද Daily tasks — ${ok} / ${list.length} ඉවරයි</h3><button class="btn btn-ghost btn-sm" onclick="toggleTaskMore()">${S.tkMore?'අඩුවෙන් ↑':'More ↓'}</button></div>
  ${S.tkMore?taskBarsHTML(list):`${sharedTasksHTML(list)}<div>${chips}</div><small class="muted">✅ ඔක්කොම කළා · ❌ තාම ඉවර නෑ</small>`}</div>`); };
const _tasksViewNo = tasksView;
tasksView = function(){ let h=_tasksViewNo(); const d=S.d; if(S.user.role==='ADMIN'||!d||!d.rows) return h;
 d.rows.filter(k=>k.no&&!k.done).forEach(k=>{ const t='<b>'+esc(k.title)+'</b><small>'; h=h.replace(t,t+'<span style="color:#b91c1c">❌ කළේ නෑ කිව්වා</span> · '); }); return h; };

/* ---------------- leave groups: only one person of a group can be on leave the same day ---------------- */
const _submitLeaveG = submitLeave;
submitLeave = async function(){ const date=v('lvDate'), type=(document.querySelector('input[name=lvType]:checked')||{}).value||'FULL';
 if(!date) return _submitLeaveG();
 if(type==='HALF'&&!lvPart()) return _submitLeaveG();
 let c=null; try{ c=await api('emp.leaveClash',{date:date,type:type,part:type==='HALF'?lvPart():''},true); }catch(e){}
 if(!c||!c.group||!c.group.length) return _submitLeaveG();
 modal(`<div class="nq"><div class="nq-ic">🚫</div><h3>මේ දවසට නිවාඩු ගන්න බෑ</h3><p>මේ දවසට <b>${c.group.map(esc).join(', ')}</b> නිවාඩු ඉල්ලලා තියෙන නිසා ඔයාට ඒ දවසට නිවාඩු ගන්න බෑ. වෙන දවසක් තෝරන්න.</p></div>
 <div class="acts"><button class="btn btn-primary" onclick="closeModal()">OK</button></div>`); };

/* ---------------- one pop-up at a time: the next one comes only after this one is closed ---------------- */
let __tapAt=0; const __held=[];
document.addEventListener('click',e=>{ if(e.target.closest && e.target.closest('button,a,input,label')) __tapAt=Date.now(); },true);
const _modal1=modal;
modal=function(html){ const el=document.getElementById('modal');
 // something that appears by itself while a pop-up is open waits; a tap (next step of the same dialog) goes straight through
 if(el.innerHTML && Date.now()-__tapAt>4000){ if(!__held.includes(html)) __held.push(html); return; }
 _modal1(html); };
const _close1=closeModal;
closeModal=function(){ _close1(); setTimeout(()=>{ if(!__held.length || document.getElementById('modal').innerHTML) return; const h=__held.shift(); _modal1(h);
  const ov=document.querySelector('#modal .ov'); if(ov && /class="(nq|notice-pop)|id="nqPop/.test(h)) ov.onclick=null; },400); };
const _pumpOne=pumpNotif;
pumpNotif=function(){ if(document.getElementById('modal').innerHTML) return; return _pumpOne(); };
/* admin: check-out times waiting for an answer stay at the top of the dashboard */
const _avDashO=AV.dashboard;
AV.dashboard=function(){ return outReqCards(S.d&&S.d.outReqs)+_avDashO(); };

/* ================= ORDER LIST (the sender + admin only) ================= */
const canOrders = () => !!(S.user && (S.user.role==='ADMIN' || S.user.orders));
const _pagesO = pages;
pages = function(){ const P=_pagesO(); if(!canOrders()) return P;
 const out={}; Object.keys(P).forEach(k=>{ out[k]=P[k]; if(k==='dashboard') out.orders={t:'Order list',i:'list',load:()=>api('orders'),v:()=>ordersView()}; }); return out; };
const _startSyncO = startSync;
startSync = function(){ _startSyncO(); setTimeout(async()=>{ try{ const u=await api('me',{},true); if(S.user && !!u.orders!==!!S.user.orders){ S.user.orders=!!u.orders; saveSession(S.token,S.user); render(); } }catch(e){} },2000); };
const _showFreshO = showFresh;
showFresh = function(n){ _showFreshO(n); if(n && n.page==='orders' && (S.page==='orders'||S.page==='dashboard') && !document.hidden) setTimeout(reload,400); };
// a small picture chosen from the name (📦 when the name is not recognised)
const ORD_ICONS=[['trimmer|clipper|scissor|කතුර','✂️'],['lamp|light|led|bulb|torch|ලාම්පු|බල්බ','💡'],['bottle|flask|බෝතල','🍼'],['ear|head|buds|pod|speaker','🎧'],['watch|clock|ඔරලෝසු','⌚'],['cream|lotion|serum|oil|shampoo|soap|ක්‍රීම්|තෙල්|සබන්','🧴'],['phone|mobile|ෆෝන්','📱'],['charger|cable|plug|adapter|power','🔌'],['battery|බැටරි','🔋'],['camera|cctv','📷'],['fan|cooler|පංකා','🌀'],['knife|cutter|slicer|පිහිය','🔪'],['pan|pot|cooker|kettle|හැළිය','🍳'],['cup|mug|glass|කෝප්ප','☕'],['brush|comb|පනාව','🪥'],['shoe|slipper|sandal|සෙරෙප්පු','👟'],['shirt|dress|cloth|cap|ඇඳුම','👕'],['bag|purse|wallet|බෑග්','👜'],['toy|doll|සෙල්ලම්','🧸'],['book|pen|පොත','📚'],['glue|tape|sticker|polythene|packing|box|පෙට්ටි','📦'],['tool|drill|screw|wrench','🔧'],['car|bike|helmet|වාහන','🚗'],['mask|glasses|කණ්ණාඩි','👓'],['bed|sheet|pillow|කොට්ට','🛏️'],['mop|broom|cleaner|sweep','🧹']];
function ordIcon(name){ const n=String(name).toLowerCase(); for(const [re,e] of ORD_ICONS){ if(new RegExp('(^|[^a-z])('+re+')').test(n) || re.split('|').some(k=>k.length>3&&n.includes(k))) return e; } return '📦'; }
const ORD_KEY='rgh_order_draft';
let ordDraft={}; try{ ordDraft=JSON.parse(localStorage.getItem(ORD_KEY)||'{}')||{}; }catch(e){}
const ordSave=()=>{ try{ localStorage.setItem(ORD_KEY,JSON.stringify(ordDraft)); }catch(e){} };
let ordQ='', ordNames=[];
const lvlChip=l=>l==='OUT'?'<span class="ochip out on">ඉවරයි</span>':'<span class="ochip low on">අඩුයි</span>';
const ordDate=d=>d?d.slice(5).replace('-','/'):'';
const ordLine=(o,right,sub,left)=>`<div class="oli">${left||''}<span class="oic">${esc(o.icon)}</span><div class="grow"><b>${esc(o.name)}</b>${sub?`<small>${sub}</small>`:''}</div>${right||''}</div>`;
/* sender */
function ordPickHTML(){
 const q=ordQ.trim(), ql=q.toLowerCase(), d=S.d;
 const open={}; (d.pending||[]).concat(d.ordered||[]).forEach(o=>open[o.name.toLowerCase()]=1);
 const map={}; ordNames.forEach(x=>map[x.name.toLowerCase()]=x);
 Object.values(ordDraft).forEach(x=>map[x.name.toLowerCase()]=map[x.name.toLowerCase()]||x);
 let list=Object.values(map).filter(x=>!open[x.name.toLowerCase()] && x.name.toLowerCase().includes(ql));
 list.sort((a,b)=>(ordDraft[b.name.toLowerCase()]?1:0)-(ordDraft[a.name.toLowerCase()]?1:0));
 if(q && !map[ql]) list.unshift({name:q,icon:ordIcon(q),isNew:1});
 const already=q&&open[ql]?`<div class="note warn">${esc(q)} දැනටමත් list එකේ තියෙනවා.</div>`:'';
 return already+list.slice(0,40).map(x=>{ const k=x.name.toLowerCase(), sel=(ordDraft[k]||{}).level;
  return `<div class="oli" data-n="${esc(x.name)}" data-i="${esc(x.icon)}"><span class="oic">${esc(x.icon)}</span><div class="grow"><b>${esc(x.name)}</b>${x.isNew?'<small>අලුත් බඩුවක්</small>':''}</div>
  <button class="ochip low ${sel==='LOW'?'on':''}" onclick="ordTap(this,'LOW')">අඩු</button><button class="ochip out ${sel==='OUT'?'on':''}" onclick="ordTap(this,'OUT')">ඉවර</button></div>`; }).join('')
  || (already?'':'<div class="empty">බඩුවේ නම උඩ ගහන්න.</div>');
}
function ordPaint(){ const el=document.getElementById('ordPick'); if(el) el.innerHTML=ordPickHTML(); const b=document.getElementById('ordSend'); if(b){ const n=Object.keys(ordDraft).length; b.textContent='Boss ට යවන්න ('+n+')'; b.disabled=!n; } }
function ordTap(btn,level){ const row=btn.closest('.oli'), name=row.dataset.n, k=name.toLowerCase();
 if(ordDraft[k] && ordDraft[k].level===level) delete ordDraft[k]; else ordDraft[k]={name,icon:row.dataset.i,level};
 ordSave(); ordQ=''; const i=document.getElementById('ordQ'); if(i) i.value=''; ordPaint(); }
async function ordSendList(){ const items=Object.values(ordDraft); if(!items.length) return;
 const r=await run('order.send',{items}); if(!r) return; ordDraft={}; ordSave(); toast('Boss ට යැව්වා ✅','ok'); reload(); }
/* admin */
const ordSel=new Set();
function ordTick(id,on){ on?ordSel.add(id):ordSel.delete(id); document.querySelectorAll('.ordN').forEach(x=>x.textContent=ordSel.size?' ('+ordSel.size+')':''); }
function ordPendingHTML(list){
 return list.map(o=>ordLine(o,lvlChip(o.level),(o.status==='LATER'?'⏳ පස්සේ · ':'')+ordDate(o.sent),`<input type="checkbox" class="ochk" ${ordSel.has(o.id)?'checked':''} onchange="ordTick('${esc(o.id)}',this.checked)">`)).join('')
  +`<div class="row" style="margin-top:10px;gap:8px"><button class="btn btn-green" style="flex:2" onclick="ordMark('ORDERED')">✅ Order කළා<span class="ordN">${ordSel.size?' ('+ordSel.size+')':''}</span></button><button class="btn btn-ghost" style="flex:1" onclick="ordMark('LATER')">⏳ පස්සේ</button></div>`;
}
async function ordMark(status,one){ const ids=one?[one]:[...ordSel]; if(!ids.length) return toast('බඩු ටික මුලින් tick කරන්න.','err');
 const r=await run('adm.orderMark',{ids,status},status==='ORDERED'?'Order කළා කියලා දැම්මා ✅':status==='LATER'?'පස්සේට තිබ්බා':'ආවා කියලා දැම්මා ✅'); if(r){ ordSel.clear(); reload(); } }
function ordLateHTML(list,admin){ const late=list.filter(o=>o.late); if(!late.length) return '';
 return `<div class="olate"><b>⚠️ පරක්කුයි: තාම ලැබිලා නෑ (${late.length})</b>${late.map(o=>ordLine(o,admin?`<button class="btn btn-green btn-sm" onclick="ordMark('ARRIVED','${esc(o.id)}')">📥 ආවා</button>`:'',ordDate(o.ordered)+' order කළා')).join('')}</div>`; }
function ordersView(){
 const d=S.d, admin=d.isAdmin, onTime=(d.ordered||[]).filter(o=>!o.late); ordNames=d.names||[];
 const arrived=(d.arrived||[]).length?`<details class="card mt"><summary><b>ලැබුණු බඩු</b></summary>${d.arrived.map(o=>ordLine(o,'<span class="ochip done">ආවා ✅</span>')).join('')}</details>`:'';
 if(admin) return ordLateHTML(d.ordered,true)
  +`<div class="card"><div class="card-h"><h3>📋 ${esc(d.who)} ගෙන් ආපු list එක</h3></div>${d.pending.length?ordPendingHTML(d.pending):'<div class="empty">Order කරන්න බඩු නෑ.</div>'}</div>`
  +`<div class="card mt"><div class="card-h"><h3>🚚 Order කළ බඩු (${onTime.length})</h3></div>${onTime.map(o=>ordLine(o,`<button class="btn btn-green btn-sm" onclick="ordMark('ARRIVED','${esc(o.id)}')">📥 ආවා</button>`,ordDate(o.ordered)+' order කළා')).join('')||'<div class="empty">නෑ.</div>'}</div>`+arrived;
 const sent=d.pending.concat(onTime);
 return ordLateHTML(d.ordered,false)
  +`<div class="card"><input id="ordQ" class="input" placeholder="🔍 බඩුවේ නම ගහන්න" maxlength="60" autocomplete="off" value="${esc(ordQ)}" oninput="ordQ=this.value;ordPaint()"><div id="ordPick" style="margin-top:8px">${ordPickHTML()}</div>
   <button id="ordSend" class="btn btn-primary" style="width:100%;margin-top:12px" ${Object.keys(ordDraft).length?'':'disabled'} onclick="ordSendList()">Boss ට යවන්න (${Object.keys(ordDraft).length})</button></div>`
  +(sent.length?`<div class="card mt"><div class="card-h"><h3>යවපු බඩු</h3></div>${sent.map(o=>ordLine(o,o.status==='ORDERED'?'<span class="ochip done">Order කළා ✅</span>':o.status==='LATER'?'<span class="ochip">⏳ පස්සේ</span>':'<span class="ochip">තාම නෑ</span>',o.status==='ORDERED'?ordDate(o.ordered)+' order කළා':ordDate(o.sent)+' යැව්වා')).join('')}</div>`:'')
  +arrived;
}
/* admin dashboard: at the very top, only while something is waiting */
let ordOpen=false;
const _avDashOR=AV.dashboard;
AV.dashboard=function(){ const h=_avDashOR(), o=S.d&&S.d.orders; if(!o) return h;
 const late=ordLateHTML(o.ordered||[],true), n=(o.pending||[]).length;
 const card=n?`<details class="card ordcard" ${ordOpen?'open':''} ontoggle="ordOpen=this.open"><summary><b>📋 ${esc(o.who)} ගෙන් order list එක (${n})</b></summary>${ordPendingHTML(o.pending)}</details>`:'';
 return card+late+h; };
function ordPop(){
 if(!(S.page==='dashboard' && S.user && S.user.role==='ADMIN' && S.d && S.d.orders) || document.getElementById('modal').innerHTML) return;
 let seen=[]; try{ seen=JSON.parse(localStorage.getItem('rgh_order_seen')||'[]'); }catch(e){}
 const fresh=(S.d.orders.pending||[]).filter(o=>o.status==='NEW' && !seen.includes(o.id)); if(!fresh.length) return;
 try{ localStorage.setItem('rgh_order_seen',JSON.stringify(seen.concat(fresh.map(o=>o.id)).slice(-300))); }catch(e){}
 beep(); modal(`<h3>📋 ${esc(S.d.orders.who)} ගෙන් order list එකක්</h3>${fresh.map(o=>ordLine(o,lvlChip(o.level))).join('')}
 <div class="acts"><button class="btn btn-ghost" onclick="closeModal()">පස්සේ</button><button class="btn btn-primary" onclick="ordOpen=true;closeModal();render();window.scrollTo(0,0)">List එක බලන්න</button></div>`); }
/* Monday / Friday question to the sender: no buttons, a tap on the pop-up opens the order list */
const _handleOA = handlePageCode;
handlePageCode = function(code){ if(String(code||'').replace(/^#/,'')==='orderask'){ if(canOrders()) return go('orders'); return go('dashboard'); } return _handleOA(code); };
const _pumpOA = pumpNotif;
pumpNotif = function(){ _pumpOA(); if(!nqShowing || nqShowing.page!=='orderask') return;
 const d=document.querySelector('#modal .dlg'); if(!d || !d.querySelector('#nqPop')) return;
 const a=d.querySelector('.acts'); if(a) a.remove(); d.style.cursor='pointer'; d.onclick=()=>ackNotif(true); };

/* ================= SALARY CHECK (the checker + admin) ================= */
const canCheck = () => !!(S.user && S.user.role!=='ADMIN' && S.user.check);
let chkYM='', chkEmp='', chkAtt=false, chkFixing=false, chkEdits={};
function chkReset(){ chkEmp=''; chkAtt=false; chkFixing=false; chkEdits={}; }
const _pagesSC = pages;
pages = function(){ const P=_pagesSC(); if(!canCheck()) return P;
 const out={}; Object.keys(P).forEach(k=>{ out[k]=P[k]; if(k==='dashboard') out.padi={t:'පඩි Check',i:'wallet',load:()=>api('check.list',{ym:chkYM,empId:chkEmp}),v:()=>padiView()}; }); return out; };
const _startSyncSC = startSync;
startSync = function(){ _startSyncSC(); setTimeout(async()=>{ try{ const u=await api('me',{},true); if(S.user && !!u.check!==!!S.user.check){ S.user.check=!!u.check; saveSession(S.token,S.user); render(); } }catch(e){} },2500); };
const _handleSC = handlePageCode;
handlePageCode = function(code){ const c=String(code||'').replace(/^#/,'');
 if(c==='padicheck'){ chkReset(); chkYM=''; return go(canCheck()?'padi':'dashboard'); } if(c==='salarycheck') return go('dashboard'); return _handleSC(code); };
const chkChip = s => ({OK:'<span class="chip c-green">හරි ✓</span>',FIX:'<span class="chip c-amber">Admin ළඟ</span>',DONE:'<span class="chip c-green">Finalized</span>'}[s]||'<span class="chip c-slate">බලන්න</span>');
const chkDate = d => d.slice(5).replace('-','/');
const chkChangeText = c => chkDate(c.date)+': '+(c.old||'')+'  ➜  '+(c.absent?'Absent':c.checkIn+' → '+(c.checkOut||'—'));
function chkOpen(id){ chkReset(); chkEmp=id; go('padi'); window.scrollTo(0,0); }
function chkSlip(p){
 const line=(t,v,cls)=>`<div class="kv"><span>${t}</span><b class="${cls||''}">${v}</b></div>`;
 const plus=(t,v)=>v?line(t,'+ '+lkr(v),'pos'):'', minus=(t,v)=>v?line(t,'− '+lkr(v),'neg'):'';
 return `<div class="chk-slip"><div class="chk-head"><b>R.G.H Online Shop</b><small>Payslip · ${ymLabel(p.ym)} · ${esc(p.name)}</small></div>
 ${line('Basic පඩිය',lkr(p.basic))}${minus('Absent ('+p.absentDays.length+')',p.absentDed)}${minus('පරක්කු / කලින් ගිහින් ('+p.halfDays.length+')',p.halfDed)}${minus('වැඩිපුර නිවාඩු',(p.extraFullDed||0)+(p.extraHalfDed||0))}${plus('OT',p.otPay)}${plus('නිවාඩු bonus',p.bonus)}${plus('Perfect bonus',p.perfectBonus)}${plus('Delivery bonus',p.deliveryBonus)}${minus('Loan / advance',p.loanTotal)}${minus('ගිය මාසෙන් ඉතිරි',p.carryIn)}
 <div class="chk-net"><span>අතට</span><b>${lkr(p.payable)}</b></div></div>`; }
function chkDayLine(x){
 const e=chkEdits[x.date], dot=x.st==='ABSENT'||x.st==='INCOMPLETE'?'r':x.late||x.early?'y':x.in?'g':'n';
 const text=e?(e.absent?'Absent':e.checkIn+' – '+(e.checkOut||'—')):x.st==='ABSENT'?'Absent':x.in?x.in+' – '+(x.out||'—'):x.leave?(x.leave==='FULL'?'නිවාඩු':'Half day'):'—';
 return `<div class="kv chk-day ${e?'ed':''}" ${chkFixing?`onclick="chkEdit('${x.date}')"`:''}><span><i class="chk-dot ${dot}"></i>${chkDate(x.date)}${x.leave&&x.in?' · නිවාඩු':''}</span><b>${text}${chkFixing?' ✏️':''}</b></div>`; }
function padiView(){
 const d=S.d; chkYM=d.ym;
 if(!d.empId){ const ok=d.list.filter(x=>x.status==='OK'||x.status==='DONE').length;
  return `${d.months.length>1?`<div class="row" style="gap:8px;margin-bottom:10px">${d.months.map(m=>`<button class="btn btn-sm ${m===d.ym?'btn-primary':'btn-ghost'}" onclick="chkYM='${m}';go('padi')">${ymLabel(m)}</button>`).join('')}</div>`:''}
  <div class="note">${ymLabel(d.ym)} · ${d.list.length} න් ${ok} ක් හරි ✓</div>
  ${d.list.map(x=>`<div class="card chk-row" onclick="chkOpen('${esc(x.empId)}')">${avatar(x.name)}<div class="grow"><b>${esc(x.name)}</b><small>${lkr(x.payable)}</small></div>${chkChip(x.status)}<span>›</span></div>`).join('')}`; }
 const p=d.payroll, c=d.check, done=p.status==='FINALIZED', n=Object.keys(chkEdits).length;
 return `<button class="btn btn-ghost btn-sm" onclick="chkReset();go('padi')">← List එකට</button>
 ${chkSlip(p)}
 <div class="card chk-row" onclick="chkAtt=!chkAtt;render()"><span class="grow"><b>📅 Attendance දවස් ${d.days.length}</b></span><span>${chkAtt?'▾':'▸'}</span></div>
 ${chkAtt?`<div class="card">${chkFixing?'<div class="note warn">වැරදි දවස ඔබලා හදන්න.</div>':''}${d.days.map(chkDayLine).join('')}</div>`:''}
 ${done?'<div class="note">මේ පඩිය finalize කරලා ඉවරයි.</div>'
  :c.status==='FIX'?`<div class="note warn">Admin confirm කරනකන් ඉන්න.<br>${esc(c.note)}${c.changes.map(x=>'<br>'+esc(chkChangeText(x))).join('')}</div>`
  :chkFixing?`<div class="card"><b>❌ මොකක්ද වැරදි?</b><textarea id="chkNote" class="input" rows="3" maxlength="200" placeholder="හේතුව ලියන්න" style="width:100%;margin:8px 0"></textarea><div class="row" style="gap:8px"><button class="btn btn-ghost" style="flex:1" onclick="chkFixing=false;chkEdits={};render()">අයින් වෙන්න</button><button class="btn btn-primary" style="flex:2" onclick="chkSend()">Admin ට යවන්න${n?' ('+n+')':''}</button></div></div>`
  :`${c.status==='OK'?'<div class="note">✅ ඔයා OK කරලා තියෙන්නේ.</div>':''}<div class="row" style="gap:10px"><button class="btn btn-green" style="flex:1" onclick="chkOk()">✅ හරි</button><button class="btn btn-ghost neg" style="flex:1" onclick="chkFixing=true;chkAtt=true;render()">❌ වැරදියි</button></div>`}`; }
async function chkOk(){ const d=S.d; const r=await run('check.ok',{empId:d.empId,ym:d.ym,net:d.payroll.payable},'හරි කියලා දැම්මා ✅'); if(r){ chkReset(); go('padi'); } }
function chkEdit(date){ const x=S.d.days.find(v=>v.date===date), e=chkEdits[date]||{checkIn:x.in,checkOut:x.out,absent:x.st==='ABSENT'}; const note=document.getElementById('chkNote'), keep=note?note.value:'';
 window.__chkKeep=keep;
 modal(`<h3>${chkDate(date)} හදන්න</h3><label class="lbl">Check-in</label><input id="chkIn" type="time" class="input" value="${esc(e.checkIn||'')}"><label class="lbl">Check-out</label><input id="chkOut" type="time" class="input" value="${esc(e.checkOut||'')}">
 <label style="display:flex;gap:8px;margin:10px 0"><input id="chkAbs" type="checkbox" ${e.absent?'checked':''}> Absent (ආවේ නෑ)</label>
 <div class="acts"><button class="btn btn-ghost" onclick="closeModal()">අයින් වෙන්න</button><button class="btn btn-primary" onclick="chkApply('${date}')">හරි</button></div>`); }
function chkApply(date){ const absent=document.getElementById('chkAbs').checked, checkIn=document.getElementById('chkIn').value, checkOut=document.getElementById('chkOut').value;
 if(!absent && !checkIn) return toast('Check-in වෙලාව දාන්න.','err');
 chkEdits[date]=absent?{date,absent:true}:{date,checkIn,checkOut}; closeModal(); render(); const t=document.getElementById('chkNote'); if(t) t.value=window.__chkKeep||''; }
async function chkSend(){ const note=(document.getElementById('chkNote').value||'').trim(); if(note.length<3) return toast('හේතුව ලියන්න.','err');
 const r=await run('check.fix',{empId:S.d.empId,ym:S.d.ym,note,changes:Object.values(chkEdits)},'Admin ට යැව්වා ✅'); if(r){ chkReset(); go('padi'); } }
/* admin: what the checker said, on the salary page and at the top of the dashboard */
function checkNote(c){
 if(c.status==='OK') return `<div class="chk-ok">✅ <b>${esc(c.who)} check කළා</b><small>${esc(c.at)}</small></div>`;
 if(c.status==='FIX') return `<div class="chk-bad">❌ <b>${esc(c.who)}: වැරදියි</b><small>${esc(c.note)}</small><small>Dashboard එකෙන් confirm කරන්න.</small></div>`;
 return `<div class="note warn">${esc(c.who)} තාම check කරලා නෑ.</div>`; }
async function chkDecide(empId,ym,ok){ const r=await run('adm.checkDecide',{empId,ym,ok},ok?'Confirm කළා ✅':'ආපහු යැව්වා'); if(r) reload(); }
const _avDashSC=AV.dashboard;
AV.dashboard=function(){ const list=(S.d&&S.d.checks)||[];
 return list.map(c=>`<div class="card chk-bad" style="margin-bottom:12px"><b>🧾 ${esc(c.name)} ගේ පඩිය · ${ymLabel(c.ym)}</b><small>${esc(c.who)}: ${esc(c.note)}</small>${c.changes.map(x=>`<div class="kv"><span>${esc(chkChangeText(x))}</span></div>`).join('')}
 <div class="row" style="gap:8px;margin-top:10px">${c.changes.length?`<button class="btn btn-green" style="flex:2" onclick="chkDecide('${esc(c.empId)}','${c.ym}',true)">✅ Confirm</button><button class="btn btn-ghost" style="flex:1" onclick="chkDecide('${esc(c.empId)}','${c.ym}',false)">❌ බෑ</button>`:`<button class="btn btn-primary" style="flex:1" onclick="chkDecide('${esc(c.empId)}','${c.ym}',false)">බැලුවා</button>`}</div></div>`).join('')+_avDashSC(); };
