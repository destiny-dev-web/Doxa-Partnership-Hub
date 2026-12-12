/* ===== admin ===== */
const ROLES={
  super:{label:'Super Administrator',can:['overview','users','teams','branches','categories','transactions','reports','projects','announcements','applications','feedback','audit','settings','roles'],offline:true,leads:true},
  fin:{label:'Financial Administrator',can:['overview','transactions','reports','categories','audit'],offline:true},
  finm:{label:'Financial Team Member',can:['overview','transactions','reports']},
  team:{label:'Team Administrator (DMM)',can:['overview','teams','applications'],team:'dmm'},
  proj:{label:'Project Administrator',can:['overview','projects','announcements']},
  follow:{label:'Follow-up Administrator',can:['overview','applications','feedback']},
  branch:{label:'Branch Administrator (Lagos)',can:['overview','users','transactions','reports'],branch:'Lagos',editUsers:true}
};
const NAV=[['overview','chart','Overview'],['users','users','Users'],['teams','heart','Teams & sub-units'],['branches','building','Branches'],['categories','tag','Categories'],['transactions','card','Transactions'],['reports','file','Financial reports'],['projects','briefcase','Projects'],['announcements','megaphone','Announcements'],['applications','inbox','Applications & follow-up'],['feedback','mail','Feedback'],['audit','log','Audit log'],['settings','gear','System settings'],['roles','shield','Roles & permissions']];
const R=()=>ROLES[S.role];
const can=k=>R().can.includes(k);
S.f.b={tab:'local'};S.f.r={range:'ytd',group:'month'};S.f.u={q:'',status:'',branch:'',country:'',team:'',sub:'',pos:''};S.f.t={q:'',status:'',cat:'',branch:'',month:'',year:''};
const scopedUsers=()=>D.users.filter(u=>(!R().branch||u.loc===R().branch)&&(!R().team||u.team===R().team));
const scopedTxns=()=>{const ids=new Set(scopedUsers().map(u=>u.id));return D.txns.filter(t=>ids.has(t.uid))};
const td=(l,h,c='')=>`<td data-l="${l}" class="${c}">${h}</td>`;
const tbl=(head,rows,empty)=>rows.length?`<div class="scroll"><table class="tbl stackm"><thead><tr>${head.map(h=>`<th class="${h[1]||''}">${h[0]}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`:`<div class="empty">${empty||'Nothing to show.'}</div>`;
const optSel=(list,val,ph)=>`${ph!=null?`<option value="">${ph}</option>`:''}${list.map(o=>{const v=Array.isArray(o)?o[0]:o,l=Array.isArray(o)?o[1]:o;return `<option value="${esc(v)}" ${String(val)===String(v)?'selected':''}>${esc(l)}</option>`}).join('')}`;
const sel=(path,list,ph,label)=>`<div class="field"><label class="tiny muted" for="s_${path.replace(/\./g,'_')}">${label}</label><select class="inp" style="min-height:40px" id="s_${path.replace(/\./g,'_')}" data-bind="${path}" data-render="1">${optSel(list,getp(path),ph)}</select></div>`;
const short=v=>v>=1e6?'₦'+(v/1e6).toFixed(1).replace('.0','')+'M':v>=1e3?'₦'+Math.round(v/1e3)+'k':'₦'+v;
const A_aud=a=>audit(R().label,a[0],a[1]);

function viewAdmin(){
  if(!can(S.apage))S.apage='overview';
  const pages={overview:aOverview,users:aUsers,teams:aTeams,branches:aBranches,categories:aCategories,transactions:aTransactions,reports:aReports,projects:aProjects,announcements:aAnnouncements,applications:aApplications,feedback:aFeedback,audit:aAudit,settings:aSettings,roles:aRoles};
  const nav=NAV.filter(n=>can(n[0]));
  const alertsN=D.adminAlerts.length,pendApps=D.apps.filter(a=>a.status==='Pending'&&(!R().team||a.team===R().team)).length;
  return `<div class="top"><button class="iconbtn" data-act="navToggle" aria-label="Open menu">${ic('menu')}</button><img src="${logo()}" alt="" style="width:46px"><b style="font-family:var(--f-head)">Admin</b></div>
  <div class="shell"><aside class="side" aria-label="Admin navigation"><div class="brand"><img src="${logo()}" alt="Doxa logo"><div><b>Doxa Partnership Hub</b><span class="tiny muted">Administration</span></div></div>
    <div class="field" style="padding:4px 8px 10px"><label class="tiny muted" for="roleSel">Prototype: view as role</label><select class="inp" style="min-height:40px" id="roleSel" data-act-change="setRole">${optSel(Object.keys(ROLES).map(k=>[k,ROLES[k].label]),S.role)}</select></div>
    ${nav.map(n=>`<button class="nav ${S.apage===n[0]?'on':''}" data-act="apage" data-v="${n[0]}" ${S.apage===n[0]?'aria-current="page"':''}>${ic(n[1])}${n[2]}${n[0]==='applications'&&pendApps?`<span class="cnt">${pendApps}</span>`:''}</button>`).join('')}
    <button class="nav out" data-act="exitAdmin">${ic('logout')}Exit admin preview</button></aside>
  <main class="main">${pages[S.apage]()}</main></div><div class="overlay" data-act="navClose"></div>`;
}
A.adminPreview=()=>{S.view='admin';S.apage='overview';S.bell=false;S.navOpen=false;render();window.scrollTo(0,0)};
A.exitAdmin=()=>{S.view=S.user?'app':'landing';S.bell=false;S.navOpen=false;render();window.scrollTo(0,0)};
A.apage=el=>{S.apage=el.dataset.v;S.navOpen=false;S.bell=false;render();window.scrollTo(0,0)};
A.setRole=el=>{S.role=el.value;if(!can(S.apage))S.apage='overview';render();toast('Now viewing as '+R().label+'. Menus and data change with the role.')};
const ahead=(t,s)=>phead(t,s,true);

/* overview */
function barChart(rec,com){
  const W=640,H=250,L=46,B=28,T=12,max=Math.max(1,...rec,...com),top=Math.ceil(max/50000)*50000||50000,bw=(W-L-8)/12;
  const y=v=>T+(H-T-B)*(1-v/top);let s='';
  for(let i=0;i<=4;i++){const v=top*i/4;s+=`<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)" stroke-width="1"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end">${short(v)}</text>`}
  for(let i=0;i<12;i++){const x=L+i*bw+bw*.18,w=bw*.64;
    s+=`<rect x="${x}" y="${y(com[i])}" width="${w}" height="${H-B-y(com[i])}" fill="none" stroke="var(--muted)" stroke-dasharray="3 3" rx="3"/>`;
    s+=`<rect x="${x}" y="${y(rec[i])}" width="${w}" height="${Math.max(0,H-B-y(rec[i]))}" fill="var(--blue)" rx="3"><title>${MONTHS[i]}: ${naira(rec[i])} received, ${naira(com[i])} committed</title></rect>`;
    s+=`<text x="${x+w/2}" y="${H-8}" text-anchor="middle">${MONTHS[i].slice(0,3)}</text>`}
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Monthly contributions received compared with committed amounts for ${NOW.getFullYear()}">${s}</svg>`;
}
function aOverview(){
  const us=scopedUsers(),tx=scopedTxns(),ok=tx.filter(isOk),y=NOW.getFullYear(),m=NOW.getMonth();
  const mo=ok.filter(t=>t.date.getFullYear()===y&&t.date.getMonth()===m),yr=ok.filter(t=>t.date.getFullYear()===y);
  const fin=can('transactions')||can('reports');
  const st=(l,v,s='')=>`<div class="stat"><span class="l">${l}</span><span class="v">${v}</span>${s?`<span class="s">${s}</span>`:''}</div>`;
  const rec=Array.from({length:12},(_,i)=>sum(yr.filter(t=>t.date.getMonth()===i)));
  const monthlyCommit=us.filter(u=>u.monthly).reduce((a,u)=>a+u.commit.reduce((b,c)=>b+c.amount,0),0);
  const com=Array.from({length:12},(_,i)=>i<=m?monthlyCommit:0);
  const apps=D.apps.filter(a=>a.status==='Pending'&&(!R().team||a.team===R().team)).length;
  const branches=[...D.branches.filter(b=>b.active).map(b=>b.name),'International'];
  const out=us.filter(u=>u.monthly).reduce((a,u)=>{const ms=monthStatus(u,y,m);return a+Math.max(0,ms.due-ms.got)},0);
  return `${ahead('Overview',`Signed in as ${R().label}${R().branch?' · '+R().branch+' only':''}${R().team?' · DMM only':''}. Sample data.`)}
  <section class="stack"><h3>People</h3><div class="sumgrid">${st('Registered users',us.length)}${st('Doxites',us.filter(u=>u.status!=='non').length)}${st('Doxite / Workers',us.filter(u=>u.status==='worker').length)}${st('Doxite / Non-Workers',us.filter(u=>u.status==='nonworker').length)}${st('Non-Doxites',us.filter(u=>u.status==='non').length)}${st('Local branch users',us.filter(u=>u.locType==='local').length)}${st('International users',us.filter(u=>u.locType==='intl').length)}</div></section>
  ${fin?`<section class="stack"><h3>Money</h3><div class="sumgrid">${st('Total successful contributions',naira(sum(ok)),ok.length+' verified')}${st('This month',naira(sum(mo)),MONTHS[m])}${st('This year',naira(sum(yr)),String(y))}${st('Pending transactions',tx.filter(t=>t.status==='Pending').length)}${st('Failed transactions',tx.filter(t=>t.status==='Failed').length)}${st('Outstanding this month',naira(out),'Committed, not yet received')}</div></section>
  <section class="card stack"><div class="row between"><div><h3>Contribution trend, ${y}</h3><p class="small muted">Solid bars are verified money received. Dashed outlines are monthly commitments, which are never counted as received.</p></div></div>${barChart(rec,com)}</section>`:''}
  <section class="stack"><h3>Operations</h3><div class="sumgrid">${st('Active categories',D.cats.filter(c=>c.active).length)}${st('Ongoing projects',D.projects.filter(p=>p.status==='Ongoing'&&!p.archived).length)}${st('Pending worker applications',apps)}${st('Pending follow-up requests',D.interest.filter(i=>i.status==='New').length)}</div></section>
  <div class="cols">${fin?`<section class="card stack" style="min-width:0"><h3>Branch contribution summary</h3>${tbl([['Branch'],['Users','r'],['This month','r'],['This year','r']],branches.map(b=>{const bu=us.filter(u=>uBranch(u)===b),ids=new Set(bu.map(u=>u.id)),bt=ok.filter(t=>ids.has(t.uid));return `<tr>${td('Branch',esc(b))}${td('Users',bu.length,'r num')}${td('This month',naira(sum(bt.filter(t=>t.date.getMonth()===m&&t.date.getFullYear()===y))),'r num')}${td('This year',naira(sum(bt.filter(t=>t.date.getFullYear()===y))),'r num')}</tr>`}))}</section>`:'<span></span>'}
  <section class="card stack" style="min-width:0"><h3>Alerts</h3>${D.adminAlerts.slice(0,6).map(a=>`<div class="note ${a.kind==='warn'?'warn':''}">${ic(a.kind==='warn'?'alert':'bell')}<span><b>${esc(a.title)}</b><br>${esc(a.body)}</span></div>`).join('')||'<p class="muted small">No alerts.</p>'}</section></div>`;
}

