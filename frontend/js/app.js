// ============================================================
//  Viagem Planner — App Principal
// ============================================================

let currentUser=null, currentPage='home', darkMode=localStorage.getItem('vp_dark')==='true';
let currentTrip=null, tripTab='overview';

const STOP_ICONS={transport:'🚗',hotel:'🏨',attraction:'🏛️',food:'🍽️',activity:'🎯',other:'📌'};
const STOP_COLORS={transport:'#2a4a9e',hotel:'#8b6914',attraction:'#880e4f',food:'#1b5e20',activity:'#4a148c',other:'#555'};
const EXP_COLORS={transport:'#2a4a9e',accommodation:'#8b6914',food:'#1b5e20',activities:'#4a148c',shopping:'#c8400a',other:'#888'};

document.addEventListener('DOMContentLoaded',()=>{
  applyTheme(); setLang(currentLang);
  const tok=localStorage.getItem('vp_token');
  const usr=localStorage.getItem('vp_user');
  if(tok&&usr){ currentUser=JSON.parse(usr); launchApp(); }
  startClock();
});

function applyTheme(){
  document.body.classList.toggle('dark',darkMode);
  const i=document.getElementById('theme-icon');
  if(i) i.className=darkMode?'ti ti-sun':'ti ti-moon';
}
function toggleDark(){ darkMode=!darkMode; localStorage.setItem('vp_dark',darkMode); applyTheme(); }

function startClock(){
  const el=document.getElementById('live-clock');
  if(!el) return;
  const update=()=>{ el.textContent=new Date().toLocaleTimeString(currentLang==='pt'?'pt-AO':'en-GB'); };
  update(); setInterval(update,1000);
}

function showAlert(id,msg,type='success'){
  const el=document.getElementById(id); if(!el) return;
  el.className=`alert alert-${type} show`; el.textContent=msg;
  setTimeout(()=>el.classList.remove('show'),3500);
}

// ── AUTH ──────────────────────────────────────────────────────
function switchTab(tab){
  ['login','register','recover'].forEach(x=>{
    document.getElementById('form-'+x).classList.toggle('hidden',x!==tab);
    const el=document.getElementById('tab-'+x); if(el) el.classList.toggle('active',x===tab);
  });
}
async function doLogin(){
  const email=document.getElementById('login-email').value.trim();
  const pass=document.getElementById('login-pass').value;
  if(!email||!pass){showAlert('login-alert',t('err_fields'),'error');return;}
  try{
    const r=await Auth.login(email,pass);
    localStorage.setItem('vp_token',r.token); localStorage.setItem('vp_user',JSON.stringify(r.user));
    currentUser=r.user; launchApp();
  }catch(e){showAlert('login-alert',e.message||t('err_login'),'error');}
}
async function doRegister(){
  const name=document.getElementById('reg-name').value.trim();
  const email=document.getElementById('reg-email').value.trim();
  const pass=document.getElementById('reg-pass').value;
  const role=document.getElementById('reg-role').value;
  if(!name||!email||!pass){showAlert('reg-alert',t('err_fields'),'error');return;}
  try{
    const r=await Auth.register(name,email,pass,role);
    localStorage.setItem('vp_token',r.token); localStorage.setItem('vp_user',JSON.stringify(r.user));
    currentUser=r.user; launchApp();
  }catch(e){showAlert('reg-alert',e.message,'error');}
}
async function doRecover(){
  const email=document.getElementById('rec-email').value.trim();
  if(!email){showAlert('rec-alert',t('err_fields'),'error');return;}
  try{ await Auth.recover(email); showAlert('rec-alert',t('msg_recover'),'success'); }
  catch(e){showAlert('rec-alert',e.message,'error');}
}
async function doLogout(){
  try{await Auth.logout();}catch(_){}
  localStorage.removeItem('vp_token'); localStorage.removeItem('vp_user');
  currentUser=null; currentTrip=null;
  document.getElementById('app').classList.add('hidden');
  document.getElementById('auth-screen').classList.remove('hidden');
  switchTab('login');
}

function launchApp(){
  document.getElementById('auth-screen').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  const u=currentUser;
  document.getElementById('top-name').textContent=u.name;
  document.getElementById('top-avatar').textContent=u.name.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase();
  document.querySelectorAll('.admin-only').forEach(el=>el.classList.toggle('hidden',u.role!=='admin'));
  showPage('home'); setLang(currentLang);
}

// ── NAVEGAÇÃO ─────────────────────────────────────────────────
function showPage(page){
  currentPage=page;
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  const pg=document.getElementById('page-'+page);
  if(pg) pg.classList.add('active');
  const nav=document.getElementById('nav-'+page);
  if(nav) nav.classList.add('active');
  const loaders={home:loadHome,trips:loadTrips,users:loadUsers};
  if(loaders[page]) loaders[page]();
}

