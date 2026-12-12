const A={},FORMS={};
const logo=()=>D.settings.logo||LOGO_EMBLEM;
const toast=(m,k='ok')=>{const el=document.createElement('div');el.className='toast '+k;el.innerHTML=`${ic(k==='bad'?'alert':'check')}<span>${esc(m)}</span>`;$('#toast').appendChild(el);setTimeout(()=>el.remove(),4200)};
const openModal=h=>{const m=$('#modal');m.innerHTML=h;m.classList.add('open');const f=m.querySelector('input:not([type=hidden]),select,textarea,button.btn');if(f)setTimeout(()=>f.focus({preventScroll:true}),30)};
const setModal=h=>{$('#modal').innerHTML=h};
const closeModal=()=>{$('#modal').classList.remove('open');$('#modal').innerHTML=''};
const errHtml=p=>S.errors[p]?`<div class="errmsg">${ic('alert','sm')}${esc(S.errors[p])}</div>`:'';
const fld=(label,path,o={})=>{const e=S.errors[path];const id='f_'+path.replace(/\./g,'_');
  return `<div class="field ${e?'err':''}"><label for="${id}">${label}${o.opt?' <span class="opt">(optional)</span>':''}</label><input class="inp" id="${id}" data-bind="${path}" type="${o.type||'text'}" value="${esc(getp(path))}" placeholder="${esc(o.ph||'')}" autocomplete="${o.ac||'off'}" ${o.attrs||''}>${e?errHtml(path):o.hint?`<div class="hint">${o.hint}</div>`:''}</div>`};
const avatar=(u,c='')=>`<div class="avatar ${c}">${u.photo?`<img src="${u.photo}" alt="">`:esc(initials(fullName(u)))}</div>`;
const pill=(t,c)=>`<span class="pill ${c||''}">${esc(t)}</span>`;
const statusPill=s=>pill(s,STATUS_CLS[s]);
const bellHtml=(admin)=>{const list=admin?D.adminAlerts.slice(0,8):D.notifs.filter(n=>n.uid==='me').slice(0,8);const un=admin?D.adminAlerts.length:list.filter(n=>!n.read).length;
  return `<div style="position:relative"><button class="iconbtn" data-act="bell" aria-label="Notifications" aria-expanded="${S.bell}">${ic('bell')}${un?`<span class="dot">${un}</span>`:''}</button>${S.bell?`<div class="menu" role="dialog" aria-label="Notifications"><div class="row between" style="padding:6px 10px"><b>Notifications</b>${admin?'':'<button class="linkbtn small" data-act="readAll">Mark all read</button>'}</div>${list.length?list.map(n=>`<div class="it ${n.read===false?'unread':''}"><div class="grow"><b class="small">${esc(n.title)}</b><div class="small muted">${esc(n.body)}</div><div class="tiny muted">${fmtDate(n.date)}</div></div></div>`).join(''):'<p class="empty small">Nothing new yet.</p>'}</div>`:''}</div>`};
const phead=(t,s,admin)=>`<div class="pagehead"><div><h1>${t}</h1>${s?`<p>${s}</p>`:''}</div>${bellHtml(admin)}</div>`;

/* ===== landing + auth ===== */
function viewLanding(){
  return `<div class="land">
  <section class="brandpanel">
    <img class="logo" src="${LOGO_FULL}" alt="Doxa Commission Global logo">
    <div class="stack s8"><h1>Doxa Partnership Hub</h1><p class="tag">A platform for giving, accountability and advancing the Gospel.</p></div>
    <p style="max-width:46ch;opacity:.92">Doxa Partnership is a voluntary commitment to advance the Gospel. Set the amount you are comfortable with, give securely, and keep every receipt in one place.</p>
    <div class="bul">
      <div>${ic('card')}<span>Give through a secure payment gateway. No more payment screenshots on WhatsApp.</span></div>
      <div>${ic('records')}<span>See your giving history by month and download an official receipt for each gift.</span></div>
      <div>${ic('shield')}<span>Only verified payments count, so your record and the church's are always the same.</span></div>
    </div>
  </section>
  <section class="authside">
    <div class="authcard">
      <div class="tabs" role="tablist"><button class="tab ${S.authTab!=='register'?'on':''}" role="tab" data-act="authTab" data-v="signin">Sign In</button><button class="tab ${S.authTab==='register'?'on':''}" role="tab" data-act="authTab" data-v="register">Register</button></div>
      ${S.authTab==='register'?viewRegister():S.authTab==='forgot'?viewForgot():viewSignin()}
    </div>
    <p class="tiny muted" style="text-align:center">Prototype with sample data. <button class="linkbtn tiny" data-act="adminPreview">Open the admin dashboard preview</button></p>
  </section></div>`;
}
function viewSignin(){
  return `<form class="pane stack" data-form="signin" novalidate>
    <div><h2>Welcome back</h2><p class="muted">Sign in to give, track and download receipts.</p></div>
    <div class="field ${S.errors.si?'err':''}"><label for="si_id">Username or email</label><input class="inp" id="si_id" autocomplete="username" placeholder="e.g. destiny"></div>
    <div class="field ${S.errors.si?'err':''}"><label for="si_pw">Password</label><div class="pw"><input class="inp" id="si_pw" type="password" autocomplete="current-password"><button type="button" class="linkbtn" data-act="togglePw" data-t="si_pw">Show</button></div>${errHtml('si')}</div>
    <div class="row between"><button type="button" class="linkbtn small" data-act="authTab" data-v="forgot">Forgot password?</button></div>
    <button class="btn block" type="submit">Sign In</button>
    <div class="note">${ic('alert')}<span>Prototype: any username and password opens the sample account (Destiny, Doxite / Worker). Choose Register to try the full sign-up flow.</span></div>
  </form>`;
}
function viewForgot(){
  return `<form class="pane stack" data-form="forgot" novalidate>
    <div><h2>Reset your password</h2><p class="muted">Enter your email and we will send a secure reset link.</p></div>
    ${S.errors.sent?`<div class="note ok">${ic('check')}<span>If an account exists for that email, a reset link is on its way. The link expires in 30 minutes.</span></div>`:''}
    <div class="field"><label for="fg_email">Email address</label><input class="inp" id="fg_email" type="email" autocomplete="email"></div>
    <button class="btn block" type="submit">Send reset link</button>
    <button type="button" class="linkbtn small" data-act="authTab" data-v="signin">Back to sign in</button>
  </form>`;
}
FORMS.signin=f=>{const id=$('#si_id').value.trim(),pw=$('#si_pw').value;
  if(!id||!pw){S.errors={si:'Enter your username or email and your password.'};render();return}
  S.errors={};setMe(demoUser(),true);S.view='app';S.page='home';S.bell=false;render();window.scrollTo(0,0);toast('Signed in as Destiny (sample account).')};
FORMS.forgot=f=>{if(!$('#fg_email').value.trim()){toast('Enter your email address.','bad');return}S.errors={sent:1};render()};

