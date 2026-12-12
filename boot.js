/* ===== render + events ===== */
function render(){
  const ae=document.activeElement,id=ae&&ae.id,ss=ae&&ae.selectionStart,se=ae&&ae.selectionEnd,tag=ae&&ae.tagName;
  $('#app').innerHTML=S.view==='landing'?viewLanding():S.view==='finish'?viewFinish():S.view==='admin'?viewAdmin():viewApp();
  document.body.classList.toggle('navopen',!!S.navOpen);
  if(id){const n=document.getElementById(id);if(n&&n!==document.activeElement){n.focus({preventScroll:true});if(/INPUT|TEXTAREA/.test(tag)){try{n.setSelectionRange(ss,se)}catch(e){}}}}
  updateStrength();
}
function updateStrength(){const el=$('#pwStr');if(!el)return;const p=S.reg.pw||'';let sc=0;if(p.length>=8)sc++;if((/[A-Z]/.test(p)&&/[a-z]/.test(p))||(/\d/.test(p)&&/[A-Za-z]/.test(p)))sc++;if(p.length>=12||/[^A-Za-z0-9]/.test(p))sc++;if(!p)sc=0;Array.from(el.children).forEach((c,i)=>{c.className=i<sc?'on'+sc:''})}
function updAlloc(){const n=$('#allocInfo');if(n){const h=allocInfo();if(h)n.outerHTML=h}}

A.authTab=el=>{S.authTab=el.dataset.v;S.errors={};render()};
A.togglePw=el=>{const i=$('#'+el.dataset.t);if(!i)return;const show=i.type==='password';i.type=show?'text':'password';el.textContent=show?'Hide':'Show'};
A.locType=el=>{S.reg.locType=el.dataset.v;S.errors={};render()};
A.setStatus=el=>{S.reg.status=el.dataset.v;S.errors={};render()};
A.regBack=()=>{const st=regSteps(),i=st.indexOf(S.step);S.step=st[Math.max(0,i-1)];S.errors={};render();window.scrollTo(0,0)};
A.splitEven=()=>{const cs=selCats(),t=num(S.reg.amount);if(!t||cs.length<2){S.errors={'reg.amount':'Enter the monthly amount first.'};render();return}const each=Math.floor(t/cs.length);cs.forEach((c,i)=>{S.reg.alloc[c.id]=String(i===0?t-each*(cs.length-1):each)});S.errors={};render()};
A.serveYes=()=>{S.reg.serve='yes';render()};
A.serveTeam=el=>{S.reg.serveTeam=el.dataset.v;S.errors={};render()};
A.serveNo=()=>finalize();A.serveSkip=()=>finalize();
A.serveNext=()=>{if(!S.reg.serveTeam){S.errors={serve:'Choose a team, or select Skip.'};render();return}finalize({serve:S.reg.serveTeam})};
A.joinYes=()=>finalize({join:true});A.joinNo=()=>finalize();
A.pickCountry=el=>{S.reg.country=el.dataset.v;S.reg.countryQ=el.dataset.v;S.errors={};render()};

function showCombo(q){const l=$('#ctyList');if(!l)return;const m=COUNTRIES.filter(c=>c.toLowerCase().includes(q.trim().toLowerCase())).slice(0,80);
  l.hidden=false;l.innerHTML=m.length?m.map(c=>`<button type="button" data-act="pickCountry" data-v="${esc(c)}">${esc(c)}</button>`).join(''):'<div class="none">No country matches that name.</div>';$('#ctyIn').setAttribute('aria-expanded','true')}
function comboInput(el){const q=el.value;S.reg.countryQ=q;const ex=COUNTRIES.find(c=>c.toLowerCase()===q.trim().toLowerCase());S.reg.country=ex||'';showCombo(q)}

function handlePhoto(el){const f=el.files&&el.files[0];if(!f)return;
  if(!/^image\//.test(f.type)){toast('Choose an image file.','bad');return}
  if(f.size>8*1024*1024){toast('That image is over 8 MB. Choose a smaller one.','bad');return}
  const k=el.dataset.photo,rd=new FileReader();
  rd.onload=()=>{const img=new Image();img.onload=()=>{const max=k==='banner'?900:256,sc=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*sc));c.height=Math.max(1,Math.round(img.height*sc));c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    const url=c.toDataURL(k==='logo'?'image/png':'image/jpeg',.85);
    if(k==='reg'){S.reg.photo=url;render()}else if(k==='user'){S.user.photo=url;render();toast('Photo updated.')}else if(k==='banner'){S.edit=S.edit||{};S.edit.banner=url;toast('Banner added. Save the project to apply it.')}else if(k==='logo'){D.settings.logo=url;render();toast('Logo replaced.')}};
    img.onerror=()=>toast('That image could not be read.','bad');img.src=rd.result};
  rd.readAsDataURL(f)}

document.addEventListener('click',e=>{
  if(S.bell&&!e.target.closest('.menu')&&!e.target.closest('[data-act="bell"]')){S.bell=false;render()}
  if(!e.target.closest('.combo')){const l=$('#ctyList');if(l)l.hidden=true}
  if(e.target.id==='modal'){A.closeModal();return}
  const b=e.target.closest('[data-act]');if(!b)return;const f=A[b.dataset.act];if(f)f(b,e)});
document.addEventListener('change',e=>{const el=e.target;
  if(el.dataset.actChange&&A[el.dataset.actChange]){A[el.dataset.actChange](el);return}
  if(el.dataset.photo){handlePhoto(el);return}
  if(el.dataset.cat){S.reg.cats[el.dataset.cat]=el.checked;if(!el.checked)delete S.reg.alloc[el.dataset.cat];S.errors={};render();return}
  if(el.dataset.chk){setp(el.dataset.chk,el.checked);return}
  if(el.dataset.bind&&el.tagName==='SELECT'){setp(el.dataset.bind,el.value);if(el.dataset.bind==='reg.team')S.reg.sub='';if(el.dataset.rerender||el.dataset.render)render()}});
document.addEventListener('input',e=>{const el=e.target;
  if(el.dataset.fmt==='money'){const d=el.value.replace(/\D/g,'');el.value=d?(+d).toLocaleString('en-NG'):'';if(el.dataset.bind){setp(el.dataset.bind,d);if(el.dataset.bind.startsWith('reg.'))updAlloc()}return}
  if(el.id==='ctyIn'){comboInput(el);return}
  if(el.dataset.bind&&el.tagName!=='SELECT'){setp(el.dataset.bind,el.value);if(el.dataset.render)render();if(el.id==='f_reg_pw')updateStrength()}});
document.addEventListener('focusin',e=>{if(e.target.id==='ctyIn')showCombo(e.target.value)});
document.addEventListener('keydown',e=>{
  if(e.target.id==='ctyIn'&&e.key==='Enter'){e.preventDefault();const q=e.target.value.trim().toLowerCase();const m=COUNTRIES.filter(c=>c.toLowerCase().includes(q))[0];if(m){S.reg.country=m;S.reg.countryQ=m;S.errors={};render()}return}
  if(e.key==='Escape'){if($('#modal.open'))A.closeModal();else if(S.bell){S.bell=false;render()}else if(S.navOpen){S.navOpen=false;render()}}});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target.dataset.form;if(f&&FORMS[f])FORMS[f](e.target)});

render();
