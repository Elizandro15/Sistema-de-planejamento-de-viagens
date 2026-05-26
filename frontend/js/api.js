// ============================================================
//  Viagem Planner — API Service
// ============================================================
const BASE = '../backend/controllers';
async function api(ctrl, action, method='GET', body=null){
  const url=`${BASE}/${ctrl}.php?action=${action}`;
  const token=localStorage.getItem('vp_token');
  const opts={method,headers:{'Content-Type':'application/json'}};
  if(token) opts.headers['Authorization']=`Bearer ${token}`;
  if(body)  opts.body=JSON.stringify(body);
  const res=await fetch(url,opts);
  const data=await res.json();
  if(!res.ok) throw new Error(data.error||'Erro desconhecido');
  return data;
}
const Auth={
  login:(email,password)=>api('auth','login','POST',{email,password}),
  register:(name,email,password,role)=>api('auth','register','POST',{name,email,password,role}),
  logout:()=>api('auth','logout','POST'),
  recover:(email)=>api('auth','recover','POST',{email}),
};
const Trips={
  list:()=>api('trips','list'),
  get:(id)=>api('trips',`get&id=${id}`),
  create:(d)=>api('trips','create','POST',d),
  update:(d)=>api('trips','update','PUT',d),
  delete:(id)=>api('trips',`delete&id=${id}`,'DELETE'),
  stats:()=>api('trips','stats'),
};
const Itin={
  addStop:(d)=>api('itinerary','add_stop','POST',d),
  updateStop:(d)=>api('itinerary','update_stop','PUT',d),
  deleteStop:(id)=>api('itinerary',`delete_stop&id=${id}`,'DELETE'),
  addExpense:(d)=>api('itinerary','add_expense','POST',d),
  delExpense:(id)=>api('itinerary',`del_expense&id=${id}`,'DELETE'),
  csvUrl:(tripId)=>{const tok=localStorage.getItem('vp_token');return`${BASE}/itinerary.php?action=export_csv&trip_id=${tripId}&token=${tok}`},
};
const Users={list:()=>api('users','list')};