// ── HOME ──────────────────────────────────────────────────────
async function loadHome(){
  document.getElementById('welcome-name').textContent=currentUser.name;
  try{
    const s=await Trips.stats();
    document.getElementById('st-trips').textContent=s.total_trips;
    document.getElementById('st-countries').textContent=s.countries;
    document.getElementById('st-spent').textContent=formatMoney(s.total_spent);
    document.getElementById('st-upcoming').textContent=s.upcoming;
    const trips=await Trips.list();
    const recent=trips.slice(0,3);
    const rw=document.getElementById('recent-trips');
    rw.innerHTML=recent.length===0
      ?`<p class="muted" style="font-size:14px">${t('no_trips')}</p>`
      :recent.map(tripCardHTML).join('');
  }catch(e){console.error(e);}
}

// ── TRIPS ─────────────────────────────────────────────────────
async function loadTrips(){
  const grid=document.getElementById('trips-grid');
  grid.innerHTML=`<div class="empty"><i class="ti ti-loader"></i></div>`;
  try{
    const trips=await Trips.list();
    if(trips.length===0){
      grid.innerHTML=`<div class="empty" style="grid-column:1/-1">
        <i class="ti ti-map-off"></i>
        <h3>${t('no_trips')}</h3>
        <p style="font-size:14px;margin-top:.25rem">${t('no_trips_sub')}</p>
      </div>`;
    } else {
      grid.innerHTML=trips.map(tripCardHTML).join('');
    }
  }catch(e){grid.innerHTML=`<p style="color:var(--rust)">${e.message}</p>`;}
}

function tripCardHTML(trip){
  const days=Math.ceil((new Date(trip.end_date)-new Date(trip.start_date))/(1000*60*60*24));
  const statusMap={planning:'badge-planning',confirmed:'badge-confirmed',ongoing:'badge-ongoing',completed:'badge-completed',cancelled:'badge-cancelled'};
  return `<div class="trip-card" onclick="openTrip(${trip.id})">
    <div class="trip-card-header">${trip.cover_emoji||'✈️'}</div>
    <div class="trip-card-body">
      <div class="trip-card-title">${trip.title}</div>
      <div class="trip-card-dest"><i class="ti ti-map-pin" style="font-size:12px"></i> ${trip.destination}, ${trip.country}</div>
      <div style="display:flex;align-items:center;justify-content:space-between">
        <div class="trip-card-dates"><i class="ti ti-calendar" style="font-size:12px"></i> ${fmtDate(trip.start_date)} → ${fmtDate(trip.end_date)}</div>
        <span class="badge ${statusMap[trip.status]||'badge-planning'}">${t('status_'+trip.status)}</span>
      </div>
    </div>
    <div class="trip-card-footer">
      <span style="font-size:12px;color:var(--ink3)">${days} ${t('days')}</span>
      <span style="font-family:var(--mono);font-size:12px;color:var(--amber)">${formatMoney(trip.budget)} ${trip.currency}</span>
    </div>
  </div>`;
}

async function openTrip(id){
  try{
    currentTrip=await Trips.get(id);
    renderTripDetail();
    showPage('trip-detail');
    document.getElementById('page-trip-detail').classList.add('active');
  }catch(e){alert(e.message);}
}

function renderTripDetail(){
  const trip=currentTrip;
  document.getElementById('td-emoji').textContent=trip.cover_emoji||'✈️';
  document.getElementById('td-title').textContent=trip.title;
  document.getElementById('td-dest').textContent=`${trip.destination}, ${trip.country}`;
  document.getElementById('td-dates').textContent=`${fmtDate(trip.start_date)} — ${fmtDate(trip.end_date)}`;
  const statusMap={planning:'badge-planning',confirmed:'badge-confirmed',ongoing:'badge-ongoing',completed:'badge-completed',cancelled:'badge-cancelled'};
  document.getElementById('td-status').className=`badge ${statusMap[trip.status]||'badge-planning'}`;
  document.getElementById('td-status').textContent=t('status_'+trip.status);
  switchTripTab(tripTab||'overview');
}

function switchTripTab(tab){
  tripTab=tab;
  document.querySelectorAll('.trip-tab').forEach(el=>el.classList.toggle('active',el.dataset.tab===tab));
  ['overview','itinerary','expenses'].forEach(t=>{
    const el=document.getElementById('tab-'+t); if(el) el.classList.toggle('hidden',t!==tab);
  });
  if(tab==='overview')   renderOverview();
  if(tab==='itinerary')  renderItinerary();
  if(tab==='expenses')   renderExpenses();
}