/* users */
function aUsers(){
  const f=S.f.u,q=(f.q||'').toLowerCase();
  const all=scopedUsers();
  const list=all.filter(u=>(!q||fullName(u).toLowerCase().includes(q)||u.username.includes(q))&&(!f.status||u.status===f.status)&&(!f.branch||uBranch(u)===f.branch||u.loc===f.branch)&&(!f.country||uCountry(u)===f.country)&&(!f.team||u.team===f.team)&&(!f.sub||u.sub===f.sub)&&(!f.pos||u.position===f.pos));
  const subs=D.teams.flatMap(t=>t.subs.map(s=>[s.id,t.name.split('(')[0].trim()+' › '+s.name]));
  return `${ahead('Users',`${list.length} of ${all.length} users`)}
  <section class="card stack"><div class="field"><label class="tiny muted" for="uq">Search by name or username</label><div class="money" style="position:relative"><input class="inp" id="uq" data-bind="f.u.q" data-render="1" value="${esc(f.q)}" placeholder="Search" style="padding-left:14px;font-weight:400;font-size:1rem"></div></div>
  <div class="grid4">${sel('f.u.status',[['worker','Doxite / Worker'],['nonworker','Doxite / Non-Worker'],['non','Non-Doxite']],'All','Church status')}${sel('f.u.branch',[...D.branches.map(b=>b.name),'International'],'All','Branch')}${sel('f.u.country',[...new Set(D.users.map(uCountry))].sort(),'All','Country')}${sel('f.u.team',D.teams.map(t=>[t.id,t.name]),'All','Team')}${sel('f.u.sub',subs,'All','Sub-unit')}${sel('f.u.pos',D.positions,'All','Position')}</div></section>
  ${tbl([['Name'],['Status'],['Location'],['Team / position'],['Verification'],['Account'],['','r']],list.map(u=>`<tr>${td('Name',`<div class="row nw">${avatar(u,'sm')}<div><b>${esc(fullName(u))}</b><div class="tiny muted">@${esc(u.username)}</div></div></div>`)}${td('Status',pill(statusLabel[u.status],'blue'))}${td('Location',esc(u.loc)+(u.locType==='intl'?' <span class="tiny muted">(country)</span>':''))}${td('Team',u.team?`${esc(teamById(u.team).name)}<div class="tiny muted">${esc(subName(u.team,u.sub))} · ${esc(u.position)}</div>`:'<span class="muted">None</span>')}${td('Verification',u.status==='worker'?(u.verify==='verified'?pill('Verified','ok'):pill('Pending','warn')):'<span class="muted">n/a</span>')}${td('Account',u.active?pill('Active','ok'):pill('Suspended','bad'))}${td('',`<button class="btn ghost sm" data-act="userOpen" data-v="${u.id}">View</button>`,'r')}</tr>`),'No users match these filters.')}`;
}
A.userOpen=el=>{const u=userById(el.dataset.v),tx=userTxns(u.id),ok=tx.filter(isOk);
  openModal(`<div class="dlg wide stack"><div class="dh"><div class="row nw">${avatar(u)}<div><h2>${esc(fullName(u))}</h2><div class="muted small">@${esc(u.username)} · ${esc(u.email)}</div></div></div><button class="iconbtn" data-act="closeModal" aria-label="Close">${ic('x')}</button></div>
  <div class="pills">${pill(statusLabel[u.status],'blue')}${u.active?pill('Active','ok'):pill('Suspended','bad')}${u.status==='worker'?(u.verify==='verified'?pill('Verified','ok'):pill('Awaiting verification','warn')):''}</div>
  <dl class="kv"><dt>Phone</dt><dd>${esc(u.phone)}</dd><dt>${u.locType==='local'?'Branch':'Country'}</dt><dd>${esc(u.loc)}</dd>${u.team?`<dt>Team</dt><dd>${esc(teamById(u.team).name)}</dd><dt>Sub-unit</dt><dd>${esc(subName(u.team,u.sub))}</dd><dt>Position</dt><dd>${esc(u.position)}</dd>`:''}<dt>Joined</dt><dd>${fmtDate(u.joined)}</dd><dt>Commitment</dt><dd>${u.monthly&&u.commit.length?u.commit.map(c=>`${naira(c.amount)} ${esc(catById(c.cat).name)}`).join(', '):'None'}</dd><dt>Verified giving</dt><dd class="num">${naira(sum(ok))} (${ok.length} gifts)</dd></dl>
  <div><h3 style="margin-bottom:8px">Recent partnership records</h3>${tbl([['Date'],['Category'],['Amount','r'],['Status']],tx.slice(0,5).map(t=>`<tr>${td('Date',fmtDate(t.date))}${td('Category',esc(catById(t.cat).name))}${td('Amount',naira(t.amount),'r num')}${td('Status',statusPill(t.status))}</tr>`),'No records yet.')}</div>
  <div class="row">${(S.role==='super'||R().editUsers)&&u.status==='worker'&&u.verify!=='verified'?`<button class="btn" data-act="userVerify" data-v="${u.id}">${ic('shield','sm')}Verify team and position</button>`:''}${(S.role==='super'||R().editUsers)?`<button class="btn ghost" data-act="userEdit" data-v="${u.id}">${ic('edit','sm')}Edit details</button><button class="btn ghost" data-act="userToggle" data-v="${u.id}">${u.active?'Suspend account':'Reactivate account'}</button>`:''}</div></div>`)};