/* ===== registration ===== */
const emailTaken=e=>D.users.some(u=>u.id!=='me'&&u.email.toLowerCase()===e.trim().toLowerCase());
const usernameTaken=n=>['admin','doxa','destiny'].includes(n)||D.users.some(u=>u.id!=='me'&&u.username===n);
const regSteps=()=>{const a=['personal','branch','status'];if(S.reg.status==='worker')a.push('details');a.push('partner');if(S.reg.status==='nonworker')a.push('serve');if(S.reg.status==='non')a.push('join');return a};
const stepNo=n=>({personal:1,branch:2,status:3,details:4,partner:S.reg.status==='worker'?5:4,serve:5,join:5})[n];
const activeCats=()=>D.cats.filter(c=>c.active);
const selCats=()=>activeCats().filter(c=>S.reg.cats[c.id]);
function regShell(n,title,sub,body,foot){
  return `<div class="pane stack s20"><div><div class="steps" aria-hidden="true">${[1,2,3,4,5].map(i=>`<i class="${i<n?'done':i===n?'cur':''}"></i>`).join('')}</div><div class="small muted">Step ${n} of 5</div></div>
  <div><h2>${title}</h2>${sub?`<p class="muted">${sub}</p>`:''}</div>${body}<div class="row between" style="margin-top:4px">${foot}</div></div>`;
}
function viewRegister(){const s=S.step;
  return ({personal:regPersonal,branch:regBranch,status:regStatus,details:regDetails,partner:regPartner,serve:regServe,join:regJoin})[s]();
}
function regPersonal(){const r=S.reg;
  return `<form data-form="reg-personal" novalidate>${regShell(1,'Create your account','Tell us a little about you.',`
    <div class="row nw" style="gap:16px">${avatar({photo:r.photo,first:r.first||'?',last:'',middle:''},'lg')}<div class="stack s8"><div><label class="btn ghost sm" for="photoIn">${ic('upload','sm')}Add a photo</label><input type="file" id="photoIn" accept="image/*" data-photo="reg" hidden></div><span class="hint">Optional. You can add or change it later.</span>${errHtml('photo')}</div></div>
    <div class="grid3">${fld('First name','reg.first',{ac:'given-name'})}${fld('Middle name','reg.middle',{opt:1,ac:'additional-name'})}${fld('Last name','reg.last',{opt:1,ac:'family-name'})}</div>
    <div class="grid2">${fld('Email address','reg.email',{type:'email',ac:'email',ph:'you@example.com'})}${fld('Phone number','reg.phone',{type:'tel',ac:'tel',ph:'0803 000 0000',hint:'Add the country code if you are outside Nigeria.'})}</div>
    ${fld('Preferred username','reg.username',{ac:'username',ph:'e.g. destiny',hint:'3–20 letters, numbers, dots or underscores. Must be unique.'})}
    <div class="grid2">
      <div class="field ${S.errors['reg.pw']?'err':''}"><label for="f_reg_pw">Password</label><div class="pw"><input class="inp" id="f_reg_pw" data-bind="reg.pw" type="password" autocomplete="new-password" value="${esc(r.pw)}"><button type="button" class="linkbtn" data-act="togglePw" data-t="f_reg_pw">Show</button></div><div class="strength" id="pwStr"><i></i><i></i><i></i></div>${S.errors['reg.pw']?errHtml('reg.pw'):'<div class="hint">At least 8 characters with a letter and a number.</div>'}</div>
      <div class="field ${S.errors['reg.pw2']?'err':''}"><label for="f_reg_pw2">Confirm password</label><div class="pw"><input class="inp" id="f_reg_pw2" data-bind="reg.pw2" type="password" autocomplete="new-password" value="${esc(r.pw2)}"><button type="button" class="linkbtn" data-act="togglePw" data-t="f_reg_pw2">Show</button></div>${errHtml('reg.pw2')}</div>
    </div>`,`<span></span><button class="btn" type="submit">Continue${ic('chevR','sm')}</button>`)}</form>`;
}
function validatePersonal(){const r=S.reg,e={};
  if(!r.first.trim())e['reg.first']='Enter your first name.';
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email.trim()))e['reg.email']='Enter a valid email address.';else if(emailTaken(r.email))e['reg.email']='An account with this email already exists. Sign in instead.';
  if(r.phone.replace(/\D/g,'').length<7)e['reg.phone']='Enter your phone number.';
  const un=r.username.trim().toLowerCase();if(!/^[a-z0-9._]{3,20}$/.test(un))e['reg.username']='Use 3–20 letters, numbers, dots or underscores.';else if(usernameTaken(un))e['reg.username']='That username is taken. Try another.';
  if(r.pw.length<8||!/[A-Za-z]/.test(r.pw)||!/\d/.test(r.pw))e['reg.pw']='Use at least 8 characters with a letter and a number.';
  if(!r.pw2||r.pw2!==r.pw)e['reg.pw2']='Passwords do not match.';
  return e}
FORMS['reg-personal']=()=>{const e=validatePersonal();S.errors=e;if(Object.keys(e).length){render();const f=$('.err .inp');if(f)f.focus();return}S.step='branch';render();window.scrollTo(0,0)};

const intlFor=c=>D.intl.find(b=>b.country===c&&b.active);
function regBranch(){const r=S.reg;
  const local=`<div class="field ${S.errors['reg.branch']?'err':''}"><label for="f_reg_branch">Your Doxa branch</label><select class="inp" id="f_reg_branch" data-bind="reg.branch"><option value="">Select a branch</option>${D.branches.filter(b=>b.active).map(b=>`<option ${r.branch===b.name?'selected':''}>${esc(b.name)}</option>`).join('')}</select>${errHtml('reg.branch')}</div>`;
  const intl=`<div class="field ${S.errors['reg.country']?'err':''}"><label for="ctyIn">Country of residence</label><div class="combo"><input class="inp" id="ctyIn" role="combobox" aria-expanded="false" autocomplete="off" placeholder="Start typing a country name" value="${esc(r.countryQ)}"><div class="list" id="ctyList" hidden></div></div>${errHtml('reg.country')}</div>
    ${r.country?`<div class="note ${intlFor(r.country)?'ok':''}">${ic(intlFor(r.country)?'check':'globe')}<span>${intlFor(r.country)?`Doxa has an official branch here: <b>${esc(intlFor(r.country).name)}</b>.`:`Saved as your location of residence. Choosing a country does not make it an official Doxa branch.`}</span></div>`:''}`;
  return `<form data-form="reg-branch" novalidate>${regShell(2,'Select Your Doxa Branch','Where do you belong or live? This applies to everyone, members or not.',`
    <div class="grid2"><button type="button" class="pick ${r.locType==='local'?'on':''}" data-act="locType" data-v="local"><span class="pi">${ic('pin')}</span><span><b>Local</b><span class="d">A Doxa branch in Nigeria</span></span></button>
    <button type="button" class="pick ${r.locType==='intl'?'on':''}" data-act="locType" data-v="intl"><span class="pi">${ic('globe')}</span><span><b>International</b><span class="d">Living or worshipping outside Nigeria</span></span></button></div>
    ${S.errors.loc?`<div class="errmsg">${ic('alert','sm')}${esc(S.errors.loc)}</div>`:''}
    ${r.locType==='local'?local:r.locType==='intl'?intl:''}`,
    `<button type="button" class="btn ghost" data-act="regBack">${ic('chevL','sm')}Back</button><button class="btn" type="submit">Continue${ic('chevR','sm')}</button>`)}</form>`;
}
FORMS['reg-branch']=()=>{const r=S.reg,e={};if(!r.locType)e.loc='Choose Local or International.';else if(r.locType==='local'&&!r.branch)e['reg.branch']='Select your branch.';else if(r.locType==='intl'&&!COUNTRIES.includes(r.country))e['reg.country']='Pick your country from the list.';
  S.errors=e;if(Object.keys(e).length){render();return}S.step='status';render();window.scrollTo(0,0)};

function regStatus(){const r=S.reg;
  const opts=[['worker','Doxite / Worker','A registered member of Doxa who actively serves in a church team.','users'],['nonworker','Doxite / Non-Worker','A member of Doxa who does not currently serve in any church team.','heart'],['non','Non-Doxite','An individual who is not a member of Doxa but wishes to partner with the church.','star']];
  return `<form data-form="reg-status" novalidate>${regShell(3,'What is your relationship with Doxa?','This shapes the next steps. You can still partner whichever you choose.',`
    <div class="stack s8" role="radiogroup">${opts.map(o=>`<button type="button" role="radio" aria-checked="${r.status===o[0]}" class="pick ${r.status===o[0]?'on':''}" data-act="setStatus" data-v="${o[0]}"><span class="pi">${ic(o[3])}</span><span><b>${o[1]}</b><span class="d">${o[2]}</span></span></button>`).join('')}</div>${errHtml('status')}`,
    `<button type="button" class="btn ghost" data-act="regBack">${ic('chevL','sm')}Back</button><button class="btn" type="submit">Continue${ic('chevR','sm')}</button>`)}</form>`;
}
FORMS['reg-status']=()=>{if(!S.reg.status){S.errors={status:'Choose the option that fits you.'};render();return}S.errors={};S.step=S.reg.status==='worker'?'details':'partner';render();window.scrollTo(0,0)};