function renderOverview(){
  const trip=currentTrip;
  const totalSpent=trip.expenses.reduce((s,e)=>s+parseFloat(e.amount),0);
  const pct=trip.budget>0?Math.min(100,Math.round(totalSpent/trip.budget*100)):0;
  document.getElementById('ov-budget').textContent=`${formatMoney(trip.budget)} ${trip.currency}`;
  document.getElementById('ov-spent').textContent=`${formatMoney(totalSpent)} ${trip.currency}`;
  document.getElementById('ov-remaining').textContent=`${formatMoney(trip.budget-totalSpent)} ${trip.currency}`;
  document.getElementById('ov-progress').style.width=pct+'%';
  document.getElementById('ov-pct').textContent=pct+'%';
  const stops=trip.stops||[];
  document.getElementById('ov-stops').textContent=stops.length;
  document.getElementById('ov-done').textContent=stops.filter(s=>s.done).length;
  document.getElementById('ov-notes').textContent=trip.notes||'—';
}

function renderItinerary(){
  const stops=currentTrip.stops||[];
  const cont=document.getElementById('itin-content');
  if(stops.length===0){
    cont.innerHTML=`<div class="empty"><i class="ti ti-route-off"></i><h3>Sem paragens</h3><p>Adiciona paragens ao teu itinerário.</p></div>`;
    return;
  }
  const byDay={};
  stops.forEach(s=>{ if(!byDay[s.day_number]) byDay[s.day_number]=[]; byDay[s.day_number].push(s); });
  const startDate=new Date(currentTrip.start_date);
  cont.innerHTML=Object.keys(byDay).sort((a,b)=>a-b).map(day=>{
    const dayDate=new Date(startDate); dayDate.setDate(dayDate.getDate()+parseInt(day)-1);
    return `<div class="day-group">
      <div class="day-label">
        <div class="day-num">${day}</div>
        <div>
          <div style="font-weight:500;font-size:14px">${t('day')} ${day}</div>
          <div class="day-date">${fmtDate(dayDate.toISOString().slice(0,10))}</div>
        </div>
      </div>
      ${byDay[day].map(stopHTML).join('')}
    </div>`;
  }).join('');
}

function stopHTML(s){
  const done=s.done==1;
  return `<div class="stop-item${done?' stop-done':''}">
    <div class="stop-icon" style="background:${STOP_COLORS[s.type]||'#888'}22;color:${STOP_COLORS[s.type]||'#888'}">${STOP_ICONS[s.type]||'📌'}</div>
    <div class="stop-info">
      <div class="stop-title">${s.title}</div>
      <div class="stop-meta">
        ${s.location?`<i class="ti ti-map-pin" style="font-size:11px"></i> ${s.location} · `:''}
        ${s.time_start?s.time_start.slice(0,5):''}${s.time_end?' – '+s.time_end.slice(0,5):''}
      </div>
    </div>
    ${parseFloat(s.cost)>0?`<div class="stop-cost">${formatMoney(s.cost)}</div>`:''}
    <div style="display:flex;gap:4px">
      <button class="btn btn-xs btn-ghost" onclick="toggleStopDone(${s.id},${done?0:1})" title="${done?t('mark_undone'):t('mark_done')}">
        <i class="ti ti-${done?'x':'check'}"></i>
      </button>
      <button class="btn btn-xs btn-ghost" onclick="deleteStop(${s.id})" title="${t('delete')}">
        <i class="ti ti-trash"></i>
      </button>
    </div>
  </div>`;
}

function renderExpenses(){
  const exps=currentTrip.expenses||[];
  const cont=document.getElementById('exp-content');
  if(exps.length===0){
    cont.innerHTML=`<div class="empty"><i class="ti ti-receipt-off"></i><h3>Sem despesas</h3><p>Regista as despesas da tua viagem.</p></div>`;
    return;
  }
  const total=exps.reduce((s,e)=>s+parseFloat(e.amount),0);
  cont.innerHTML=`
    <div style="margin-bottom:1rem;display:flex;justify-content:space-between;align-items:center">
      <span class="label">${t('total_spent')}</span>
      <span style="font-family:var(--mono);font-size:1.2rem;font-weight:700;color:var(--rust)">${formatMoney(total)} ${currentTrip.currency}</span>
    </div>
    ${exps.map(e=>`<div class="expense-item">
      <div class="expense-cat" style="background:${EXP_COLORS[e.category]||'#888'}"></div>
      <div class="expense-desc">${e.description}</div>
      <div class="expense-date">${e.date_ref}</div>
      <div class="expense-amt">${formatMoney(e.amount)}</div>
      <button class="btn btn-xs btn-ghost" onclick="deleteExpense(${e.id})"><i class="ti ti-trash"></i></button>
    </div>`).join('')}`;
}