A.userVerify=el=>{const u=userById(el.dataset.v);u.verify='verified';A_aud(['Worker verified',`${fullName(u)}: ${teamById(u.team).name}, ${u.position}.`]);notify(u.id,'Team details verified',`Your ${u.position} role in ${teamById(u.team).name} was verified.`);closeModal();render();toast('Verified. The user is notified.')};
A.userToggle=el=>{const u=userById(el.dataset.v);u.active=!u.active;A_aud([u.active?'Account reactivated':'Account suspended',fullName(u)]);closeModal();render();toast(u.active?'Account reactivated.':'Account suspended.')};
A.userEdit=el=>{const u=userById(el.dataset.v);openModal(`<form class="dlg stack" data-form="userEdit" data-id="${u.id}" novalidate><div class="dh"><h2>Edit details</h2><button type="button" class="iconbtn" data-act="closeModal" aria-label="Close">${ic('x')}</button></div>
  <div class="grid2"><div class="field"><label for="ue_f">First name</label><input class="inp" id="ue_f" value="${esc(u.first)}"></div><div class="field"><label for="ue_l">Last name</label><input class="inp" id="ue_l" value="${esc(u.last)}"></div></div><div class="grid2"><div class="field"><label for="ue_p">Phone</label><input class="inp" id="ue_p" value="${esc(u.phone)}"></div><div class="field"><label for="ue_e">Email</label><input class="inp" id="ue_e" value="${esc(u.email)}"></div></div>
  <div class="note">${ic('log')}<span>Edits are recorded in the audit log with your role.</span></div><button class="btn" type="submit">Save</button></form>`)};
FORMS.userEdit=f=>{const u=userById(f.dataset.id);if(!$('#ue_f').value.trim())return toast('First name is required.','bad');u.first=$('#ue_f').value.trim();u.last=$('#ue_l').value.trim();u.phone=$('#ue_p').value.trim();u.email=$('#ue_e').value.trim();A_aud(['User details edited',fullName(u)]);closeModal();render();toast('Details saved.')};

/* teams */
function leadIssues(t){const m=[];if(!t.lead)m.push('Team Lead');if(!t.asst)m.push('Assistant Team Lead');return m}
function aTeams(){
  const teams=D.teams.filter(t=>!R().team||t.id===R().team);
  const workers=D.users.filter(u=>u.status==='worker');
  return `${ahead('Teams & sub-units','Registration dropdowns update the moment you change these.')}
  ${R().leads?`<div class="row"><button class="btn" data-act="teamNew">${ic('plus','sm')}Add team</button></div>`:''}
  ${teams.map(t=>{const mem=D.users.filter(u=>u.team===t.id),ap=D.apps.filter(a=>a.team===t.id),iss=leadIssues(t);
  return `<section class="card stack"><div class="row between"><div><div class="row"><h3>${esc(t.name)}</h3>${t.active?pill('Active','ok'):pill('Inactive')}</div><div class="small muted">${mem.length} members · ${ap.length} applications</div></div>${R().leads?`<div class="row"><button class="btn ghost sm" data-act="teamRename" data-v="${t.id}">${ic('edit','sm')}Rename</button><button class="btn ghost sm" data-act="teamToggle" data-v="${t.id}">${t.active?'Deactivate':'Activate'}</button></div>`:''}</div>
  <div class="grid2"><div class="field"><label class="tiny muted" for="tl_${t.id}">Team Lead</label><select class="inp" id="tl_${t.id}" data-act-change="setLead" data-t="${t.id}" data-k="lead" ${R().leads?'':'disabled'}>${optSel(workers.map(u=>[u.id,fullName(u)]),t.lead||'','Not assigned')}</select></div>
  <div class="field"><label class="tiny muted" for="ta_${t.id}">Assistant Team Lead</label><select class="inp" id="ta_${t.id}" data-act-change="setLead" data-t="${t.id}" data-k="asst" ${R().leads?'':'disabled'}>${optSel(workers.map(u=>[u.id,fullName(u)]),t.asst||'','Not assigned')}</select></div></div>
  ${iss.length?`<div class="note warn">${ic('alert')}<span>Incomplete leadership: no ${esc(iss.join(' or '))}. Applications still save and notify whoever is assigned plus the central dashboard.</span></div>`:`<div class="note ok">${ic('check')}<span>Applications notify ${esc(fullName(userById(t.lead)))}, ${esc(fullName(userById(t.asst)))} and the central dashboard.</span></div>`}
  <div><div class="lbl" style="margin-bottom:8px">Sub-units</div><div class="stack s8">${t.subs.map(s=>`<div class="row between" style="padding:8px 12px;border:1px solid var(--line);border-radius:10px"><span>${esc(s.name)} ${s.active?'':pill('Inactive')}</span><span class="row"><button class="btn ghost sm" data-act="subRename" data-t="${t.id}" data-v="${s.id}">Rename</button><button class="btn ghost sm" data-act="subToggle" data-t="${t.id}" data-v="${s.id}">${s.active?'Deactivate':'Activate'}</button></span></div>`).join('')}</div>
  <form class="row nw" style="margin-top:10px" data-form="subAdd" data-t="${t.id}"><input class="inp" id="sa_${t.id}" placeholder="New sub-unit name" aria-label="New sub-unit name"><button class="btn soft" type="submit">${ic('plus','sm')}Add</button></form></div></section>`}).join('')}`;
}
A.setLead=el=>{const t=teamById(el.dataset.t);t[el.dataset.k]=el.value||null;A_aud(['Team leadership assigned',`${t.name}: ${el.dataset.k==='lead'?'Team Lead':'Assistant Team Lead'} ${el.value?fullName(userById(el.value)):'cleared'}.`]);
  if(!leadIssues(t).length)D.adminAlerts=D.adminAlerts.filter(a=>!a.title.startsWith(t.name+' has incomplete'));render();toast('Leadership updated. Future applications use this assignment.')};
A.teamNew=()=>openModal(`<form class="dlg stack" data-form="teamNew" novalidate><div class="dh"><h2>Add team</h2><button type="button" class="iconbtn" data-act="closeModal" aria-label="Close">${ic('x')}</button></div><div class="field"><label for="tn">Team name</label><input class="inp" id="tn"></div><button class="btn" type="submit">Add team</button></form>`);
FORMS.teamNew=()=>{const n=$('#tn').value.trim();if(!n)return toast('Enter a team name.','bad');D.teams.push({id:'t'+Date.now(),name:n,active:true,lead:null,asst:null,subs:[]});A_aud(['Team added',n]);closeModal();render();toast('Team added. It now appears in registration.')};
A.teamRename=el=>{const t=teamById(el.dataset.v);openModal(`<form class="dlg stack" data-form="teamRename" data-id="${t.id}" novalidate><div class="dh"><h2>Rename team</h2><button type="button" class="iconbtn" data-act="closeModal" aria-label="Close">${ic('x')}</button></div><div class="field"><label for="tn">Team name</label><input class="inp" id="tn" value="${esc(t.name)}"></div><button class="btn" type="submit">Save</button></form>`)};
FORMS.teamRename=f=>{const t=teamById(f.dataset.id),n=$('#tn').value.trim();if(!n)return;A_aud(['Team renamed',`${t.name} → ${n}`]);t.name=n;closeModal();render();toast('Team renamed.')};
A.teamToggle=el=>{const t=teamById(el.dataset.v);t.active=!t.active;A_aud([t.active?'Team activated':'Team deactivated',t.name]);render();toast(t.active?'Team is available in registration again.':'Team hidden from new registrations. Existing records are kept.')};
FORMS.subAdd=f=>{const t=teamById(f.dataset.t),n=$('#sa_'+t.id).value.trim();if(!n)return toast('Enter a sub-unit name.','bad');t.subs.push({id:t.id+'-'+Date.now(),name:n,active:true});A_aud(['Sub-unit added',`${t.name}: ${n}`]);render();toast('Sub-unit added.')};
A.subRename=el=>{const t=teamById(el.dataset.t),s=t.subs.find(x=>x.id===el.dataset.v);openModal(`<form class="dlg stack" data-form="subRename" data-t="${t.id}" data-id="${s.id}" novalidate><div class="dh"><h2>Rename sub-unit</h2><button type="button" class="iconbtn" data-act="closeModal" aria-label="Close">${ic('x')}</button></div><div class="field"><label for="sn">Sub-unit name</label><input class="inp" id="sn" value="${esc(s.name)}"></div><button class="btn" type="submit">Save</button></form>`)};
FORMS.subRename=f=>{const s=teamById(f.dataset.t).subs.find(x=>x.id===f.dataset.id),n=$('#sn').value.trim();if(!n)return;s.name=n;A_aud(['Sub-unit renamed',n]);closeModal();render();toast('Sub-unit renamed.')};
A.subToggle=el=>{const s=teamById(el.dataset.t).subs.find(x=>x.id===el.dataset.v);s.active=!s.active;A_aud([s.active?'Sub-unit activated':'Sub-unit deactivated',s.name]);render()};