function regDetails(){const r=S.reg,t=teamById(r.team);
  return `<form data-form="reg-details" novalidate>${regShell(4,'Complete Your Details','Tell us where you serve.',`
    <div class="field ${S.errors['reg.team']?'err':''}"><label for="f_reg_team">Team</label><select class="inp" id="f_reg_team" data-bind="reg.team" data-rerender="1"><option value="">Select your team</option>${D.teams.filter(x=>x.active).map(x=>`<option value="${x.id}" ${r.team===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select>${errHtml('reg.team')}</div>
    <div class="field ${S.errors['reg.sub']?'err':''}"><label for="f_reg_sub">Sub-unit</label><select class="inp" id="f_reg_sub" data-bind="reg.sub" ${t?'':'disabled'}><option value="">${t?'Select your sub-unit':'Choose a team first'}</option>${t?t.subs.filter(s=>s.active).map(s=>`<option value="${s.id}" ${r.sub===s.id?'selected':''}>${esc(s.name)}</option>`).join(''):''}</select>${errHtml('reg.sub')}</div>
    <div class="field ${S.errors['reg.position']?'err':''}"><label for="f_reg_position">Position in team</label><select class="inp" id="f_reg_position" data-bind="reg.position"><option value="">Select your position</option>${D.positions.map(p=>`<option ${r.position===p?'selected':''}>${esc(p)}</option>`).join('')}</select>${errHtml('reg.position')}</div>
    <div class="card soft stack s8"><div class="eyebrow">Review</div><dl class="kv"><dt>Team</dt><dd>${t?esc(t.name):'—'}</dd><dt>Sub-unit</dt><dd>${r.sub?esc(subName(r.team,r.sub)):'—'}</dd><dt>Position</dt><dd>${esc(r.position)||'—'}</dd></dl></div>
    <div class="note">${ic('shield')}<span>An administrator confirms your team and position. Choosing a leadership position does not give you leadership access until it is verified.</span></div>
    <div class="small muted">Team and sub-unit lists shown here are samples. The real lists are managed by administrators.</div>`,
    `<button type="button" class="btn ghost" data-act="regBack">${ic('chevL','sm')}Back</button><button class="btn" type="submit">Next${ic('chevR','sm')}</button>`)}</form>`;
}
FORMS['reg-details']=()=>{const r=S.reg,e={};if(!r.team)e['reg.team']='Select your team.';if(r.team&&!r.sub)e['reg.sub']='Select your sub-unit.';if(!r.position)e['reg.position']='Select your position.';
  S.errors=e;if(Object.keys(e).length){render();return}S.step='partner';render();window.scrollTo(0,0)};

function allocInfo(){const r=S.reg,tot=num(r.amount);const cs=selCats();if(cs.length<2)return'';const used=cs.reduce((a,c)=>a+num(r.alloc[c.id]),0);const left=tot-used;
  return `<div class="note ${left===0&&tot?'ok':'warn'}" id="allocInfo">${ic(left===0&&tot?'check':'alert')}<span>Allocated <b>${naira(used)}</b> of <b>${naira(tot)}</b>${left===0&&tot?'. Fully allocated.':left>0?`. ${naira(left)} left to allocate.`:`. ${naira(-left)} over.`}</span></div>`}
function regPartner(){const r=S.reg,cs=selCats(),multi=cs.length>1,min=D.settings.minAmount;
  return `<form data-form="reg-partner" novalidate>${regShell(stepNo('partner'),'Set Up Your Partnership','Choose an amount that is comfortable for you. It is entirely your decision.',`
    <div class="field ${S.errors['reg.amount']?'err':''}"><label for="f_reg_amount">How much would you like to partner monthly?</label><div class="money"><b>₦</b><input class="inp" id="f_reg_amount" inputmode="numeric" data-bind="reg.amount" data-fmt="money" value="${fmtNum(r.amount)}" placeholder="10,000" autocomplete="off"></div>${S.errors['reg.amount']?errHtml('reg.amount'):`<div class="hint">Minimum ${naira(min)}.</div>`}</div>
    <div class="field ${S.errors['reg.cats']?'err':''}"><span class="lbl">What would you like your partnership to support?</span><div class="stack s8">${activeCats().map(c=>`<label class="chk"><input type="checkbox" data-cat="${c.id}" ${r.cats[c.id]?'checked':''}><span class="grow"><b>${esc(c.name)}</b>${c.sample?' '+pill('Sample','blue'):''}<span class="hint" style="display:block">${esc(c.desc)}</span></span></label>`).join('')}</div>${errHtml('reg.cats')}</div>
    ${multi?`<div class="card soft stack"><div class="row between"><b>Split across categories</b><button type="button" class="btn ghost sm" data-act="splitEven">Split evenly</button></div>${cs.map(c=>`<div class="field ${S.errors['alloc.'+c.id]?'err':''}"><label for="al_${c.id}">${esc(c.name)}</label><div class="money"><b>₦</b><input class="inp" id="al_${c.id}" inputmode="numeric" data-bind="reg.alloc.${c.id}" data-fmt="money" value="${fmtNum(r.alloc[c.id])}" placeholder="0"></div>${errHtml('alloc.'+c.id)}</div>`).join('')}${allocInfo()}${S.errors.alloc?`<div class="errmsg">${ic('alert','sm')}${esc(S.errors.alloc)}</div>`:''}</div>`:''}
    <label class="switch"><input type="checkbox" data-chk="reg.monthly" ${r.monthly?'checked':''}><span class="trk"></span><span><b>Make this a monthly partnership commitment.</b><span class="hint" style="display:block">This records your commitment only. Nothing is charged automatically. You give each month from the Give Partnership page.</span></span></label>`,
    `<button type="button" class="btn ghost" data-act="regBack">${ic('chevL','sm')}Back</button><button class="btn" type="submit">Done</button>`)}</form>`;
}
FORMS['reg-partner']=()=>{const r=S.reg,e={},cs=selCats(),tot=num(r.amount),min=D.settings.minAmount;
  if(tot<min)e['reg.amount']=`Enter at least ${naira(min)}.`;
  if(!cs.length)e['reg.cats']='Select at least one category.';
  if(cs.length>1){cs.forEach(c=>{if(!num(r.alloc[c.id]))e['alloc.'+c.id]='Enter an amount.'});const used=cs.reduce((a,c)=>a+num(r.alloc[c.id]),0);if(used!==tot)e.alloc='The split must add up to '+naira(tot)+'.'}
  S.errors=e;if(Object.keys(e).length){render();const f=$('.err .inp,.err .chk');if(f)f.scrollIntoView({block:'center'});return}
  if(r.status==='worker')finalize();else{S.step=r.status==='nonworker'?'serve':'join';render();window.scrollTo(0,0)}};

function regServe(){const r=S.reg;
  return `<div class="pane stack s20"><div><div class="steps">${[1,2,3,4,5].map(i=>`<i class="${i<5?'done':'cur'}"></i>`).join('')}</div><div class="small muted">Step 5 of 5</div></div>
  <div><h2>Would you like to serve in any team at Doxa?</h2><p class="muted">Serving is optional. You can still partner either way.</p></div>
  <div class="stack s8"><button type="button" class="pick ${r.serve==='yes'?'on':''}" data-act="serveYes"><span class="pi">${ic('heart')}</span><span><b>Yes, I would love to serve.</b></span></button>
  <button type="button" class="pick" data-act="serveNo"><span class="pi">${ic('clock')}</span><span><b>Not at the moment.</b></span></button></div>
  ${r.serve==='yes'?`<div class="stack s8"><span class="lbl">Choose a team</span><div class="grid2">${D.teams.filter(t=>t.active).map(t=>`<button type="button" class="pick ${r.serveTeam===t.id?'on':''}" data-act="serveTeam" data-v="${t.id}"><span class="pi">${ic('users')}</span><span><b>${esc(t.name)}</b></span></button>`).join('')}</div>${errHtml('serve')}
  <div class="note">${ic('mail')}<span>When you submit, the team's Team Lead and Assistant Team Lead are notified automatically, and the application appears on the central dashboard.</span></div></div>`:''}
  <div class="row between"><button type="button" class="btn ghost" data-act="regBack">${ic('chevL','sm')}Back</button>${r.serve==='yes'?`<div class="row"><button type="button" class="btn ghost" data-act="serveSkip">Skip</button><button type="button" class="btn" data-act="serveNext">Next${ic('chevR','sm')}</button></div>`:'<span></span>'}</div></div>`;
}
function regJoin(){
  return `<div class="pane stack s20"><div><div class="steps">${[1,2,3,4,5].map(i=>`<i class="${i<5?'done':'cur'}"></i>`).join('')}</div><div class="small muted">Step 5 of 5</div></div>
  <div><h2>Would you love to become a part of Doxa?</h2><p class="muted">If you say yes, someone from the church will reach out to you in ${esc(S.reg.locType==='local'?S.reg.branch:S.reg.country)}.</p></div>
  <div class="stack s8"><button type="button" class="btn block" data-act="joinYes">Yes</button><button type="button" class="btn ghost block" data-act="joinNo">No</button><button type="button" class="btn ghost block" data-act="joinNo">Skip</button></div>
  <div class="row"><button type="button" class="btn ghost" data-act="regBack">${ic('chevL','sm')}Back</button></div></div>`;
}
function finalize(opts={}){const r=S.reg,cs=selCats(),multi=cs.length>1;
  const u={id:'me',first:r.first.trim(),middle:r.middle.trim(),last:r.last.trim(),username:r.username.trim().toLowerCase(),email:r.email.trim(),phone:r.phone.trim(),photo:r.photo,status:r.status,
    locType:r.locType,loc:r.locType==='local'?r.branch:r.country,team:r.status==='worker'?r.team:null,sub:r.status==='worker'?r.sub:null,position:r.status==='worker'?r.position:null,
    verify:r.status==='worker'?'pending':null,active:true,joined:new Date(NOW),commit:cs.map(c=>({cat:c.id,amount:multi?num(r.alloc[c.id]):num(r.amount)})),monthly:r.monthly,hist:[],emailVerified:false};
  u.hist.push({date:new Date(NOW),text:`Commitment set: ${u.commit.map(c=>`${naira(c.amount)} ${catById(c.cat).name}`).join(', ')}${u.monthly?'':' (not monthly)'}.`});
  setMe(u,false);audit('System','Account created',`${fullName(u)} registered as ${statusLabel[u.status]} (${u.loc}).`);
  if(u.status==='worker')D.adminAlerts.unshift({id:'av'+Date.now(),date:new Date(NOW),title:'Worker details need verification',body:`${fullName(u)} submitted ${teamById(u.team).name}, ${u.position}.`,kind:'info'});
  S.finish=null;
  if(opts.serve)S.finish={kind:'serve',...routeServing(u,opts.serve)};
  if(opts.join){routeInterest(u);S.finish={kind:'join',loc:u.loc}}
  S.reg=newReg();S.step='personal';S.errors={};S.bell=false;
  if(S.finish){S.view='finish'}else{S.view='app';S.page='home';toast('Your account is ready. Welcome to Doxa Partnership Hub.')}
  render();window.scrollTo(0,0);
}
function viewFinish(){const f=S.finish,u=S.user;
  const body=f.kind==='serve'?`<p class="muted">Your interest in <b>${esc(f.team.name)}</b> was saved and the team has been notified.</p>
    <ul class="stack s8" style="list-style:none;padding:0;margin:0">
      <li class="row nw">${ic(f.lead?'check':'alert')}<span>${f.lead?`Team Lead <b>${esc(fullName(f.lead))}</b> notified`:'No Team Lead assigned yet'}</span></li>
      <li class="row nw">${ic(f.asst?'check':'alert')}<span>${f.asst?`Assistant Team Lead <b>${esc(fullName(f.asst))}</b> notified`:'No Assistant Team Lead assigned yet'}</span></li>
      <li class="row nw">${ic('check')}<span>Central administrative dashboard notified</span></li>
      <li class="row nw">${ic('check')}<span>Application recorded with status <b>Pending</b></span></li></ul>
    ${f.missing.length?`<div class="note warn">${ic('alert')}<span>This team is missing a ${esc(f.missing.join(' and '))}. Nothing failed. The central administrator has been alerted to complete the assignment.</span></div>`:''}`
    :`<p class="muted">Thank you. Your interest was saved and the church's follow-up team has been notified for <b>${esc(f.loc)}</b>. Someone will reach out to you.</p>`;
  return `<div class="land" style="grid-template-columns:1fr;max-width:560px;align-content:center"><div class="authcard stack s20 pane"><div class="avatar lg" style="background:var(--ok)">${ic('check','lg')}</div><h2>You're all set, ${esc(u.first)}.</h2>${body}<button class="btn block" data-act="toApp">Go to my dashboard</button></div></div>`;
}
A.toApp=()=>{S.view='app';S.page='home';S.finish=null;render();window.scrollTo(0,0)};