// ── STOP ACTIONS ──────────────────────────────────────────────
async function addStop(){
  const tripId=currentTrip.id;
  const d={
    trip_id:tripId,
    day_number:document.getElementById('s-day').value||1,
    title:document.getElementById('s-title').value.trim(),
    type:document.getElementById('s-type').value,
    location:document.getElementById('s-loc').value.trim(),
    time_start:document.getElementById('s-start').value||null,
    time_end:document.getElementById('s-end').value||null,
    cost:document.getElementById('s-cost').value||0,
    notes:document.getElementById('s-notes').value.trim(),
  };
  if(!d.title){showAlert('stop-alert',t('err_fields'),'error');return;}
  try{
    const s=await Itin.addStop(d);
    currentTrip.stops.push(s);
    closeModal('modal-stop'); renderItinerary();
  }catch(e){showAlert('stop-alert',e.message,'error');}
}

async function toggleStopDone(id,done){
  try{
    await Itin.updateStop({id,done});
    const s=currentTrip.stops.find(x=>x.id==id);
    if(s) s.done=done; renderItinerary();
  }catch(e){alert(e.message);}
}

async function deleteStop(id){
  if(!confirm(t('confirm_delete'))) return;
  try{
    await Itin.deleteStop(id);
    currentTrip.stops=currentTrip.stops.filter(s=>s.id!=id);
    renderItinerary();
  }catch(e){alert(e.message);}
}

// ── EXPENSE ACTIONS ───────────────────────────────────────────
async function addExpense(){
  const d={
    trip_id:currentTrip.id,
    category:document.getElementById('e-cat').value,
    description:document.getElementById('e-desc').value.trim(),
    amount:document.getElementById('e-amt').value,
    date_ref:document.getElementById('e-date').value||new Date().toISOString().slice(0,10),
  };
  if(!d.description||!d.amount){showAlert('exp-alert',t('err_fields'),'error');return;}
  try{
    const e=await Itin.addExpense(d);
    currentTrip.expenses.push(e);
    closeModal('modal-expense'); renderExpenses(); renderOverview();
  }catch(e){showAlert('exp-alert',e.message,'error');}
}

async function deleteExpense(id){
  if(!confirm(t('confirm_delete'))) return;
  try{
    await Itin.delExpense(id);
    currentTrip.expenses=currentTrip.expenses.filter(e=>e.id!=id);
    renderExpenses(); renderOverview();
  }catch(e){alert(e.message);}
}

// ── TRIP CRUD ─────────────────────────────────────────────────
async function createTrip(){
  const d={
    title:document.getElementById('nt-title').value.trim(),
    destination:document.getElementById('nt-dest').value.trim(),
    country:document.getElementById('nt-country').value.trim(),
    cover_emoji:document.getElementById('nt-emoji').value.trim()||'✈️',
    start_date:document.getElementById('nt-start').value,
    end_date:document.getElementById('nt-end').value,
    budget:document.getElementById('nt-budget').value||0,
    currency:document.getElementById('nt-currency').value||'AOA',
    notes:document.getElementById('nt-notes').value.trim(),
  };
  if(!d.title||!d.destination||!d.start_date||!d.end_date){showAlert('nt-alert',t('err_fields'),'error');return;}
  try{
    await Trips.create(d);
    closeModal('modal-new-trip'); loadTrips(); loadHome();
    showAlert('global-alert',t('msg_saved'),'success');
  }catch(e){showAlert('nt-alert',e.message,'error');}
}

async function deleteTrip(){
  if(!confirm(t('confirm_delete'))) return;
  try{
    await Trips.delete(currentTrip.id);
    showPage('trips'); loadTrips();
  }catch(e){alert(e.message);}
}

function exportCSV(){ window.open(Itin.csvUrl(currentTrip.id),'_blank'); }

// ── USERS ─────────────────────────────────────────────────────
async function loadUsers(){
  try{
    const users=await Users.list();
    document.getElementById('users-tbody').innerHTML=users.map(u=>`
      <tr>
        <td>${u.name}</td>
        <td>${u.email}</td>
        <td><span class="badge badge-planning">${t('role_'+u.role)}</span></td>
        <td class="mono">${u.total_trips||0}</td>
        <td class="mono" style="font-size:12px">${fmtDate(u.created_at?.slice(0,10))}</td>
      </tr>`).join('');
  }catch(e){console.error(e);}
}

// ── MODALS ────────────────────────────────────────────────────
function openModal(id){ document.getElementById(id).classList.add('open'); }
function closeModal(id){ document.getElementById(id).classList.remove('open'); }

// ── HELPERS ───────────────────────────────────────────────────
function formatMoney(n){ return parseFloat(n||0).toLocaleString(undefined,{minimumFractionDigits:0,maximumFractionDigits:2}); }
function fmtDate(d){
  if(!d) return '—';
  const dt=new Date(d+'T12:00:00');
  return dt.toLocaleDateString(currentLang==='pt'?'pt-AO':'en-GB',{day:'2-digit',month:'short',year:'numeric'});
}