/* branches */
function aBranches(){const tab=S.f.b.tab,y=NOW.getFullYear();
  const bs=b=>{const us=D.users.filter(u=>u.locType==='local'&&u.loc===b.name),ids=new Set(us.map(u=>u.id));return{n:us.length,m:sum(D.txns.filter(t=>ids.has(t.uid)&&isOk(t)&&t.date.getFullYear()===y))}};
  const countries=[...D.users.filter(u=>u.locType==='intl').reduce((m,u)=>m.set(u.loc,(m.get(u.loc)||0)+1),new Map())];
  return `${ahead('Branches','Local branches and official international branches are managed separately.')}
  <div class="tabs" role="tablist"><button class="tab ${tab==='local'?'on':''}" data-act="branchTab" data-v="local">Local branches</button><button class="tab ${tab==='intl'?'on':''}" data-act="branchTab" data-v="intl">International</button></div>
  ${tab==='local'?`<section class="card stack"><form class="row nw" data-form="branchAdd" novalidate><input class="inp" id="bn" placeholder="New local branch name" aria-label="New local branch name"><button class="btn" type="submit">${ic('plus','sm')}Add branch</button></form>
  ${tbl([['Branch'],['Users','r'],['Verified, '+y,'r'],['Branch administrator'],['Status'],['','r']],D.branches.map(b=>{const s=bs(b);return `<tr>${td('Branch',`<b>${esc(b.name)}</b>`)}${td('Users',s.n,'r num')}${td('Verified',naira(s.m),'r num')}${td('Admin',esc(b.admin)||'<span class="muted">Not assigned</span>')}${td('Status',b.active?pill('Active','ok'):pill('Inactive'))}${td('',`<button class="btn ghost sm" data-act="branchEdit" data-v="${b.id}">Edit</button> <button class="btn ghost sm" data-act="branchToggle" data-v="${b.id}">${b.active?'Deactivate':'Activate'}</button>`,'r')}</tr>`}))}</section>`
  :`<div class="note">${ic('globe')}<span>Members pick their country from a full list of ${COUNTRIES.length} countries. That records where they live. A country only becomes an official Doxa branch when you add it here.</span></div>
  <section class="card stack"><h3>Official international branches</h3><form class="grid3" data-form="intlAdd" novalidate style="align-items:end"><div class="field"><label class="tiny muted" for="ic_country">Country</label><select class="inp" id="ic_country">${optSel(COUNTRIES,'','Select country')}</select></div><div class="field"><label class="tiny muted" for="ic_name">Branch location</label><input class="inp" id="ic_name" placeholder="e.g. city or branch name"></div><button class="btn" type="submit">${ic('plus','sm')}Add branch</button></form>
  ${tbl([['Country'],['Branch'],['Users','r'],['Status'],['','r']],D.intl.map(b=>`<tr>${td('Country',esc(b.country))}${td('Branch',`<b>${esc(b.name)}</b>`)}${td('Users',D.users.filter(u=>u.locType==='intl'&&u.loc===b.country).length,'r num')}${td('Status',b.active?pill('Active','ok'):pill('Inactive'))}${td('',`<button class="btn ghost sm" data-act="intlToggle" data-v="${b.id}">${b.active?'Deactivate':'Activate'}</button>`,'r')}</tr>`),'No official international branches yet.')}</section>
  <section class="card stack"><h3>Members by country of residence</h3>${tbl([['Country'],['Members','r'],['Official branch']],countries.map(c=>`<tr>${td('Country',esc(c[0]))}${td('Members',c[1],'r num')}${td('Official branch',intlFor(c[0])?esc(intlFor(c[0]).name):'<span class="muted">None</span>')}</tr>`),'No international members yet.')}</section>`}`;
}
A.branchTab=el=>{S.f.b.tab=el.dataset.v;render()};
FORMS.branchAdd=()=>{const n=$('#bn').value.trim();if(!n)return toast('Enter a branch name.','bad');if(D.branches.some(b=>b.name.toLowerCase()===n.toLowerCase()))return toast('That branch already exists.','bad');D.branches.push({id:'b'+Date.now(),name:n,active:true,admin:''});A_aud(['Branch added',n]);render();toast(n+' added. It now appears in registration with no code change.')};
A.branchToggle=el=>{const b=D.branches.find(x=>x.id===el.dataset.v);b.active=!b.active;A_aud([b.active?'Branch activated':'Branch deactivated',b.name]);render();toast(b.active?'Branch is selectable again.':'Branch hidden from registration. Existing users keep it.')};
A.branchEdit=el=>{const b=D.branches.find(x=>x.id===el.dataset.v);openModal(`<form class="dlg stack" data-form="branchEdit" data-id="${b.id}" novalidate><div class="dh"><h2>Edit branch</h2><button type="button" class="iconbtn" data-act="closeModal" aria-label="Close">${ic('x')}</button></div><div class="field"><label for="be_n">Branch name</label><input class="inp" id="be_n" value="${esc(b.name)}"></div><div class="field"><label for="be_a">Branch administrator</label><select class="inp" id="be_a">${optSel(D.users.map(u=>fullName(u)),b.admin,'Not assigned')}</select></div><button class="btn" type="submit">Save</button></form>`)};
FORMS.branchEdit=f=>{const b=D.branches.find(x=>x.id===f.dataset.id),n=$('#be_n').value.trim();if(!n)return;const old=b.name;D.users.forEach(u=>{if(u.locType==='local'&&u.loc===old)u.loc=n});b.name=n;b.admin=$('#be_a').value;A_aud(['Branch edited',`${old} → ${n}; administrator ${b.admin||'none'}`]);closeModal();render();toast('Branch saved.')};
FORMS.intlAdd=()=>{const c=$('#ic_country').value,n=$('#ic_name').value.trim();if(!c||!n)return toast('Choose a country and enter the branch location.','bad');D.intl.push({id:'i'+Date.now(),country:c,name:n,active:true});A_aud(['International branch added',`${n}, ${c}`]);render();toast('Official international branch added.')};
A.intlToggle=el=>{const b=D.intl.find(x=>x.id===el.dataset.v);b.active=!b.active;A_aud([b.active?'International branch activated':'International branch deactivated',b.name]);render()};

/* categories */
function aCategories(){
  return `${ahead('Partnership categories','Inactive categories stay on historical records but cannot receive new gifts.')}
  <div class="row"><button class="btn" data-act="catEdit">${ic('plus','sm')}New category</button></div>
  <div class="note warn">${ic('alert')}<span>Only General Partnership is confirmed. The other categories are samples to show multi-category giving.</span></div>
  ${tbl([['Category'],['Description'],['Minimum'],['Linked project'],['Status'],['','r']],D.cats.map(c=>`<tr>${td('Category',`<b>${esc(c.name)}</b> ${c.sample?pill('Sample','blue'):''}`)}${td('Description',`<span class="small muted">${esc(c.desc)}</span>`)}${td('Minimum',c.min?naira(c.min):'<span class="muted">Default</span>','num')}${td('Project',c.project?esc((D.projects.find(p=>p.id===c.project)||{}).title||''):'<span class="muted">None</span>')}${td('Status',c.active?pill('Active','ok'):pill('Inactive'))}${td('',`<button class="btn ghost sm" data-act="catEdit" data-v="${c.id}">Edit</button> <button class="btn ghost sm" data-act="catToggle" data-v="${c.id}">${c.active?'Deactivate':'Activate'}</button>`,'r')}</tr>`))}`;
}
A.catEdit=el=>{const c=D.cats.find(x=>x.id===el.dataset.v)||{name:'',desc:'',min:0,project:'',active:true};
  openModal(`<form class="dlg stack" data-form="catSave" data-id="${c.id||''}" novalidate><div class="dh"><h2>${c.id?'Edit category':'New category'}</h2><button type="button" class="iconbtn" data-act="closeModal" aria-label="Close">${ic('x')}</button></div>
  <div class="field"><label for="ca_n">Name</label><input class="inp" id="ca_n" value="${esc(c.name)}"></div><div class="field"><label for="ca_d">Description</label><textarea class="inp" id="ca_d" style="min-height:80px">${esc(c.desc)}</textarea></div>
  <div class="grid2"><div class="field"><label for="ca_m">Minimum amount <span class="opt">(optional)</span></label><div class="money"><b>₦</b><input class="inp" id="ca_m" inputmode="numeric" data-fmt="money" value="${fmtNum(c.min)}"></div></div><div class="field"><label for="ca_p">Linked project <span class="opt">(optional)</span></label><select class="inp" id="ca_p">${optSel(D.projects.map(p=>[p.id,p.title]),c.project,'None')}</select></div></div>
  <label class="switch"><input type="checkbox" id="ca_a" ${c.active?'checked':''}><span class="trk"></span><span><b>Available for new gifts</b></span></label><div id="caErr"></div><button class="btn" type="submit">Save category</button></form>`)};