/* ===== member app ===== */
function viewApp(){
  const u=S.user;
  const nav=[['home','home','Home'],['give','gift','Give Partnership'],['records','records','Partnership Records'],['support','help','Contact & Support'],['profile','user','My Profile'],['settings','gear','Settings']];
  const pages={home:pageHome,give:pageGive,records:pageRecords,support:pageSupport,profile:pageProfile,settings:pageSettings};
  return `<div class="top"><button class="iconbtn" data-act="navToggle" aria-label="Open menu">${ic('menu')}</button><img src="${logo()}" alt="" style="width:46px"><b style="font-family:var(--f-head)">Doxa Partnership Hub</b></div>
  <div class="shell"><aside class="side" aria-label="Main navigation"><div class="brand"><img src="${logo()}" alt="Doxa logo"><div><b>Doxa Partnership Hub</b><span class="tiny muted">Member area</span></div></div>
    ${nav.map(n=>`<button class="nav ${S.page===n[0]?'on':''}" data-act="goto" data-v="${n[0]}" ${S.page===n[0]?'aria-current="page"':''}>${ic(n[1])}${n[2]}</button>`).join('')}
    <button class="nav out" data-act="signout">${ic('logout')}Sign Out</button>
    <button class="linkbtn tiny" style="padding:6px 12px;text-align:left" data-act="adminPreview">Preview admin dashboard (prototype)</button></aside>
  <main class="main">${pages[S.page](u)}</main></div><div class="overlay" data-act="navClose"></div>`;
}
A.goto=el=>{S.page=el.dataset.v;S.navOpen=false;S.bell=false;render();window.scrollTo(0,0)};
A.navToggle=()=>{S.navOpen=!S.navOpen;render()};A.navClose=()=>{S.navOpen=false;render()};
A.bell=()=>{S.bell=!S.bell;render()};
A.readAll=()=>{D.notifs.forEach(n=>{if(n.uid==='me')n.read=true});render()};
A.signout=()=>{S.view='landing';S.authTab='signin';S.navOpen=false;S.bell=false;render();window.scrollTo(0,0);toast('You have been signed out.')};

