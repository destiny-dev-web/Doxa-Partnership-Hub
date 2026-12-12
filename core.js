/* ===== helpers ===== */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const naira=n=>'₦'+Math.round(Number(n)||0).toLocaleString('en-NG');
const pad=n=>String(n).padStart(2,'0');
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const NOW=new Date(2026,11,11,20,49);
const fmtDate=d=>`${d.getDate()} ${MONTHS[d.getMonth()].slice(0,3)} ${d.getFullYear()}`;
const fmtDT=d=>`${fmtDate(d)}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
const initials=n=>String(n).split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0].toUpperCase()).join('');
const num=v=>parseInt(String(v||'').replace(/[^\d]/g,''),10)||0;
const fmtNum=v=>{const n=num(v);return n?n.toLocaleString('en-NG'):''};
const LOGO_EMBLEM='data:image/png;base64,__EMBLEM__';
const LOGO_FULL='data:image/png;base64,__FULL__';

const IC={
home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
gift:'<rect x="3" y="8" width="18" height="4"/><path d="M12 8v13M5 12v9h14v-9M12 8c-2-4-6-3-5 0 .5 1 3 1 5 0zM12 8c2-4 6-3 5 0-.5 1-3 1-5 0z"/>',
records:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 015 .5c0 1.5-2.5 2-2.5 3.5M12 17v.01"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
logout:'<path d="M9 21H5V3h4M16 17l5-5-5-5M21 12H9"/>',
bell:'<path d="M6 16v-5a6 6 0 0112 0v5l2 2H4zM10 21h4"/>',
menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
x:'<path d="M6 6l12 12M18 6L6 18"/>',
users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c.8-3.5 3.5-5 7-5s6.2 1.5 7 5M16 4.5a3.5 3.5 0 010 7M18 15c2 .5 3.5 2 4 5"/>',
building:'<path d="M4 21V5l8-3 8 3v16M9 21v-5h6v5M8 9h2M14 9h2M8 13h2M14 13h2"/>',
tag:'<path d="M3 12V3h9l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1"/>',
chart:'<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3"/>',
briefcase:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M3 13h18"/>',
megaphone:'<path d="M3 10v4l11 4V6zM14 8l6-3v14l-6-3M6 15l1 5h3"/>',
inbox:'<path d="M3 13l3-8h12l3 8v6H3zM3 13h5l1 3h6l1-3h5"/>',
shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
check:'<path d="M5 12l5 5L20 7"/>',
alert:'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.01"/>',
upload:'<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
edit:'<path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/>',
download:'<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
print:'<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/>',
share:'<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>',
copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>',
chevL:'<path d="M15 5l-7 7 7 7"/>',chevR:'<path d="M9 5l7 7-7 7"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
phone:'<path d="M5 3h4l2 5-2.5 1.5a11 11 0 006 6L16 13l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z"/>',
globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
pin:'<path d="M12 21s7-6 7-11a7 7 0 00-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
file:'<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6"/>',
log:'<path d="M5 4h14v16H5zM9 9h6M9 13h6M9 17h3"/>',
eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
archive:'<path d="M4 7h16M6 7l1 13h10l1-13M9 7V4h6v3"/>',
lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
card:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/>',
heart:'<path d="M12 20s-8-5-8-11a4.5 4.5 0 018-2.5A4.5 4.5 0 0120 9c0 6-8 11-8 11z"/>',
star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
swap:'<path d="M7 7h12l-3-3M17 17H5l3 3"/>'
};
const ic=(n,c='')=>`<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]||''}</svg>`;

const COUNTRIES=("Afghanistan,Albania,Algeria,Andorra,Angola,Antigua and Barbuda,Argentina,Armenia,Australia,Austria,Azerbaijan,Bahamas,Bahrain,Bangladesh,Barbados,Belarus,Belgium,Belize,Benin,Bhutan,Bolivia,Bosnia and Herzegovina,Botswana,Brazil,Brunei,Bulgaria,Burkina Faso,Burundi,Cabo Verde,Cambodia,Cameroon,Canada,Central African Republic,Chad,Chile,China,Colombia,Comoros,Congo (Republic),Congo (Democratic Republic),Costa Rica,Côte d'Ivoire,Croatia,Cuba,Cyprus,Czechia,Denmark,Djibouti,Dominica,Dominican Republic,Ecuador,Egypt,El Salvador,Equatorial Guinea,Eritrea,Estonia,Eswatini,Ethiopia,Fiji,Finland,France,Gabon,Gambia,Georgia,Germany,Ghana,Greece,Grenada,Guatemala,Guinea,Guinea-Bissau,Guyana,Haiti,Honduras,Hungary,Iceland,India,Indonesia,Iran,Iraq,Ireland,Israel,Italy,Jamaica,Japan,Jordan,Kazakhstan,Kenya,Kiribati,Kosovo,Kuwait,Kyrgyzstan,Laos,Latvia,Lebanon,Lesotho,Liberia,Libya,Liechtenstein,Lithuania,Luxembourg,Madagascar,Malawi,Malaysia,Maldives,Mali,Malta,Marshall Islands,Mauritania,Mauritius,Mexico,Micronesia,Moldova,Monaco,Mongolia,Montenegro,Morocco,Mozambique,Myanmar,Namibia,Nauru,Nepal,Netherlands,New Zealand,Nicaragua,Niger,Nigeria,North Korea,North Macedonia,Norway,Oman,Pakistan,Palau,Palestine,Panama,Papua New Guinea,Paraguay,Peru,Philippines,Poland,Portugal,Qatar,Romania,Russia,Rwanda,Saint Kitts and Nevis,Saint Lucia,Saint Vincent and the Grenadines,Samoa,San Marino,São Tomé and Príncipe,Saudi Arabia,Senegal,Serbia,Seychelles,Sierra Leone,Singapore,Slovakia,Slovenia,Solomon Islands,Somalia,South Africa,South Korea,South Sudan,Spain,Sri Lanka,Sudan,Suriname,Sweden,Switzerland,Syria,Taiwan,Tajikistan,Tanzania,Thailand,Timor-Leste,Togo,Tonga,Trinidad and Tobago,Tunisia,Türkiye,Turkmenistan,Tuvalu,Uganda,Ukraine,United Arab Emirates,United Kingdom,United States,Uruguay,Uzbekistan,Vanuatu,Vatican City,Venezuela,Vietnam,Yemen,Zambia,Zimbabwe").split(',');

/* ===== data (sample content; the real build reads all of this from the database) ===== */
const D={
  settings:{church:'Doxa Commission Global',minAmount:1000,currency:'NGN',gateway:'paystack',
    ack:'Thank you for partnering with Doxa to advance the Gospel. Your contribution has been successfully recorded.',
    period:'calendar',partial:'pending',emailNotif:true,smsNotif:false,waNotif:false,
    email:'',phone:'',website:'',social:'',blue:'#1B6DC1',logo:null},
  branches:[
    {id:'b-abj',name:'Abuja',active:true,admin:'Ngozi Eze'},{id:'b-lag',name:'Lagos',active:true,admin:'Tunde Bakare'},
    {id:'b-ph',name:'Port Harcourt',active:true,admin:''},{id:'b-cal',name:'Calabar',active:true,admin:''},{id:'b-aba',name:'Aba',active:true,admin:''}],
  intl:[],
  teams:[
    {id:'dmm',name:'Doxa Music Ministry (DMM)',active:true,lead:'u1',asst:'u2',subs:[
      ['dmm-media','Media Unit'],['dmm-scribe','Scribe Unit'],['dmm-costume','Costume Unit'],['dmm-fin','Finance Unit'],['dmm-welfare','Welfare Unit'],['dmm-evang','Evangelism Unit'],['dmm-cotech','Cotech Unit'],['dmm-crutech','Crutech Unit']].map(s=>({id:s[0],name:s[1],active:true}))},
    {id:'tb',name:'Team B (placeholder)',active:true,lead:'u10',asst:null,subs:[{id:'tb-1',name:'Unit B1 (placeholder)',active:true},{id:'tb-2',name:'Unit B2 (placeholder)',active:true}]},
    {id:'tc',name:'Team C (placeholder)',active:true,lead:null,asst:null,subs:[{id:'tc-1',name:'Unit C1 (placeholder)',active:true},{id:'tc-2',name:'Unit C2 (placeholder)',active:true}]}],
  positions:['Team Lead','Assistant Team Lead','Unit Lead','Member'],
  cats:[
    {id:'gen',name:'General Partnership',desc:'Supports the general work of the church and the advancement of the Gospel.',active:true,min:0,project:'',sample:false},
    {id:'proj',name:'Projects Partnership',desc:'Sample category. Supports approved church projects.',active:true,min:0,project:'',sample:true},
    {id:'miss',name:'Missions and Evangelism',desc:'Sample category. Supports outreach and missions.',active:true,min:0,project:'',sample:true},
    {id:'bld',name:'Building and Infrastructure',desc:'Sample category, currently switched off.',active:false,min:0,project:'',sample:true}],
  users:[],txns:[],apps:[],interest:[],feedback:[],notifs:[],audit:[],adminAlerts:[],anns:[],projects:[]
};
const mkU=(id,first,last,status,locType,loc,team,sub,position,verify,commit,joined)=>({id,first,middle:'',last,username:(first+last.slice(0,3)).toLowerCase(),
  email:(first+'.'+last).toLowerCase()+'@example.com',phone:'0803 555 '+String(1000+D.users.length*37).slice(0,4),photo:null,status,locType,loc,team,sub,position,verify,active:true,
  joined,commit:commit||[],monthly:!!(commit&&commit.length),hist:[]});
D.users.push(
  mkU('u1','Chidi','Okafor','worker','local','Abuja','dmm','dmm-media','Team Lead','verified',[{cat:'gen',amount:20000}],new Date(2026,0,6)),
  mkU('u2','Amaka','Nwosu','worker','local','Abuja','dmm','dmm-scribe','Assistant Team Lead','verified',[{cat:'gen',amount:15000}],new Date(2026,0,9)),
  mkU('u3','Tunde','Bakare','worker','local','Lagos','dmm','dmm-cotech','Unit Lead','verified',[{cat:'gen',amount:10000},{cat:'proj',amount:5000}],new Date(2026,1,2)),
  mkU('u4','Blessing','Udoh','worker','local','Port Harcourt','dmm','dmm-welfare','Member','pending',[{cat:'gen',amount:5000}],new Date(2026,10,28)),
  mkU('u5','Emeka','Obi','nonworker','local','Aba',null,null,null,null,[{cat:'gen',amount:10000}],new Date(2026,2,14)),
  mkU('u6','Funke','Adeyemi','nonworker','local','Lagos',null,null,null,null,[{cat:'gen',amount:25000}],new Date(2026,3,3)),
  mkU('u7','Grace','Ibe','non','local','Calabar',null,null,null,null,[{cat:'gen',amount:5000}],new Date(2026,5,21)),
  mkU('u8','Samuel','Mensah','non','intl','Ghana',null,null,null,null,[{cat:'miss',amount:10000}],new Date(2026,6,8)),
  mkU('u9','Priya','Nair','nonworker','intl','United Kingdom',null,null,null,null,[{cat:'gen',amount:30000}],new Date(2026,7,15)),
  mkU('u10','David','Ekpo','worker','local','Calabar','tb','tb-1','Team Lead','verified',[{cat:'gen',amount:10000}],new Date(2026,1,20)));

let _s=42;const rnd=()=>(_s=(_s*16807)%2147483647)/2147483647;
let _ref=100;
const mkRef=d=>`DPH-${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}-${10000+(_ref++*7919)%89999}`;
const METHODS=['Card','Bank transfer','USSD'];
let _rc=0;
const nextReceipt=()=>`DPR-${NOW.getFullYear()}-${String(++_rc).padStart(5,'0')}`;
const mkTx=(uid,cat,amount,date,status,method)=>({id:'t'+(_ref),ref:mkRef(date),uid,cat,amount,method:method||METHODS[Math.floor(rnd()*3)],status,date,receipt:null,channel:'online'});
function seedTxns(){
  const list=[];
  D.users.forEach(u=>{u.commit.forEach(c=>{for(let m=0;m<11;m++){if(rnd()<.72)list.push(mkTx(u.id,c.cat,c.amount,new Date(2026,m,1+Math.floor(rnd()*27),9+Math.floor(rnd()*9),Math.floor(rnd()*59)),'Successful'))}
    if(rnd()<.4)list.push(mkTx(u.id,c.cat,c.amount,new Date(2026,11,Math.floor(1+rnd()*9),10,20),'Successful'))});});
  list.push(mkTx('u5','gen',10000,new Date(2026,11,8,16,2),'Pending'),mkTx('u6','gen',25000,new Date(2026,10,30,11,40),'Failed'),mkTx('u9','gen',30000,new Date(2026,9,2,8,15),'Refunded'));
  return list;
}
function seedDemoTxns(){
  const l=[];const add=(y,m,d,cat,amt,st)=>l.push(mkTx('me',cat,amt,new Date(y,m,d,8+(d%9),15+(d*3)%40),st||'Successful'));
  [9,10,11].forEach(m=>add(2025,m,3+m%5,'gen',10000));
  for(let m=0;m<11;m++){if(m===2)continue;if(m===5){add(2026,m,9,'gen',5000);continue}add(2026,m,2+(m*3)%24,'gen',10000)}
  add(2026,1,4,'gen',10000,'Failed');add(2026,6,18,'proj',5000);
  return l;
}
function assignReceipts(list){list.slice().sort((a,b)=>a.date-b.date).forEach(t=>{if(t.status==='Successful'||t.status==='Refunded')t.receipt=nextReceipt()});}
D.txns=seedTxns();assignReceipts(D.txns);
D.apps=[
  {id:'a1',uid:'u5',name:'Emeka Obi',username:'emekaobi',phone:'0803 555 1148',email:'emeka.obi@example.com',loc:'Aba',team:'dmm',date:new Date(2026,11,9,14,20),status:'Pending'},
  {id:'a2',uid:'u6',name:'Funke Adeyemi',username:'funkeade',phone:'0803 555 1185',email:'funke.adeyemi@example.com',loc:'Lagos',team:'tb',date:new Date(2026,11,4,9,5),status:'Contacted'},
  {id:'a3',uid:'u9',name:'Priya Nair',username:'priyanai',phone:'+44 7700 900123',email:'priya.nair@example.com',loc:'United Kingdom',team:'dmm',date:new Date(2026,10,22,19,48),status:'Accepted'}];
D.interest=[
  {id:'i1',uid:'u7',name:'Grace Ibe',username:'graceibe',phone:'0803 555 1222',email:'grace.ibe@example.com',loc:'Calabar',date:new Date(2026,11,10,11,30),status:'New',assignee:''},
  {id:'i2',uid:'u8',name:'Samuel Mensah',username:'samuelmen',phone:'+233 20 555 0188',email:'samuel.mensah@example.com',loc:'Ghana',date:new Date(2026,10,18,15,12),status:'Contacted',assignee:'Ngozi Eze'}];
D.feedback=[
  {id:'f1',name:'Grace Ibe',email:'grace.ibe@example.com',subject:'Missing contribution record',topic:'Missing contribution records',message:'I gave in November but I cannot see it in my records yet.',date:new Date(2026,11,10,9,12),status:'New'},
  {id:'f2',name:'Priya Nair',email:'priya.nair@example.com',subject:'Receipt shows wrong category',topic:'Incorrect receipts',message:'My October receipt lists General Partnership but I selected Missions.',date:new Date(2026,10,3,17,40),status:'Reviewed'},
  {id:'f3',name:'Emeka Obi',email:'emeka.obi@example.com',subject:'Thank you',topic:'',message:'The new giving page is much easier than sending screenshots.',date:new Date(2026,10,1,8,2),status:'Resolved'}];
D.projects=[
  {id:'p1',title:'Media Equipment Upgrade',desc:'Sample project. Cameras, lighting and streaming gear for services and outreach.',status:'Ongoing',archived:false,show:true,target:3000000,raised:1180000,hue:0,banner:null,updates:[{date:new Date(2026,10,20),text:'Cameras ordered. Lighting purchase starts next month.'}],sample:true},
  {id:'p2',title:'Missions Outreach Fund',desc:'Sample project. Travel and materials for the 2027 outreach season.',status:'Ongoing',archived:false,show:false,target:0,raised:0,hue:1,banner:null,updates:[{date:new Date(2026,11,2),text:'Outreach dates confirmed for the first quarter.'}],sample:true},
  {id:'p3',title:'Church Building Fund',desc:'Sample project. Phase one of the permanent auditorium.',status:'Completed',archived:false,show:true,target:5000000,raised:5000000,hue:2,banner:null,updates:[{date:new Date(2026,8,14),text:'Phase one completed and handed over.'}],sample:true}];
D.anns=[
  {id:'n1',title:'Partnerships now open on the Hub',body:'Sample announcement. You can now give, track and download receipts here instead of sending screenshots.',aud:'all',date:new Date(2026,11,1),sample:true},
  {id:'n2',title:'Year-end partnership reminder',body:'Sample announcement. Verified giving for December closes on 31 December.',aud:'all',date:new Date(2026,11,8),sample:true}];
D.audit=[
  {date:new Date(2026,11,9,10,2),actor:'Financial Administrator',action:'Gateway verification',detail:'Verified transaction DPH-20261209 against Paystack. Amounts match.'},
  {date:new Date(2026,11,7,16,41),actor:'Super Administrator',action:'Team leadership assigned',detail:'Set Team Lead for Team B (placeholder).'},
  {date:new Date(2026,11,2,9,15),actor:'Super Administrator',action:'Setting changed',detail:'Minimum partnership amount set to ₦1,000.'}];
D.adminAlerts=[
  {id:'al1',date:new Date(2026,11,9),title:'Team B has incomplete leadership notification assignments',body:'No Assistant Team Lead is assigned. Applications notify the Team Lead and this dashboard only.',kind:'warn'},
  {id:'al2',date:new Date(2026,11,9),title:'Team C has incomplete leadership notification assignments',body:'No Team Lead or Assistant Team Lead is assigned. Applications notify this dashboard only.',kind:'warn'}];

/* ===== lookups and rules ===== */
const userById=id=>D.users.find(u=>u.id===id);
const teamById=id=>D.teams.find(t=>t.id===id);
const catById=id=>D.cats.find(c=>c.id===id);
const subName=(tid,sid)=>{const t=teamById(tid);const s=t&&t.subs.find(x=>x.id===sid);return s?s.name:''};
const fullName=u=>[u.first,u.middle,u.last].filter(Boolean).join(' ');
const uBranch=u=>u.locType==='local'?u.loc:'International';
const uCountry=u=>u.locType==='local'?'Nigeria':u.loc;
const isOk=t=>t.status==='Successful';
const userTxns=id=>D.txns.filter(t=>t.uid===id).sort((a,b)=>b.date-a.date);
const sum=l=>l.reduce((a,t)=>a+t.amount,0);
const STATUS_CLS={Successful:'ok',Pending:'warn',Failed:'bad',Cancelled:'',Refunded:'blue'};
const statusLabel={worker:'Doxite / Worker',nonworker:'Doxite / Non-Worker',non:'Non-Doxite'};
function monthStatus(u,y,m){
  const rows=(u.commit||[]).map(c=>({cat:c.cat,amount:c.amount,got:sum(D.txns.filter(t=>t.uid===u.id&&isOk(t)&&t.cat===c.cat&&t.date.getFullYear()===y&&t.date.getMonth()===m))}));
  if(!u.monthly||!rows.length)return{state:'none',due:0,got:0,rows:[]};
  const due=rows.reduce((a,r)=>a+r.amount,0),got=rows.reduce((a,r)=>a+Math.min(r.got,r.amount),0);
  return{state:rows.every(r=>r.got>=r.amount)?'fulfilled':'pending',due,got,rows};
}
function audit(actor,action,detail){D.audit.unshift({date:new Date(NOW),actor,action,detail})}
function notify(uid,title,body){D.notifs.unshift({uid,title,body,date:new Date(NOW),read:false})}
function audienceMatch(a,u){
  if(a.aud==='all')return true;
  if(a.aud==='doxites')return u.status!=='non';
  if(a.aud==='worker'||a.aud==='nonworker'||a.aud==='non')return u.status===a.aud;
  if(a.aud.startsWith('branch:'))return uBranch(u)===a.aud.slice(7)||u.loc===a.aud.slice(7);
  if(a.aud.startsWith('team:'))return u.team===a.aud.slice(5);
  if(a.aud.startsWith('sub:'))return u.sub===a.aud.slice(4);
  return true;
}
const audLabel=a=>{if(a==='all')return'All registered users';if(a==='doxites')return'Doxites';if(a==='worker')return'Doxite / Workers';if(a==='nonworker')return'Doxite / Non-Workers';if(a==='non')return'Non-Doxites';
  if(a.startsWith('branch:'))return'Branch: '+a.slice(7);if(a.startsWith('team:'))return'Team: '+(teamById(a.slice(5))||{}).name;if(a.startsWith('sub:')){const sid=a.slice(4);const t=D.teams.find(t=>t.subs.some(s=>s.id===sid));return'Sub-unit: '+subName(t&&t.id,sid)}return a};

/* Automatic team application routing: recipients come from the team's leadership records */
function routeServing(u,teamId){
  const team=teamById(teamId),lead=team.lead&&userById(team.lead),asst=team.asst&&userById(team.asst);
  const app={id:'a'+(D.apps.length+1+Math.floor(rnd()*1000)),uid:u.id,name:fullName(u),username:u.username,phone:u.phone,email:u.email,loc:u.loc,team:teamId,date:new Date(NOW),status:'Pending'};
  D.apps.unshift(app);
  const msg=`${app.name} (@${app.username}) from ${app.loc} wants to serve in ${team.name}. Phone ${app.phone}. Review it in Applications.`;
  [lead,asst].filter(Boolean).forEach(l=>notify(l.id,'New serving application',msg));
  const missing=[];if(!lead)missing.push('Team Lead');if(!asst)missing.push('Assistant Team Lead');
  if(missing.length)D.adminAlerts.unshift({id:'al'+Date.now(),date:new Date(NOW),title:`${team.name} has incomplete leadership notification assignments`,body:`No ${missing.join(' or ')} is assigned. The application was still saved and sent to the central dashboard.`,kind:'warn'});
  D.adminAlerts.unshift({id:'an'+Date.now(),date:new Date(NOW),title:'New serving application',body:msg,kind:'info'});
  audit('System','Application routed',`${app.name} → ${team.name}. Recipients: ${[lead&&fullName(lead),asst&&fullName(asst),'central dashboard'].filter(Boolean).join(', ')}.`);
  return{team,lead,asst,missing};
}
function routeInterest(u){
  D.interest.unshift({id:'i'+Date.now(),uid:u.id,name:fullName(u),username:u.username,phone:u.phone,email:u.email,loc:u.loc,date:new Date(NOW),status:'New',assignee:''});
  D.adminAlerts.unshift({id:'ai'+Date.now(),date:new Date(NOW),title:'New membership interest',body:`${fullName(u)} (${u.loc}) would like to become part of Doxa. Follow-up record created.`,kind:'info'});
  audit('System','Follow-up created',`${fullName(u)} (${u.loc}) interest in joining Doxa.`);
}

/* ===== state ===== */
const newReg=()=>({first:'',middle:'',last:'',email:'',phone:'',username:'',pw:'',pw2:'',photo:null,locType:'',branch:'',country:'',countryQ:'',status:'',team:'',sub:'',position:'',amount:'',cats:{gen:true},alloc:{},monthly:true,serve:'',serveTeam:''});
const S={view:'landing',authTab:'signin',page:'home',apage:'overview',role:'super',reg:newReg(),step:1,errors:{},user:null,rYear:2026,rMonth:11,
  give:{cat:'gen',amount:'',err:''},pay:null,bell:false,navOpen:false,finish:null,showPw:{},f:{u:{},t:{},r:{period:'month',group:'category'},a:{tab:'serve'}},fb:{subject:'',topic:''},edit:null};
const getp=(p)=>p.split('.').reduce((o,k)=>o==null?o:o[k],S);
const setp=(p,v)=>{const k=p.split('.');const last=k.pop();const o=k.reduce((o,x)=>o[x],S);o[last]=v};
function demoUser(){
  return{id:'me',first:'Destiny',middle:'',last:'Okonkwo',username:'destiny',email:'destiny@example.com',phone:'0803 555 0142',photo:null,status:'worker',locType:'local',loc:'Lagos',
    team:'dmm',sub:'dmm-media',position:'Member',verify:'verified',active:true,joined:new Date(2025,9,1),commit:[{cat:'gen',amount:10000}],monthly:true,
    hist:[{date:new Date(2025,9,1),text:'Commitment set to ₦10,000 for General Partnership.'}],emailVerified:true};
}
function setMe(u,demo){
  D.users=D.users.filter(x=>x.id!=='me');D.users.unshift(u);S.user=u;
  D.txns=D.txns.filter(t=>t.uid!=='me');D.notifs=D.notifs.filter(n=>n.uid!=='me');
  if(demo){const l=seedDemoTxns();assignReceipts(l);D.txns.push(...l);
    notify('me','Payment received',`Your ₦10,000 partnership for November 2026 was verified. Receipt issued.`);
    notify('me','Announcement',D.anns[1].title);D.notifs.forEach(n=>{if(n.uid==='me')n.date=new Date(2026,10,30)});}
  else notify('me','Welcome to Doxa Partnership Hub','Your account is ready. Set up or give your first partnership any time.');
  S.give={cat:(u.commit[0]||{cat:'gen'}).cat,amount:'',err:''};S.rYear=NOW.getFullYear();S.rMonth=NOW.getMonth();
}