FORMS.catSave=f=>{const n=$('#ca_n').value.trim();if(!n){$('#caErr').innerHTML=`<div class="errmsg">${ic('alert','sm')}Enter a category name.</div>`;return}
  const id=f.dataset.id,c=id?catById(id):{id:'c'+Date.now(),sample:false};c.name=n;c.desc=$('#ca_d').value.trim();c.min=num($('#ca_m').value);c.project=$('#ca_p').value;c.active=$('#ca_a').checked;if(!id)D.cats.push(c);
  A_aud([id?'Category edited':'Category created',n]);closeModal();render();toast('Category saved.')};
A.catToggle=el=>{const c=catById(el.dataset.v);c.active=!c.active;A_aud([c.active?'Category activated':'Category deactivated',c.name]);render();toast(c.active?'Category is open for gifts.':'Category closed to new gifts. History is kept.')};

/* transactions */
function filterTx(){const f=S.f.t,q=(f.q||'').toLowerCase();return scopedTxns().filter(t=>{const u=userById(t.uid);return(!q||fullName(u).toLowerCase().includes(q)||t.ref.toLowerCase().includes(q))&&(!f.status||t.status===f.status)&&(!f.cat||t.cat===f.cat)&&(!f.branch||uBranch(u)===f.branch||u.loc===f.branch)&&(f.month===''||f.month==null||t.date.getMonth()===+f.month)&&(!f.year||t.date.getFullYear()===+f.year)}).sort((a,b)=>b.date-a.date)}
function aTransactions(){const f=S.f.t,list=filterTx(),ok=list.filter(isOk);
  return `${ahead('Transactions',`${list.length} shown · ${naira(sum(ok))} verified`)}
  <div class="row"><button class="btn ghost" data-act="exportCsv">${ic('download','sm')}Export CSV</button><button class="btn ghost" data-act="exportXlsx">${ic('download','sm')}Export Excel</button>${R().offline?`<button class="btn right" data-act="offlineNew">${ic('plus','sm')}Record offline contribution</button>`:''}</div>
  <section class="card stack"><div class="field"><label class="tiny muted" for="tq">Search by contributor or reference</label><input class="inp" id="tq" data-bind="f.t.q" data-render="1" value="${esc(f.q)}" placeholder="Search"></div>
  <div class="grid4">${sel('f.t.status',['Pending','Successful','Failed','Cancelled','Refunded'],'All','Status')}${sel('f.t.cat',D.cats.map(c=>[c.id,c.name]),'All','Category')}${sel('f.t.branch',[...D.branches.map(b=>b.name),'International'],'All','Branch')}${sel('f.t.month',MONTHS.map((m,i)=>[i,m]),'All months','Month')}${sel('f.t.year',[2025,2026],'All years','Year')}</div></section>
  ${tbl([['Reference'],['Contributor'],['Date'],['Category'],['Amount','r'],['Method'],['Status'],['','r']],list.slice(0,60).map(t=>{const u=userById(t.uid);return `<tr>${td('Reference',`<span class="num small">${esc(t.ref)}</span>`)}${td('Contributor',esc(fullName(u))+`<div class="tiny muted">${esc(uBranch(u))}</div>`)}${td('Date',fmtDate(t.date))}${td('Category',esc(catById(t.cat).name))}${td('Amount',naira(t.amount),'r num')}${td('Method',esc(t.method)+(t.channel==='offline'?' '+pill('Offline'):''))}${td('Status',statusPill(t.status))}${td('',`<button class="btn ghost sm" data-act="txOpen" data-v="${t.id}">Details</button>`,'r')}</tr>`}),'No transactions match these filters.')}
  ${list.length>60?`<p class="small muted">Showing the first 60 of ${list.length}. Use filters to narrow down.</p>`:''}`;
}
A.exportCsv=()=>toast('Prototype: CSV is generated by the server in the live build.');A.exportXlsx=()=>toast('Prototype: Excel export is generated by the server in the live build.');
A.txOpen=el=>{const t=D.txns.find(x=>x.id===el.dataset.v),u=userById(t.uid);
  openModal(`<div class="dlg stack"><div class="dh"><div><h2 class="num">${naira(t.amount)}</h2>${statusPill(t.status)}</div><button class="iconbtn" data-act="closeModal" aria-label="Close">${ic('x')}</button></div>
  <dl class="kv"><dt>Reference</dt><dd class="num">${esc(t.ref)}</dd><dt>Contributor</dt><dd>${esc(fullName(u))} (@${esc(u.username)})</dd><dt>Branch</dt><dd>${esc(uBranch(u))}${u.locType==='intl'?' · '+esc(u.loc):''}</dd><dt>Date</dt><dd>${fmtDT(t.date)}</dd><dt>Category</dt><dd>${esc(catById(t.cat).name)}</dd><dt>Method</dt><dd>${esc(t.method)} (${t.channel})</dd><dt>Receipt</dt><dd class="num">${esc(t.receipt)||'Not issued'}</dd></dl>
  <div id="gwResult"></div>
  <div class="note">${ic('lock')}<span>${isOk(t)?'Verified amounts are locked. A correction needs an authorised role and is written to the audit log.':'Only the payment gateway can mark this as successful.'}</span></div>
  <button class="btn" data-act="txVerify" data-v="${t.id}">${ic('shield','sm')}Verify with gateway</button></div>`)};
A.txVerify=el=>{const t=D.txns.find(x=>x.id===el.dataset.v);A_aud(['Gateway verification',`Checked ${t.ref} against ${D.settings.gateway==='paystack'?'Paystack':'Flutterwave'}.`]);
  $('#gwResult').innerHTML=`<div class="note ${isOk(t)?'ok':'warn'}">${ic(isOk(t)?'check':'alert')}<span>${t.channel==='offline'?'Offline contribution. Confirmed by a financial administrator against the bank statement.':isOk(t)?'Gateway confirms this payment. Amount and reference match.':'Gateway reports this payment as '+t.status.toLowerCase()+'. It is not counted.'}</span></div>`};
A.offlineNew=()=>openModal(`<form class="dlg stack" data-form="offline" novalidate><div class="dh"><h2>Record offline contribution</h2><button type="button" class="iconbtn" data-act="closeModal" aria-label="Close">${ic('x')}</button></div>
  <div class="field"><label for="of_u">Contributor</label><select class="inp" id="of_u">${optSel(D.users.map(u=>[u.id,fullName(u)+' (@'+u.username+')']),'','Select contributor')}</select></div>
  <div class="grid2"><div class="field"><label for="of_a">Amount</label><div class="money"><b>₦</b><input class="inp" id="of_a" inputmode="numeric" data-fmt="money"></div></div><div class="field"><label for="of_c">Category</label><select class="inp" id="of_c">${optSel(D.cats.filter(c=>c.active).map(c=>[c.id,c.name]),'gen')}</select></div></div>
  <div class="grid2"><div class="field"><label for="of_m">Channel</label><select class="inp" id="of_m">${optSel(['Bank transfer','Cash deposit'],'')}</select></div><div class="field"><label for="of_r">Bank reference</label><input class="inp" id="of_r"></div></div>
  <div class="field"><label for="of_f">Supporting evidence <span class="opt">(optional)</span></label><input class="inp" id="of_f" type="file" accept="image/*,application/pdf"></div>
  <label class="chk"><input type="checkbox" id="of_ok"><span>I have independently confirmed that the funds were received.</span></label><div id="ofErr"></div><button class="btn" type="submit">Record as verified</button></form>`);