function acctCard(u){const ms=monthStatus(u,NOW.getFullYear(),NOW.getMonth()),mn=`${MONTHS[NOW.getMonth()]} ${NOW.getFullYear()}`;
  let cls='',icon='swap',title='No Commitment',text='You have not set a monthly partnership commitment yet. Set one to track your month at a glance.',cta=`<button class="btn sm" data-act="openUpdate">Set up commitment</button>`;
  if(ms.state==='fulfilled'){cls='ok';icon='check';title='Fulfilled';text=`You completed your ${naira(ms.due)} partnership for ${mn}. Thank you.`;cta=`<button class="btn ghost sm" data-act="goto" data-v="give">Give again</button>`}
  if(ms.state==='pending'){cls='warn';icon='clock';title='Pending';text=`${naira(ms.got)} of ${naira(ms.due)} verified for ${mn}.`;cta=`<button class="btn sm" data-act="goto" data-v="give">Give now</button>`}
  const pct=ms.due?Math.min(100,Math.round(ms.got/ms.due*100)):0;
  return `<section class="card raised"><div class="eyebrow">Monthly accountability · ${mn}</div><div class="acct ${cls}" style="margin-top:12px"><div class="badge">${ic(icon)}</div><div class="stack s8"><div class="row"><h2>${title}</h2>${ms.state!=='none'?`<span class="muted small num">${pct}%</span>`:''}</div><p class="muted">${text}</p>${ms.state!=='none'?`<div class="bar ${cls}" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>`:''}${ms.rows.length>1?`<div class="stack s8 small">${ms.rows.map(r=>`<div class="row between"><span>${esc(catById(r.cat).name)}</span><span class="num ${r.got>=r.amount?'':'muted'}">${naira(Math.min(r.got,r.amount))} of ${naira(r.amount)}</span></div>`).join('')}</div>`:''}<div class="row between"><span class="tiny muted">Only verified payments count. This updates automatically.</span>${cta}</div></div></div></section>`;
}
function projCard(p,admin){
  const bg=p.banner?`background:url(${p.banner}) center/cover`:`background:linear-gradient(135deg,${['#1B6DC1,#0B3A70','#2A8BD8,#1B6DC1','#0F4C8F,#0A2F5C'][p.hue%3]})`;
  const pct=p.show&&p.target?Math.min(100,Math.round(p.raised/p.target*100)):0;
  return `<article class="proj"><div class="ban" style="${bg}"><span style="text-shadow:0 1px 6px rgba(0,0,0,.4)">${ic('briefcase')}</span></div><div class="body"><div class="row between"><h3>${esc(p.title)}</h3></div><div class="pills">${pill(p.status,p.status==='Completed'?'ok':'blue')}${p.sample?pill('Sample'):''}${p.archived?pill('Archived'):''}</div><p class="small muted">${esc(p.desc)}</p>
  ${p.updates[0]?`<div class="small"><b>Latest update</b> · ${fmtDate(p.updates[0].date)}<br><span class="muted">${esc(p.updates[0].text)}</span></div>`:''}
  ${p.show&&p.target?`<div class="stack s8"><div class="bar"><i style="width:${pct}%"></i></div><div class="row between tiny muted num"><span>${naira(p.raised)} raised</span><span>Target ${naira(p.target)}</span></div></div>`:''}</div></article>`;
}
function pageHome(u){
  const tx=userTxns(u.id),ok=tx.filter(isOk),yr=ok.filter(t=>t.date.getFullYear()===NOW.getFullYear()),last=ok[0];
  const cats=[...new Set(u.commit.map(c=>c.cat))].map(c=>catById(c).name),tot=u.commit.reduce((a,c)=>a+c.amount,0);
  const projects=D.projects.filter(p=>!p.archived).sort((a,b)=>(a.status==='Completed')-(b.status==='Completed'));
  const anns=D.anns.filter(a=>audienceMatch(a,u)).sort((a,b)=>b.date-a.date);
  return `${phead(`Welcome, ${esc(u.first)}!`,`${['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][NOW.getDay()]}, ${fmtDate(NOW)}`)}
  ${u.status==='worker'&&u.verify==='pending'?`<div class="note warn">${ic('clock')}<span>Your team and position are waiting for administrator verification. Leadership access is not active until then.</span></div>`:''}
  ${u.emailVerified===false?`<div class="note">${ic('mail')}<span class="grow">Please verify your email. We sent a link to <b>${esc(u.email)}</b>.</span><button class="linkbtn small" data-act="resendVerify">Resend</button></div>`:''}
  <div class="cols"><div class="stack s20" style="min-width:0">${acctCard(u)}
    <div class="sumgrid"><div class="stat"><span class="l">Monthly commitment</span><span class="v">${u.monthly&&tot?naira(tot):'None'}</span><span class="s">${u.monthly&&tot?`${u.commit.length} categor${u.commit.length>1?'ies':'y'}`:'Not set'}</span></div>
    <div class="stat"><span class="l">Total contributions</span><span class="v">${naira(sum(ok))}</span><span class="s">${ok.length} verified</span></div>
    <div class="stat"><span class="l">This year</span><span class="v">${naira(sum(yr))}</span><span class="s">${NOW.getFullYear()}</span></div>
    <div class="stat"><span class="l">Most recent</span><span class="v">${last?naira(last.amount):'None yet'}</span><span class="s">${last?fmtDate(last.date):'Give your first partnership'}</span></div></div>
    <div class="card"><h3>Categories you support</h3><div class="pills" style="margin-top:10px">${cats.length?cats.map(c=>pill(c,'blue')).join(''):'<span class="muted small">None yet.</span>'}</div></div>
    <section class="stack"><h2>Ongoing Projects</h2>${projects.length?`<div class="pcards">${projects.map(p=>projCard(p)).join('')}</div>`:'<div class="empty">No projects are published right now.</div>'}</section></div>
  <div class="stack s20" style="min-width:0"><section class="card stack"><div class="row nw">${avatar(u)}<div class="grow"><h3>${esc(fullName(u))}</h3><div class="muted small">@${esc(u.username)}</div></div></div>
    <div class="pills">${pill(statusLabel[u.status],'blue')}${u.status==='worker'?(u.verify==='verified'?pill('Verified','ok'):pill('Awaiting verification','warn')):''}</div>
    <dl class="kv"><dt>Email</dt><dd>${esc(u.email)}</dd><dt>Phone</dt><dd>${esc(u.phone)}</dd><dt>${u.locType==='local'?'Branch':'Location'}</dt><dd>${esc(u.loc)}${u.locType==='intl'?' (country of residence)':''}</dd>
    ${u.status==='worker'?`<dt>Team</dt><dd>${esc(teamById(u.team).name)}</dd><dt>Sub-unit</dt><dd>${esc(subName(u.team,u.sub))}</dd><dt>Position</dt><dd>${esc(u.position)}</dd>`:''}</dl>
    <button class="btn ghost sm" data-act="goto" data-v="profile">${ic('edit','sm')}Edit profile</button></section>
  <section class="card"><h3>Announcements</h3><div style="margin-top:10px">${anns.length?anns.map(a=>`<div class="ann"><div class="row between"><b>${esc(a.title)}</b>${a.sample?pill('Sample'):''}</div><p class="small muted">${esc(a.body)}</p><div class="tiny muted">${fmtDate(a.date)}</div></div>`).join(''):'<p class="muted small">No announcements right now.</p>'}</div></section></div></div>`;
}
A.resendVerify=()=>toast('Verification email sent again. Check your inbox.');

/* ---- give ---- */
function pageGive(u){
  const act=activeCats(),cur=u.commit.find(c=>c.cat===S.give.cat),tot=u.commit.reduce((a,c)=>a+c.amount,0);
  if(S.give.amount===''&&cur)S.give.amount=String(cur.amount);
  return `${phead('Give Partnership','Your gift is confirmed by the payment gateway before it counts.')}
  <div class="cols"><div class="stack s20" style="min-width:0">
    <section class="card raised stack s20"><div><div class="eyebrow">Monthly Partnership Commitment</div><div style="font-family:var(--f-head);font-weight:800;font-size:2.2rem;margin-top:4px" class="num">${u.monthly&&tot?naira(tot):'Not set'}</div>${u.monthly&&u.commit.length>1?`<div class="small muted">${u.commit.map(c=>`${esc(catById(c.cat).name)} ${naira(c.amount)}`).join(' · ')}</div>`:''}</div>
    <form class="stack" data-form="give" novalidate>
      <div class="field"><label for="g_cat">What is this gift for?</label><select class="inp" id="g_cat" data-act-change="giveCat">${act.map(c=>`<option value="${c.id}" ${S.give.cat===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select><div class="hint">${cur?`Your saved commitment for this category is ${naira(cur.amount)}.`:'You have no saved commitment for this category. Giving here is a one-off gift.'}</div></div>
      <div class="field ${S.give.err?'err':''}"><label for="g_amt">Amount</label><div class="money"><b>₦</b><input class="inp" id="g_amt" inputmode="numeric" data-bind="give.amount" data-fmt="money" value="${fmtNum(S.give.amount)}" autocomplete="off"></div>${S.give.err?`<div class="errmsg">${ic('alert','sm')}${esc(S.give.err)}</div>`:'<div class="hint">You can change this amount for any gift.</div>'}</div>
      <button class="btn block" type="submit" style="min-height:52px;font-size:1.05rem">${ic('gift')}Give Partnership</button></form></section>
    <section class="card row between"><div><h3>Change your commitment</h3><p class="small muted">New amounts apply to future gifts. Past transactions never change.</p></div><button class="btn ghost" data-act="openUpdate">Update Partnership Amount</button></section></div>
  <section class="card stack" style="min-width:0"><h3>Commitment history</h3>${u.hist.length?u.hist.map(h=>`<div class="ann"><div class="small">${esc(h.text)}</div><div class="tiny muted">${fmtDate(h.date)}</div></div>`).join(''):'<p class="muted small">No changes yet.</p>'}</section></div>`;
}
A.giveCat=el=>{S.give.cat=el.value;const c=S.user.commit.find(c=>c.cat===el.value);S.give.amount=c?String(c.amount):'';S.give.err='';render()};
FORMS.give=()=>{const amt=num(S.give.amount),c=catById(S.give.cat),min=Math.max(D.settings.minAmount,c.min||0);
  if(!c||!c.active){S.give.err='Choose an active category.';render();return}
  if(amt<min){S.give.err=`Enter at least ${naira(min)}.`;render();return}
  S.give.err='';const t={id:'t'+Date.now(),ref:mkRef(NOW),uid:'me',cat:c.id,amount:amt,method:'—',status:'Pending',date:new Date(NOW),receipt:null,channel:'online'};
  D.txns.unshift(t);S.pay={id:t.id,step:'choose',method:'Card'};openModal(gatewayHtml());render()};
function gatewayHtml(){const p=S.pay,t=D.txns.find(x=>x.id===p.id),gw=D.settings.gateway==='paystack'?'Paystack':'Flutterwave';
  if(p.step==='choose')return `<div class="dlg"><div class="dh"><div><div class="eyebrow">Secure checkout</div><h2>${gw}</h2></div>${pill('Reference '+t.ref)}</div>
    <div class="note">${ic('alert')}<span><b>Prototype simulation.</b> In the live build this step is the ${gw} hosted checkout. The result is confirmed by the server through a verified webhook, never by this page.</span></div>
    <div style="margin:16px 0"><div class="muted small">You are giving</div><div class="num" style="font-family:var(--f-head);font-weight:800;font-size:2.1rem">${naira(t.amount)}</div><div class="small muted">${esc(catById(t.cat).name)}</div></div>
    <div class="stack s8" role="radiogroup" aria-label="Payment method">${['Card','Bank transfer','USSD'].map(m=>`<button type="button" role="radio" aria-checked="${p.method===m}" class="pick ${p.method===m?'on':''}" data-act="payMethod" data-v="${m}"><span class="pi">${ic(m==='Card'?'card':m==='USSD'?'phone':'building')}</span><span><b>${m}</b></span></button>`).join('')}</div>
    <div class="row between" style="margin-top:18px"><button class="btn ghost" data-act="payCancel">Cancel</button><button class="btn" data-act="payNow">Pay ${naira(t.amount)}</button></div>
    <div style="text-align:center;margin-top:12px"><button class="linkbtn tiny" data-act="payFail">Simulate a failed payment</button></div></div>`;
  if(p.step==='processing')return `<div class="dlg" style="text-align:center"><div class="spin"></div><h3 style="margin-top:18px">Confirming your payment</h3><p class="muted small">Verifying with ${gw} on the server. Please do not close this window.</p></div>`;
  if(p.step==='failed')return `<div class="dlg stack" style="text-align:center"><div class="avatar lg" style="background:var(--bad);margin:0 auto">${ic('x','lg')}</div><h2>Payment not completed</h2><p class="muted">No money was taken and nothing was counted toward your partnership. The attempt is saved as <b>Failed</b> in your records.</p><button class="btn" data-act="payClose">Back to dashboard</button></div>`;
  return `<div class="dlg stack"><div style="text-align:center"><div class="avatar lg" style="background:var(--ok);margin:0 auto">${ic('check','lg')}</div><h2 style="margin-top:12px">Thank you for partnering</h2><p class="muted">${naira(t.amount)} · ${esc(catById(t.cat).name)}</p></div>
    <div class="card soft stack s8 small">${['Payment verified with '+gw,'Transaction recorded against your account','Receipt '+t.receipt+' generated','Monthly status updated','Church financial dashboard updated','Confirmation sent to you'].map(x=>`<div class="row nw">${ic('check','sm')}<span>${esc(x)}</span></div>`).join('')}</div>
    <div class="row"><button class="btn grow" data-act="viewReceipt" data-v="${t.id}">View receipt</button><button class="btn ghost grow" data-act="payClose">Done</button></div></div>`;
}
A.payMethod=el=>{S.pay.method=el.dataset.v;setModal(gatewayHtml())};
A.payCancel=()=>{const t=D.txns.find(x=>x.id===S.pay.id);t.status='Cancelled';S.pay=null;closeModal();render();toast('Payment cancelled. Nothing was charged.','bad')};
A.payFail=()=>{const t=D.txns.find(x=>x.id===S.pay.id);t.status='Failed';t.method=S.pay.method;S.pay.step='failed';setModal(gatewayHtml());render()};
A.payClose=()=>{S.pay=null;closeModal();S.page='home';render();window.scrollTo(0,0)};
A.payNow=()=>{S.pay.step='processing';setModal(gatewayHtml());const id=S.pay.id;setTimeout(()=>{const t=D.txns.find(x=>x.id===id);if(!t||!S.pay||S.pay.id!==id||S.pay.step!=='processing')return;
  t.status='Successful';t.method=S.pay.method;t.receipt=nextReceipt();t.date=new Date(NOW);notify('me','Payment received',`Your ${naira(t.amount)} partnership was verified. Receipt ${t.receipt} issued.`);
  S.pay.step='success';if($('#modal.open'))setModal(gatewayHtml());render()},1700)};

/* update commitment */
A.openUpdate=()=>{const u=S.user,cur=Object.fromEntries(u.commit.map(c=>[c.cat,c.amount]));
  openModal(`<form class="dlg stack" data-form="update" novalidate><div class="dh"><div><h2>Update Partnership Amount</h2><p class="muted small">Your current commitment: <b>${u.monthly&&u.commit.length?u.commit.map(c=>`${naira(c.amount)} ${esc(catById(c.cat).name)}`).join(', '):'none'}</b></p></div><button type="button" class="iconbtn" data-act="closeModal" aria-label="Close">${ic('x')}</button></div>
  ${activeCats().map(c=>`<div class="chk" style="cursor:default;flex-wrap:wrap"><label class="row nw grow" style="cursor:pointer"><input type="checkbox" id="uc_${c.id}" ${cur[c.id]?'checked':''}><b>${esc(c.name)}</b></label><div class="money" style="width:150px"><b>₦</b><input class="inp" id="ua_${c.id}" inputmode="numeric" data-fmt="money" aria-label="${esc(c.name)} amount" value="${fmtNum(cur[c.id])}" placeholder="0"></div></div>`).join('')}
  <label class="switch"><input type="checkbox" id="um_monthly" ${u.monthly||!u.commit.length?'checked':''}><span class="trk"></span><span><b>Make this a monthly partnership commitment.</b><span class="hint" style="display:block">Nothing is charged automatically.</span></span></label>
  <div id="upErr"></div><div class="note">${ic('clock')}<span>The change date is recorded. It applies to future gifts only.</span></div>
  <div class="row between"><button type="button" class="btn ghost" data-act="closeModal">Cancel</button><button class="btn" type="submit">Save new commitment</button></div></form>`)};
FORMS.update=()=>{const u=S.user,list=[];let err='';
  activeCats().forEach(c=>{if($('#uc_'+c.id).checked){const a=num($('#ua_'+c.id).value);const mn=Math.max(D.settings.minAmount,c.min||0);if(a<mn)err=`${c.name}: enter at least ${naira(mn)}.`;list.push({cat:c.id,amount:a})}});
  if(!err&&!list.length)err='Select at least one category.';
  if(err){$('#upErr').innerHTML=`<div class="errmsg">${ic('alert','sm')}${esc(err)}</div>`;return}
  u.commit=list;u.monthly=$('#um_monthly').checked;u.hist.unshift({date:new Date(NOW),text:`Commitment changed to ${list.map(c=>`${naira(c.amount)} ${catById(c.cat).name}`).join(', ')}${u.monthly?'':' (not monthly)'}.`});
  audit(fullName(u),'Commitment updated',u.hist[0].text);S.give.amount='';S.give.cat=list[0].cat;closeModal();render();toast('Commitment updated. It applies to future gifts.')};

/* ---- records + receipts ---- */
function pageRecords(u){
  const all=userTxns(u.id),y=S.rYear,m=S.rMonth;
  const byM=i=>all.filter(t=>t.date.getFullYear()===y&&t.date.getMonth()===i);
  const list=byM(m).sort((a,b)=>b.date-a.date),yrTot=sum(all.filter(t=>isOk(t)&&t.date.getFullYear()===y));
  return `${phead('Partnership Records','Every gift, by month. Only verified payments are counted.')}
  <section class="card stack"><div class="row between"><div class="row"><button class="iconbtn" data-act="yearPrev" aria-label="Previous year">${ic('chevL')}</button><h2 class="num">${y}</h2><button class="iconbtn" data-act="yearNext" aria-label="Next year" ${y>=NOW.getFullYear()?'disabled':''}>${ic('chevR')}</button></div><div class="small muted">Verified in ${y}: <b class="num" style="color:var(--ink)">${naira(yrTot)}</b></div></div>
  <div class="months">${MONTHS.map((mn,i)=>{const t=sum(byM(i).filter(isOk));const fut=y===NOW.getFullYear()&&i>NOW.getMonth();return `<button class="mbtn ${t?'has':''} ${m===i?'on':''}" data-act="pickMonth" data-v="${i}" ${fut?'disabled style="opacity:.45;cursor:not-allowed"':''}><b>${mn.slice(0,3)}</b><small class="num">${t?naira(t):''}</small></button>`}).join('')}</div></section>
  <section class="stack"><h2>${MONTHS[m]} ${y}</h2>${list.length?list.map(t=>recCard(t)).join(''):`<div class="empty">No partnership contribution recorded for this month.</div>`}</section>`;
}
function recCard(t){
  return `<article class="rec"><div class="stack s8" style="min-width:0"><div class="row"><b class="num" style="font-size:1.15rem">${naira(t.amount)}</b>${statusPill(t.status)}</div>
  <dl class="kv" style="grid-template-columns:120px 1fr"><dt>Reference</dt><dd class="num">${esc(t.ref)}</dd><dt>Date</dt><dd>${fmtDT(t.date)}</dd><dt>Category</dt><dd>${esc(catById(t.cat).name)}</dd><dt>Payment method</dt><dd>${esc(t.method)}</dd><dt>Receipt number</dt><dd class="num">${t.receipt?esc(t.receipt):'Issued after verification'}</dd></dl>
  ${isOk(t)?`<div class="acts"><button class="btn soft sm" data-act="viewReceipt" data-v="${t.id}">${ic('eye','sm')}View</button><button class="btn ghost sm" data-act="rcDownload">${ic('download','sm')}Download PDF</button><button class="btn ghost sm" data-act="rcPrint">${ic('print','sm')}Print</button><button class="btn ghost sm" data-act="rcShare" data-v="${t.id}">${ic('share','sm')}Share</button></div>`:`<p class="tiny muted">Receipts are issued for verified payments only.</p>`}</div></article>`;
}
A.yearPrev=()=>{S.rYear--;render()};A.yearNext=()=>{if(S.rYear<NOW.getFullYear()){S.rYear++;render()}};
A.pickMonth=el=>{S.rMonth=+el.dataset.v;render()};
A.rcDownload=()=>toast('Prototype: the PDF is generated by the server in the live build.');
A.rcPrint=()=>toast('Prototype: printing opens from the downloaded PDF in the live build.');
A.rcShare=el=>{const t=D.txns.find(x=>x.id===el.dataset.v);const txt=`Doxa Partnership Hub receipt ${t.receipt}: ${naira(t.amount)} for ${catById(t.cat).name} on ${fmtDate(t.date)}. Ref ${t.ref}.`;
  const done=()=>toast('Receipt details copied. Paste them anywhere to share.');
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(done,()=>toast(txt));else toast(txt)};
A.viewReceipt=el=>{const t=D.txns.find(x=>x.id===el.dataset.v),u=userById(t.uid)||S.user;
  openModal(`<div class="dlg wide"><div class="dh"><h3>Official receipt</h3><button class="iconbtn" data-act="closeModal" aria-label="Close">${ic('x')}</button></div>
  <div class="receipt"><div class="hd"><img src="${logo()}" alt="Doxa logo"><div><div class="eyebrow">${esc(D.settings.church)}</div><h2>Doxa Partnership Hub</h2><div class="small muted">Receipt of Partnership</div></div></div>
  <div class="grid2" style="margin-bottom:14px"><div><div class="tiny muted">Receipt number</div><b class="num">${esc(t.receipt)}</b></div><div><div class="tiny muted">Payment status</div>${pill('Verified','ok')}</div></div>
  <div class="amt">${naira(t.amount)}</div>
  <dl class="kv" style="margin-top:12px"><dt>Contributor</dt><dd>${esc(fullName(u))}</dd><dt>Username</dt><dd>@${esc(u.username)}</dd><dt>Transaction ref</dt><dd class="num">${esc(t.ref)}</dd><dt>Date</dt><dd>${fmtDT(t.date)}</dd><dt>Category</dt><dd>${esc(catById(t.cat).name)}</dd><dt>Payment method</dt><dd>${esc(t.method)}</dd></dl>
  <div class="ack">${esc(D.settings.ack)}</div></div>
  <div class="row" style="margin-top:22px"><button class="btn" data-act="rcDownload">${ic('download','sm')}Download PDF</button><button class="btn ghost" data-act="rcPrint">${ic('print','sm')}Print</button><button class="btn ghost" data-act="rcShare" data-v="${t.id}">${ic('share','sm')}Share</button></div></div>`)};
A.closeModal=()=>{if(S.pay&&S.pay.step==='processing')return;closeModal();if(S.pay){S.pay=null}};

/* ---- support ---- */
function pageSupport(u){
  const topics=['Payment problems','Missing contribution records','Incorrect receipts','Account problems','Questions about partnership categories'];
  const s=D.settings,ph=(v,l)=>v?esc(v):`<span class="muted">${l} (placeholder. Set in Admin › Settings)</span>`;
  return `${phead('Contact & Support','We are here to help with your partnership.')}
  <div class="cols"><div class="stack s20" style="min-width:0">
    <section class="card stack"><h3>Partnership support</h3><p class="small muted">Choose what you need help with and we will prefill the form.</p><div class="pills">${topics.map(t=>`<button class="btn ${S.fb.topic===t?'':'soft'} sm" data-act="fbTopic" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div></section>
    <section class="card"><h3>Send us feedback</h3><form class="stack" data-form="feedback" novalidate style="margin-top:14px">
      <div class="grid2"><div class="field"><label for="fb_name">Full name</label><input class="inp" id="fb_name" value="${esc(fullName(u))}" autocomplete="name"></div><div class="field"><label for="fb_email">Email address</label><input class="inp" id="fb_email" type="email" value="${esc(u.email)}" autocomplete="email"></div></div>
      <div class="field"><label for="fb_subject">Subject</label><input class="inp" id="fb_subject" value="${esc(S.fb.subject)}"></div>
      <div class="field"><label for="fb_msg">Message</label><textarea class="inp" id="fb_msg" placeholder="How can we help?"></textarea></div><div id="fbErr"></div>
      <button class="btn" type="submit" style="align-self:flex-start">Submit Feedback</button></form></section></div>
  <section class="card stack" style="min-width:0"><h3>Official church contact</h3><div class="note warn">${ic('alert')}<span>Placeholders until Doxa supplies the official details.</span></div>
    <dl class="kv" style="grid-template-columns:1fr"><dt>Email</dt><dd>${ph(s.email,'Official email')}</dd><dt>Phone</dt><dd>${ph(s.phone,'Official phone')}</dd><dt>Website</dt><dd>${ph(s.website,'Church website')}</dd><dt>Social media</dt><dd>${ph(s.social,'Official handles')}</dd></dl></section></div>`;
}
A.fbTopic=el=>{S.fb.topic=el.dataset.v;S.fb.subject=el.dataset.v;render();const f=$('#fb_msg');if(f)f.focus()};
FORMS.feedback=()=>{const n=$('#fb_name').value.trim(),e=$('#fb_email').value.trim(),s=$('#fb_subject').value.trim(),m=$('#fb_msg').value.trim();
  if(!n||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)||!s||!m){$('#fbErr').innerHTML=`<div class="errmsg">${ic('alert','sm')}Fill in your name, a valid email, a subject and a message.</div>`;return}
  D.feedback.unshift({id:'f'+Date.now(),name:n,email:e,subject:s,topic:S.fb.topic,message:m,date:new Date(NOW),status:'New'});
  D.adminAlerts.unshift({id:'af'+Date.now(),date:new Date(NOW),title:'New feedback',body:`${n}: ${s}`,kind:'info'});S.fb={subject:'',topic:''};render();toast('Thank you. Your feedback has been sent to the team.')};

/* ---- profile + settings ---- */
function pageProfile(u){
  return `${phead('My Profile','Keep your details up to date.')}
  <div class="cols"><section class="card stack" style="min-width:0"><div class="row nw" style="gap:16px">${avatar(u,'lg')}<div class="stack s8"><div><label class="btn ghost sm" for="photoIn2">${ic('upload','sm')}${u.photo?'Change photo':'Upload photo'}</label><input type="file" id="photoIn2" accept="image/*" data-photo="user" hidden></div><span class="hint">JPG or PNG, shown on your dashboard.</span></div></div>
  <form class="stack" data-form="profile" novalidate><div class="grid3"><div class="field"><label for="pf_first">First name</label><input class="inp" id="pf_first" value="${esc(u.first)}"></div><div class="field"><label for="pf_middle">Middle name <span class="opt">(optional)</span></label><input class="inp" id="pf_middle" value="${esc(u.middle)}"></div><div class="field"><label for="pf_last">Last name <span class="opt">(optional)</span></label><input class="inp" id="pf_last" value="${esc(u.last)}"></div></div>
    <div class="grid2"><div class="field"><label for="pf_phone">Phone number</label><input class="inp" id="pf_phone" value="${esc(u.phone)}"></div><div class="field"><label for="pf_user">Username</label><input class="inp" id="pf_user" value="${esc(u.username)}"></div></div>
    <div class="field"><label for="pf_email">Email address</label><div class="row nw"><input class="inp" id="pf_email" value="${esc(u.email)}" readonly><button type="button" class="btn ghost" data-act="changeEmail">Change</button></div><div class="hint">Changing your email needs a verification link sent to the new address.${u.pendingEmail?` Waiting to verify <b>${esc(u.pendingEmail)}</b>.`:''}</div></div>
    <div id="pfErr"></div><button class="btn" type="submit" style="align-self:flex-start">Save changes</button></form></section>
  <div class="stack s20" style="min-width:0"><section class="card stack"><h3>Church details</h3><dl class="kv" style="grid-template-columns:1fr"><dt>Church status</dt><dd>${statusLabel[u.status]}</dd><dt>${u.locType==='local'?'Doxa branch':'Location'}</dt><dd>${esc(u.loc)}</dd>
    ${u.status==='worker'?`<dt>Team</dt><dd>${esc(teamById(u.team).name)}</dd><dt>Sub-unit</dt><dd>${esc(subName(u.team,u.sub))}</dd><dt>Position</dt><dd>${esc(u.position)} ${u.verify==='verified'?pill('Verified','ok'):pill('Awaiting verification','warn')}</dd>`:''}</dl>
    ${u.status==='worker'?`<button class="btn ghost sm" data-act="reqChange">Request a team or position change</button><p class="tiny muted">Team and position changes are checked by an administrator.</p>`:''}</section>
  <section class="card stack"><h3>Partnership preferences</h3>${u.commit.length?`<dl class="kv" style="grid-template-columns:1fr">${u.commit.map(c=>`<dt>${esc(catById(c.cat).name)}</dt><dd class="num">${naira(c.amount)} ${u.monthly?'monthly':'(not monthly)'}</dd>`).join('')}</dl>`:'<p class="muted small">No commitment set.</p>'}<button class="btn ghost sm" data-act="openUpdate">Update Partnership Amount</button></section></div></div>`;
}
FORMS.profile=()=>{const u=S.user,un=$('#pf_user').value.trim().toLowerCase(),fn=$('#pf_first').value.trim(),ph=$('#pf_phone').value.trim();
  if(!fn||ph.replace(/\D/g,'').length<7){$('#pfErr').innerHTML=`<div class="errmsg">${ic('alert','sm')}First name and a valid phone number are required.</div>`;return}
  if(!/^[a-z0-9._]{3,20}$/.test(un)){$('#pfErr').innerHTML=`<div class="errmsg">${ic('alert','sm')}Username: 3–20 letters, numbers, dots or underscores.</div>`;return}
  if(un!==u.username&&usernameTaken(un)){$('#pfErr').innerHTML=`<div class="errmsg">${ic('alert','sm')}That username is taken.</div>`;return}
  u.first=fn;u.middle=$('#pf_middle').value.trim();u.last=$('#pf_last').value.trim();u.phone=ph;u.username=un;render();toast('Profile saved.')};
A.changeEmail=()=>openModal(`<form class="dlg stack" data-form="email" novalidate><div class="dh"><h2>Change email</h2><button type="button" class="iconbtn" data-act="closeModal" aria-label="Close">${ic('x')}</button></div><div class="field"><label for="ne">New email address</label><input class="inp" id="ne" type="email" autocomplete="email"></div><div id="neErr"></div><p class="small muted">We send a verification link to the new address. Your current email stays active until you confirm.</p><button class="btn" type="submit">Send verification link</button></form>`);
FORMS.email=()=>{const v=$('#ne').value.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)){$('#neErr').innerHTML=`<div class="errmsg">${ic('alert','sm')}Enter a valid email.</div>`;return}
  if(emailTaken(v)){$('#neErr').innerHTML=`<div class="errmsg">${ic('alert','sm')}That email is already in use.</div>`;return}S.user.pendingEmail=v;closeModal();render();toast('Verification link sent to '+v)};
A.reqChange=()=>{D.adminAlerts.unshift({id:'ar'+Date.now(),date:new Date(NOW),title:'Team or position change requested',body:`${fullName(S.user)} asked to change team or position.`,kind:'info'});audit(fullName(S.user),'Change requested','Team/position change request submitted.');toast('Request sent. An administrator will verify any change.')};
function pageSettings(u){
  return `${phead('Settings','Security and notification preferences.')}
  <div class="cols"><section class="card stack" style="min-width:0"><h3>Change password</h3><form class="stack" data-form="password" novalidate>
    <div class="field"><label for="cp_old">Current password</label><input class="inp" id="cp_old" type="password" autocomplete="current-password"></div>
    <div class="grid2"><div class="field"><label for="cp_new">New password</label><input class="inp" id="cp_new" type="password" autocomplete="new-password"></div><div class="field"><label for="cp_new2">Confirm new password</label><input class="inp" id="cp_new2" type="password" autocomplete="new-password"></div></div><div id="cpErr"></div>
    <button class="btn" type="submit" style="align-self:flex-start">Update password</button></form></section>
  <div class="stack s20" style="min-width:0"><section class="card stack"><h3>Notifications</h3><label class="switch"><input type="checkbox" checked disabled><span class="trk"></span><span><b>In-app notifications</b><span class="hint" style="display:block">Always on.</span></span></label>
    <label class="switch"><input type="checkbox" data-chk="user.mailPref" ${u.mailPref===false?'':'checked'}><span class="trk"></span><span><b>Email me receipts and updates</b></span></label></section>
  <section class="card stack"><h3>Privacy</h3><p class="small muted">Your records are visible only to you and authorised church administrators. Your data is handled under the Nigeria Data Protection Act.</p><button class="btn danger sm" data-act="signout" style="align-self:flex-start">${ic('logout','sm')}Sign out</button></section></div></div>`;
}
FORMS.password=()=>{const o=$('#cp_old').value,n=$('#cp_new').value,n2=$('#cp_new2').value;const set=m=>$('#cpErr').innerHTML=`<div class="errmsg">${ic('alert','sm')}${m}</div>`;
  if(!o)return set('Enter your current password.');if(n.length<8||!/[A-Za-z]/.test(n)||!/\d/.test(n))return set('New password: at least 8 characters with a letter and a number.');if(n!==n2)return set('The new passwords do not match.');
  render();toast('Password updated.')};