FORMS.offline=()=>{const uid=$('#of_u').value,a=num($('#of_a').value),err=m=>$('#ofErr').innerHTML=`<div class="errmsg">${ic('alert','sm')}${m}</div>`;
  if(!uid)return err('Choose the contributor.');if(a<1)return err('Enter the amount received.');if(!$('#of_r').value.trim())return err('Enter the bank reference.');if(!$('#of_ok').checked)return err('Confirm that you verified receipt of the funds.');
  const t={id:'t'+Date.now(),ref:mkRef(NOW),uid,cat:$('#of_c').value,amount:a,method:$('#of_m').value,status:'Successful',date:new Date(NOW),receipt:nextReceipt(),channel:'offline'};D.txns.unshift(t);
  A_aud(['Offline contribution recorded',`${naira(a)} for ${fullName(userById(uid))}. Bank ref ${$('#of_r').value.trim()}.`]);notify(uid,'Payment received',`Your ${naira(a)} partnership was recorded. Receipt ${t.receipt} issued.`);closeModal();render();toast('Recorded and receipt issued. The audit log has the entry.')};

/* reports */
function aReports(){const f=S.f.r,y=NOW.getFullYear(),m=NOW.getMonth();
  let ok=scopedTxns().filter(isOk);
  if(f.range==='month')ok=ok.filter(t=>t.date.getFullYear()===y&&t.date.getMonth()===m);else if(f.range==='quarter')ok=ok.filter(t=>t.date.getFullYear()===y&&Math.floor(t.date.getMonth()/3)===Math.floor(m/3));else if(f.range==='ytd')ok=ok.filter(t=>t.date.getFullYear()===y);
  const mon=d=>{const x=new Date(d);const k=(x.getDay()+6)%7;x.setDate(x.getDate()-k);return x};
  const key=t=>{const u=userById(t.uid),d=t.date;switch(f.group){
    case'day':return[`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,fmtDate(d)];
    case'week':{const w=mon(d);return[`${w.getFullYear()}-${pad(w.getMonth()+1)}-${pad(w.getDate())}`,'Week of '+fmtDate(w)]}
    case'month':return[`${d.getFullYear()}-${pad(d.getMonth()+1)}`,`${MONTHS[d.getMonth()]} ${d.getFullYear()}`];
    case'quarter':return[`${d.getFullYear()}-Q${Math.floor(d.getMonth()/3)+1}`,`Q${Math.floor(d.getMonth()/3)+1} ${d.getFullYear()}`];
    case'year':return[String(d.getFullYear()),String(d.getFullYear())];
    case'contributor':return[u.id,fullName(u)];case'category':return[t.cat,catById(t.cat).name];
    case'team':return[u.team||'-',u.team?teamById(u.team).name:'No team'];case'subunit':return[u.sub||'-',u.sub?teamById(u.team).name.split('(')[0].trim()+' › '+subName(u.team,u.sub):'No sub-unit'];
    case'branch':return[uBranch(u),uBranch(u)];default:return[uCountry(u),uCountry(u)]}};
  const g=new Map();ok.forEach(t=>{const[k,l]=key(t);const r=g.get(k)||{l,n:0,v:0};r.n++;r.v+=t.amount;g.set(k,r)});
  const timeG=['day','week','month','quarter','year'].includes(f.group);
  const rows=[...g.entries()].sort((a,b)=>timeG?a[0].localeCompare(b[0]):b[1].v-a[1].v).map(e=>e[1]);
  const out=scopedUsers().filter(u=>u.monthly).reduce((a,u)=>{const ms=monthStatus(u,y,m);return a+Math.max(0,ms.due-ms.got)},0);
  return `${ahead('Financial reports','Reports count verified money only.')}
  <section class="card stack"><div class="grid3">${sel('f.r.range',[['month','This month'],['quarter','This quarter'],['ytd','This year'],['all','All time']],null,'Period')}${sel('f.r.group',[['day','Daily'],['week','Weekly'],['month','Monthly'],['quarter','Quarterly'],['year','Annual'],['contributor','By contributor'],['category','By category'],['team','By team'],['subunit','By sub-unit'],['branch','By branch'],['country','By country']],null,'Report by')}
  <div class="row" style="align-self:end"><button class="btn ghost sm" data-act="exportCsv">${ic('download','sm')}CSV</button><button class="btn ghost sm" data-act="exportXlsx">${ic('download','sm')}Excel</button></div></div></section>
  <div class="sumgrid"><div class="stat"><span class="l">Received (verified)</span><span class="v">${naira(sum(ok))}</span><span class="s">${ok.length} contributions in this report</span></div><div class="stat"><span class="l">Outstanding commitments, ${MONTHS[m]}</span><span class="v">${naira(out)}</span><span class="s">Not counted as received</span></div></div>
  <section class="card stack">${tbl([['Group'],['Contributions','r'],['Received','r']],rows.map(r=>`<tr>${td('Group',esc(r.l))}${td('Contributions',r.n,'r num')}${td('Received',naira(r.v),'r num')}</tr>`).concat(rows.length?[`<tr style="font-weight:700">${td('Group','Total')}${td('Contributions',ok.length,'r num')}${td('Received',naira(sum(ok)),'r num')}</tr>`]:[]),'No verified contributions in this period.')}</section>`;
}

/* projects */
function aProjects(){
  return `${ahead('Projects','What you publish here appears on every member dashboard.')}
  <div class="row"><button class="btn" data-act="projEdit">${ic('plus','sm')}New project</button></div>
  <div class="pcards">${D.projects.map(p=>`<div class="stack s8">${projCard(p,true)}<div class="row"><button class="btn ghost sm" data-act="projEdit" data-v="${p.id}">Edit</button><button class="btn ghost sm" data-act="projUpdate" data-v="${p.id}">Post update</button>${p.status!=='Completed'?`<button class="btn ghost sm" data-act="projDone" data-v="${p.id}">Mark completed</button>`:''}<button class="btn ghost sm" data-act="projArch" data-v="${p.id}">${p.archived?'Unarchive':'Archive'}</button></div></div>`).join('')}</div>`;
}
A.projEdit=el=>{const p=D.projects.find(x=>x.id===el.dataset.v)||{title:'',desc:'',status:'Ongoing',target:0,raised:0,show:false,banner:null};S.edit={banner:p.banner};
  openModal(`<form class="dlg stack" data-form="projSave" data-id="${p.id||''}" novalidate><div class="dh"><h2>${p.id?'Edit project':'New project'}</h2><button type="button" class="iconbtn" data-act="closeModal" aria-label="Close">${ic('x')}</button></div>
  <div class="field"><label for="pj_t">Title</label><input class="inp" id="pj_t" value="${esc(p.title)}"></div><div class="field"><label for="pj_d">Description</label><textarea class="inp" id="pj_d" style="min-height:90px">${esc(p.desc)}</textarea></div>
  <div class="grid2"><div class="field"><label for="pj_s">Status</label><select class="inp" id="pj_s">${optSel(['Ongoing','Completed'],p.status)}</select></div><div class="field"><label for="pj_b">Banner image <span class="opt">(optional)</span></label><input class="inp" id="pj_b" type="file" accept="image/*" data-photo="banner"></div></div>
  <div class="grid2"><div class="field"><label for="pj_g">Target <span class="opt">(optional)</span></label><div class="money"><b>₦</b><input class="inp" id="pj_g" inputmode="numeric" data-fmt="money" value="${fmtNum(p.target)}"></div></div><div class="field"><label for="pj_r">Amount raised</label><div class="money"><b>₦</b><input class="inp" id="pj_r" inputmode="numeric" data-fmt="money" value="${fmtNum(p.raised)}"></div></div></div>
  <label class="switch"><input type="checkbox" id="pj_sh" ${p.show?'checked':''}><span class="trk"></span><span><b>Show target and amount raised to members</b><span class="hint" style="display:block">Off by default. Publish figures only when the church chooses to.</span></span></label><div id="pjErr"></div><button class="btn" type="submit">Save project</button></form>`)};
FORMS.projSave=f=>{const t=$('#pj_t').value.trim();if(!t){$('#pjErr').innerHTML=`<div class="errmsg">${ic('alert','sm')}Enter a title.</div>`;return}
  const id=f.dataset.id,p=id?D.projects.find(x=>x.id===id):{id:'p'+Date.now(),archived:false,hue:D.projects.length,updates:[],sample:false};
  Object.assign(p,{title:t,desc:$('#pj_d').value.trim(),status:$('#pj_s').value,target:num($('#pj_g').value),raised:num($('#pj_r').value),show:$('#pj_sh').checked,banner:S.edit.banner||p.banner||null});if(!id)D.projects.unshift(p);
  A_aud([id?'Project edited':'Project created',t]);closeModal();render();toast('Project saved. Members see it on their dashboard.')};
A.projUpdate=el=>{openModal(`<form class="dlg stack" data-form="projUpdate" data-id="${el.dataset.v}" novalidate><div class="dh"><h2>Post update</h2><button type="button" class="iconbtn" data-act="closeModal" aria-label="Close">${ic('x')}</button></div><div class="field"><label for="pu">Update</label><textarea class="inp" id="pu" placeholder="What has changed?"></textarea></div><button class="btn" type="submit">Publish update</button></form>`)};
FORMS.projUpdate=f=>{const v=$('#pu').value.trim();if(!v)return toast('Write the update first.','bad');const p=D.projects.find(x=>x.id===f.dataset.id);p.updates.unshift({date:new Date(NOW),text:v});A_aud(['Project update',p.title]);closeModal();render();toast('Update published.')};
A.projDone=el=>{const p=D.projects.find(x=>x.id===el.dataset.v);p.status='Completed';A_aud(['Project completed',p.title]);render();toast('Marked as completed.')};
A.projArch=el=>{const p=D.projects.find(x=>x.id===el.dataset.v);p.archived=!p.archived;A_aud([p.archived?'Project archived':'Project restored',p.title]);render();toast(p.archived?'Archived. Hidden from members.':'Restored.')};

/* announcements */
function aAnnouncements(){
  const aud=[['all','All registered users'],['doxites','Doxites'],['worker','Doxite / Workers'],['nonworker','Doxite / Non-Workers'],['non','Non-Doxites'],...D.branches.filter(b=>b.active).map(b=>['branch:'+b.name,'Branch: '+b.name]),...D.teams.map(t=>['team:'+t.id,'Team: '+t.name]),...D.teams.flatMap(t=>t.subs.map(s=>['sub:'+s.id,'Sub-unit: '+t.name.split('(')[0].trim()+' › '+s.name]))];
  return `${ahead('Announcements','Appear in member dashboards. Email is optional.')}
  <div class="cols"><section class="card stack" style="min-width:0"><h3>New announcement</h3><form class="stack" data-form="announce" novalidate><div class="field"><label for="an_a">Send to</label><select class="inp" id="an_a">${optSel(aud,'all')}</select></div><div class="field"><label for="an_t">Title</label><input class="inp" id="an_t"></div><div class="field"><label for="an_b">Message</label><textarea class="inp" id="an_b"></textarea></div>
  <label class="chk"><input type="checkbox" id="an_e" ${D.settings.emailNotif?'checked':''}><span>Also send by email</span></label><div id="anErr"></div><button class="btn" type="submit" style="align-self:flex-start">${ic('megaphone','sm')}Send announcement</button></form></section>
  <section class="card stack" style="min-width:0"><h3>Sent</h3>${D.anns.slice().sort((a,b)=>b.date-a.date).map(a=>`<div class="ann"><div class="row between"><b>${esc(a.title)}</b>${a.sample?pill('Sample'):''}</div><p class="small muted">${esc(a.body)}</p><div class="tiny muted">${fmtDate(a.date)} · ${esc(audLabel(a.aud))}</div></div>`).join('')}</section></div>`;
}
FORMS.announce=()=>{const t=$('#an_t').value.trim(),b=$('#an_b').value.trim();if(!t||!b){$('#anErr').innerHTML=`<div class="errmsg">${ic('alert','sm')}Add a title and a message.</div>`;return}
  const a={id:'n'+Date.now(),title:t,body:b,aud:$('#an_a').value,date:new Date(NOW),sample:false};D.anns.unshift(a);const n=D.users.filter(u=>audienceMatch(a,u)).length;
  if(S.user&&audienceMatch(a,S.user))notify('me',t,b);A_aud(['Announcement sent',`${t} → ${audLabel(a.aud)} (${n} users)${$('#an_e').checked?', with email':''}.`]);render();toast(`Sent to ${n} user${n===1?'':'s'}.`)};

/* applications + follow-up */
function aApplications(){const tab=S.f.a.tab,apps=D.apps.filter(a=>!R().team||a.team===R().team);
  return `${ahead('Applications & follow-up','Leaders and administrators see new applications here without searching.')}
  <div class="tabs" role="tablist"><button class="tab ${tab==='serve'?'on':''}" data-act="appTab" data-v="serve">Serving applications</button>${can('feedback')||S.role==='super'||S.role==='follow'?`<button class="tab ${tab==='join'?'on':''}" data-act="appTab" data-v="join">Interested in joining Doxa</button>`:''}</div>
  ${tab==='serve'||R().team?`<section class="stack">${tbl([['Applicant'],['Contact'],['Location'],['Team'],['Applied'],['Status'],['','r']],apps.map(a=>`<tr>${td('Applicant',`<b>${esc(a.name)}</b><div class="tiny muted">@${esc(a.username)}</div>`)}${td('Contact',`<span class="small">${esc(a.phone)}<br>${esc(a.email)}</span>`)}${td('Location',esc(a.loc))}${td('Team',esc((teamById(a.team)||{name:'Removed team'}).name))}${td('Applied',fmtDT(a.date))}${td('Status',`<select class="inp" style="min-height:38px;min-width:130px" data-act-change="appStatus" data-v="${a.id}" aria-label="Status for ${esc(a.name)}">${optSel(['Pending','Contacted','Accepted','Declined'],a.status)}</select>`)}${td('',`<button class="btn ghost sm" data-act="appOpen" data-v="${a.id}">Details</button>`,'r')}</tr>`),'No serving applications yet.')}</section>`
  :`<section class="stack">${tbl([['Person'],['Contact'],['Location'],['Registered'],['Assigned to'],['Status']],D.interest.map(i=>`<tr>${td('Person',`<b>${esc(i.name)}</b><div class="tiny muted">@${esc(i.username)}</div>`)}${td('Contact',`<span class="small">${esc(i.phone)}<br>${esc(i.email)}</span>`)}${td('Location',esc(i.loc))}${td('Registered',fmtDT(i.date))}${td('Assigned',`<select class="inp" style="min-height:38px;min-width:140px" data-act-change="intAssign" data-v="${i.id}" aria-label="Assign ${esc(i.name)}">${optSel(['Ngozi Eze','Tunde Bakare'],i.assignee,'Unassigned')}</select>`)}${td('Status',`<select class="inp" style="min-height:38px;min-width:130px" data-act-change="intStatus" data-v="${i.id}" aria-label="Status for ${esc(i.name)}">${optSel(['New','Contacted','Followed up','Closed'],i.status)}</select>`)}</tr>`),'No follow-up records yet.')}</section>`}`;
}
A.appTab=el=>{S.f.a.tab=el.dataset.v;render()};
A.appStatus=el=>{const a=D.apps.find(x=>x.id===el.dataset.v);a.status=el.value;A_aud(['Application status',`${a.name} → ${a.status}`]);notify(a.uid,'Application update',`Your application to ${teamById(a.team).name} is now ${a.status}.`);render();toast('Status updated. The applicant is notified.')};
A.intStatus=el=>{const i=D.interest.find(x=>x.id===el.dataset.v);i.status=el.value;A_aud(['Follow-up status',`${i.name} → ${i.status}`]);render();toast('Follow-up updated.')};
A.intAssign=el=>{const i=D.interest.find(x=>x.id===el.dataset.v);i.assignee=el.value;A_aud(['Follow-up assigned',`${i.name} → ${i.assignee||'unassigned'}`]);render();toast('Assigned.')};
A.appOpen=el=>{const a=D.apps.find(x=>x.id===el.dataset.v),t=teamById(a.team),l=t.lead&&userById(t.lead),as=t.asst&&userById(t.asst);
  openModal(`<div class="dlg stack"><div class="dh"><h2>Application details</h2><button class="iconbtn" data-act="closeModal" aria-label="Close">${ic('x')}</button></div><dl class="kv"><dt>Full name</dt><dd>${esc(a.name)}</dd><dt>Username</dt><dd>@${esc(a.username)}</dd><dt>Phone</dt><dd>${esc(a.phone)}</dd><dt>Email</dt><dd>${esc(a.email)}</dd><dt>Location</dt><dd>${esc(a.loc)}</dd><dt>Team</dt><dd>${esc(t.name)}</dd><dt>Applied</dt><dd>${fmtDT(a.date)}</dd><dt>Status</dt><dd>${esc(a.status)}</dd></dl>
  <div class="card soft stack s8 small"><b>Notified automatically</b><div class="row nw">${ic(l?'check':'alert','sm')}<span>${l?'Team Lead: '+esc(fullName(l)):'No Team Lead assigned'}</span></div><div class="row nw">${ic(as?'check':'alert','sm')}<span>${as?'Assistant Team Lead: '+esc(fullName(as)):'No Assistant Team Lead assigned'}</span></div><div class="row nw">${ic('check','sm')}<span>Central administrative dashboard</span></div></div></div>`)};

function aFeedback(){
  return `${ahead('Feedback','Messages from the Contact & Support page.')}<section class="stack">${D.feedback.map(f=>`<article class="card stack s8"><div class="row between"><div><b>${esc(f.subject)}</b><div class="tiny muted">${esc(f.name)} · ${esc(f.email)} · ${fmtDT(f.date)}</div></div><select class="inp" style="min-height:38px;width:auto" data-act-change="fbStatus" data-v="${f.id}" aria-label="Status for ${esc(f.subject)}">${optSel(['New','Reviewed','Resolved'],f.status)}</select></div>${f.topic?`<div>${pill(f.topic,'blue')}</div>`:''}<p class="small">${esc(f.message)}</p></article>`).join('')||'<div class="empty">No feedback yet.</div>'}</section>`;
}
A.fbStatus=el=>{const f=D.feedback.find(x=>x.id===el.dataset.v);f.status=el.value;A_aud(['Feedback status',`${f.subject} → ${f.status}`]);render()};

function aAudit(){return `${ahead('Audit log','Every sensitive financial or account action is recorded here.')}${tbl([['When'],['Who'],['Action'],['Detail']],D.audit.map(a=>`<tr>${td('When',`<span class="small num">${fmtDT(a.date)}</span>`)}${td('Who',esc(a.actor))}${td('Action',`<b>${esc(a.action)}</b>`)}${td('Detail',`<span class="small">${esc(a.detail)}</span>`)}</tr>`))}`}

/* settings + roles */
function aSettings(){const s=D.settings;
  return `${ahead('System settings','Only the Super Administrator can see this page.')}
  <form class="stack s20" data-form="settings" novalidate>
  <section class="card stack"><h3>Church and brand</h3><div class="grid2"><div class="field"><label for="st_c">Church name</label><input class="inp" id="st_c" value="${esc(s.church)}"></div><div class="field"><label for="st_b">Brand colour</label><input class="inp" id="st_b" type="color" value="${esc(s.blue)}" style="padding:4px"></div></div>
  <div class="row nw">${avatar({photo:logo(),first:'D',last:'',middle:''},'lg')}<div class="stack s8"><label class="btn ghost sm" for="st_l">${ic('upload','sm')}Replace logo</label><input id="st_l" type="file" accept="image/*" data-photo="logo" hidden><span class="hint">Used on the sidebar, receipts and sign-in pages. Brand colour codes will be supplied by Doxa.</span></div></div></section>
  <section class="card stack"><h3>Official contact information</h3><div class="grid2"><div class="field"><label for="st_e">Official email</label><input class="inp" id="st_e" value="${esc(s.email)}" placeholder="To be provided"></div><div class="field"><label for="st_p">Official phone</label><input class="inp" id="st_p" value="${esc(s.phone)}" placeholder="To be provided"></div><div class="field"><label for="st_w">Website</label><input class="inp" id="st_w" value="${esc(s.website)}" placeholder="To be provided"></div><div class="field"><label for="st_s">Social media</label><input class="inp" id="st_s" value="${esc(s.social)}" placeholder="To be provided"></div></div></section>
  <section class="card stack"><h3>Payments and partnership rules</h3><div class="grid2"><div class="field"><label for="st_g">Payment gateway</label><select class="inp" id="st_g">${optSel([['paystack','Paystack'],['flutterwave','Flutterwave']],s.gateway)}</select><div class="hint">Subject to church approval. Switching provider does not change records.</div></div><div class="field"><label for="st_k">Gateway secret key</label><input class="inp" id="st_k" value="" placeholder="Stored on the server only" disabled><div class="hint">Secret keys never reach the browser.</div></div>
  <div class="field"><label for="st_m">Minimum partnership amount</label><div class="money"><b>₦</b><input class="inp" id="st_m" inputmode="numeric" data-fmt="money" value="${fmtNum(s.minAmount)}"></div></div><div class="field"><label for="st_cur">Currency</label><select class="inp" id="st_cur"><option>Nigerian Naira (₦)</option><option disabled>More currencies later</option></select></div>
  <div class="field"><label for="st_pr">Monthly accountability period</label><select class="inp" id="st_pr"><option>Calendar month</option></select></div><div class="field"><label for="st_pt">Partial contributions</label><select class="inp" id="st_pt">${optSel([['pending','Stay Pending until the full amount is verified'],['count','Show progress, still Pending']],s.partial)}</select></div></div>
  <div class="field"><label for="st_a">Receipt acknowledgement message</label><textarea class="inp" id="st_a" style="min-height:80px">${esc(s.ack)}</textarea></div></section>
  <section class="card stack"><h3>Notification channels</h3><label class="switch"><input type="checkbox" id="st_n" ${s.emailNotif?'checked':''}><span class="trk"></span><span><b>Email notifications</b></span></label><label class="switch"><input type="checkbox" disabled><span class="trk"></span><span><b>SMS</b><span class="hint" style="display:block">Planned. The channel system is ready for it.</span></span></label><label class="switch"><input type="checkbox" disabled><span class="trk"></span><span><b>WhatsApp</b><span class="hint" style="display:block">Planned.</span></span></label></section>
  <div id="stErr"></div><button class="btn" type="submit" style="align-self:flex-start">Save settings</button></form>`;
}
FORMS.settings=()=>{const s=D.settings;if(!$('#st_c').value.trim()){$('#stErr').innerHTML=`<div class="errmsg">${ic('alert','sm')}Church name is required.</div>`;return}
  s.church=$('#st_c').value.trim();s.blue=$('#st_b').value;s.email=$('#st_e').value.trim();s.phone=$('#st_p').value.trim();s.website=$('#st_w').value.trim();s.social=$('#st_s').value.trim();s.gateway=$('#st_g').value;s.minAmount=Math.max(0,num($('#st_m').value));s.partial=$('#st_pt').value;s.ack=$('#st_a').value.trim()||s.ack;s.emailNotif=$('#st_n').checked;
  const r=document.documentElement.style;r.setProperty('--blue',s.blue);r.setProperty('--blue-d',`color-mix(in srgb,${s.blue} 70%,#000)`);r.setProperty('--blue-l',`color-mix(in srgb,${s.blue} 12%,#fff)`);
  A_aud(['Settings changed','Church, contact, gateway, minimum amount, receipt message or notification settings updated.']);render();toast('Settings saved. Registration and receipts use them straight away.')};
function aRoles(){const mods=NAV.filter(n=>n[0]!=='roles');
  return `${ahead('Roles & permissions','Each administrator sees and does only what their role allows.')}
  <section class="card"><div class="scroll"><table class="tbl"><thead><tr><th>Role</th>${mods.map(m=>`<th style="text-align:center">${m[2].split(' ')[0]}</th>`).join('')}</tr></thead><tbody>${Object.keys(ROLES).map(k=>`<tr><td><b>${esc(ROLES[k].label)}</b></td>${mods.map(m=>`<td style="text-align:center">${ROLES[k].can.includes(m[0])?`<span style="color:var(--ok)">${ic('check','sm')}</span>`:'<span class="muted">·</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>
  <div class="note">${ic('shield')}<span>Branch Administrators see only their branch. Team Administrators see only their team. Use the role switcher in the sidebar to try each one.</span></div>`;
}
