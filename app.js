const APP_BUILD_VERSION='V18';
async function syncVisibleAppVersion(){
  const footer=document.getElementById('footerAppVersion');
  const settings=document.getElementById('appVersionLabel');
  const versionText=`TopGear Performance ${APP_BUILD_VERSION}`;
  if(footer) footer.textContent=versionText;
  if(settings) settings.textContent=versionText;
  try{
    const packageVersion=await window.electronAPI?.getAppVersion?.();
    if(packageVersion){
      const major=Number(String(packageVersion).split('.')[0]);
      const visible=major ? `TopGear Performance ${APP_BUILD_VERSION}` : versionText;
      if(footer) footer.textContent=visible;
      if(settings) settings.textContent=visible;
    }
  }catch{}
}
const navItems=[...document.querySelectorAll('.nav-item[data-page]')];
const dashboard=document.getElementById('dashboardPage');
const employeePage=document.getElementById('employeePage');
const membersPage=document.getElementById('membersPage');
const otherPage=document.getElementById('otherPage');
const eingangPage=document.getElementById('eingangPage');
const kooperationenPage=document.getElementById('kooperationenPage');
const pageTitle=document.getElementById('pageTitle');
const pageDescription=document.getElementById('pageDescription');
const pages={mitglieder:['Mitglieder','Alle registrierten Mitglieder und ihre Rollen.'],eingang:['Eingang & Hausordnung','Informationen, Regeln und interne Hinweise.'],ankuendigungen:['Ankündigungen','Neue Informationen für das gesamte Team.'],termine:['Termine','Team-Termine und bevorstehende Veranstaltungen.'],farben:['Farbkatalog','Farben und Lackaufbauten.'],kooperationen:['Kooperationen','Partner und laufende Kooperationen.'],support:['Support','Support-Anfragen und Tickets.'],discord:['Discord','Discord-Verbindung und Bot-Funktionen.'],settings:['Einstellungen','App-, Konto- und Systemeinstellungen.']};
function openPage(page){navItems.forEach(x=>x.classList.toggle('active',x.dataset.page===page));dashboard.style.display=page==='dashboard'?'block':'none';employeePage.classList.toggle('show',page==='mitarbeiter');membersPage.classList.toggle('show',page==='mitglieder');eingangPage.classList.toggle('show',page==='eingang');kooperationenPage.classList.toggle('show',page==='kooperationen');document.getElementById('catalogPage')?.classList.toggle('show',page==='farben');otherPage.classList.toggle('show',page!=='dashboard'&&page!=='mitarbeiter'&&page!=='mitglieder'&&page!=='farben'&&page!=='eingang'&&page!=='kooperationen');if(page==='mitglieder')renderMembers();if(page==='farben'){renderCatalogCards();syncCatalogFromApi();}if(pages[page]){pageTitle.textContent=pages[page][0];pageDescription.textContent=pages[page][1]}}
navItems.forEach(x=>x.addEventListener('click',()=>openPage(x.dataset.page)));
document.getElementById('minimizeBtn').onclick=()=>window.electronAPI.minimize();document.getElementById('maximizeBtn').onclick=()=>window.electronAPI.maximize();document.getElementById('closeBtn').onclick=()=>window.electronAPI.close();
syncVisibleAppVersion();document.getElementById('loginCloseBtn')?.addEventListener('click',()=>window.electronAPI.close());
function filterEmployees(){const q=document.getElementById('employeeSearch').value.toLowerCase().trim(),f=document.getElementById('employeeFilter').value;document.querySelectorAll('.employee').forEach(e=>{const okName=!q||e.dataset.name.toLowerCase().includes(q),okFilter=f==='all'||f===e.dataset.role||f===e.dataset.status;e.style.display=okName&&okFilter?'grid':'none'})}
document.getElementById('employeeSearch').addEventListener('input',filterEmployees);document.getElementById('employeeFilter').addEventListener('change',filterEmployees);document.getElementById('showAll').onclick=()=>{document.getElementById('employeeSearch').value='';document.getElementById('employeeFilter').value='all';filterEmployees()};
const globalSearch=document.getElementById('globalSearch'),globalResults=document.getElementById('globalResults');
function searchEverything(query){
  const q=query.toLowerCase().trim();
  if(!globalResults)return;
  if(!q){globalResults.classList.remove('show');globalResults.innerHTML='';return;}
  const members=getMembers().filter(m=>(m.name+' '+m.username+' '+rankLabel(m.rank)+' '+m.role).toLowerCase().includes(q));
  const orders=getOrders().filter(o=>JSON.stringify(o).toLowerCase().includes(q));
  const nav=navItems.filter(n=>n.textContent.toLowerCase().includes(q));
  let html='';
  if(members.length) html += `<div class="global-result-section"><span>MITGLIEDER</span>${members.slice(0,6).map(m=>`<button class="global-result" data-search-member="${escapeHtml(m.id)}"><b>${escapeHtml(m.name)}</b><small>${escapeHtml(rankLabel(m.rank))} · ${escapeHtml(m.role)}</small></button>`).join('')}</div>`;
  if(orders.length) html += `<div class="global-result-section"><span>AUFTRÄGE</span>${orders.slice().reverse().slice(0,8).map(o=>`<button class="global-result" data-search-order="${escapeHtml(o.id)}"><b>${escapeHtml(o.name)}</b><small>${escapeHtml(o.type)} · ${escapeHtml(o.detail||'')}</small></button>`).join('')}</div>`;
  if(nav.length) html += `<div class="global-result-section"><span>BEREICHE</span>${nav.slice(0,5).map(n=>`<button class="global-result" data-search-page="${escapeHtml(n.dataset.page)}"><b>${escapeHtml(n.textContent.trim())}</b><small>Bereich öffnen</small></button>`).join('')}</div>`;
  if(!html) html='<div class="global-empty">Keine Ergebnisse gefunden.</div>';
  globalResults.innerHTML=html;globalResults.classList.add('show');
  globalResults.querySelectorAll('[data-search-page]').forEach(b=>b.addEventListener('click',()=>{openPage(b.dataset.searchPage);globalSearch.value='';searchEverything('')}));
  globalResults.querySelectorAll('[data-search-member]').forEach(b=>b.addEventListener('click',()=>{openPage('mitglieder');setTimeout(()=>{const m=getMembers().find(x=>x.id===b.dataset.searchMember);if(m){document.getElementById('memberSearch').value=m.name;renderMembers();}},0);globalSearch.value='';searchEverything('')}));
  globalResults.querySelectorAll('[data-search-order]').forEach(b=>b.addEventListener('click',()=>{openPage('mitarbeiter');setTimeout(()=>{document.querySelectorAll('.employee-tab').forEach(t=>t.classList.toggle('active',t.dataset.tab==='orders'));document.querySelectorAll('.employee-tab-content').forEach(t=>t.classList.remove('active'));document.getElementById('tab-orders')?.classList.add('active');const o=getOrders().find(x=>x.id===b.dataset.searchOrder);const box=document.getElementById('ordersList');if(o&&box){box.innerHTML='';renderOrders();const card=[...box.querySelectorAll('.order-card')].find(c=>c.textContent.includes(o.name));card?.scrollIntoView({behavior:'smooth',block:'center'})}},0);globalSearch.value='';searchEverything('')}));
}
globalSearch?.addEventListener('input',e=>searchEverything(e.target.value));
globalSearch?.addEventListener('focus',e=>searchEverything(e.target.value));
document.addEventListener('click',e=>{if(!e.target.closest('.global-search-wrap'))globalResults?.classList.remove('show')});
document.querySelectorAll('.employee-tab').forEach(tab=>tab.addEventListener('click',()=>{document.querySelectorAll('.employee-tab').forEach(t=>t.classList.remove('active'));document.querySelectorAll('.employee-tab-content').forEach(t=>t.classList.remove('active'));tab.classList.add('active');document.getElementById('tab-'+tab.dataset.tab)?.classList.add('active')}));
document.querySelectorAll('.reset-action').forEach(btn=>btn.addEventListener('click',()=>{const panel=btn.closest('.employee-tab-content');panel?.querySelectorAll('input,textarea').forEach(el=>{if(el.type==='file')el.value='';else el.value=''});panel?.querySelectorAll('select').forEach(el=>el.selectedIndex=0);showToast('Formular zurückgesetzt.')}));
const toast=document.getElementById('toast');
function showToast(message,good=true){if(!toast)return;toast.textContent=message;toast.className='toast show '+(good?'good':'bad');clearTimeout(window.__toastTimer);window.__toastTimer=setTimeout(()=>toast.classList.remove('show'),2400)}
function getOrders(){try{return JSON.parse(localStorage.getItem('topgear_orders')||'[]')}catch{return[]}}function setOrders(v){localStorage.setItem('topgear_orders',JSON.stringify(v))}
function escapeHtml(s){return String(s??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}
function fileToDataUrl(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)})}
async function saveAction(button){
  const panel=button.closest('.employee-tab-content');
  const type=button.dataset.type;
  const currentUser=sessionStorage.getItem('topgear_user')||'admin';
  const currentMember=getMembers().find(m=>m.username===currentUser);
  const rank=Number(currentMember?.rank||0);
  if((type==='Sanktion'||type==='Hausverbot')&&rank<10){showToast('Keine Berechtigung.',false);return}

  const textFields=[...panel.querySelectorAll('input:not([type=file]), textarea')];
  const getInput=(term)=>textFields.find(f=>(f.placeholder||'').toLowerCase().includes(term.toLowerCase()));
  const nameField=getInput('name nachname')||textFields[0];
  const name=(nameField?.value||'').trim();
  if(!name){showToast('Bitte Name und Nachname eintragen.',false);return}

  let detail='',extra={};
  const image=panel.querySelector('.image-input');
  if(type==='Xenon'){
    const kenn=(getInput('tg-001')?.value||'').trim();
    const color=(getInput('farbe eingeben')?.value||'').trim();
    const notes=(panel.querySelector('textarea')?.value||'').trim();
    if(!kenn||!color){showToast('Bitte Kennzeichen und Farbe eintragen.',false);return}
    detail=`${kenn} · ${color}`; extra={kennzeichen:kenn,farbe:color,notizen:notes};
  } else if(type==='Stance'){
    const kenn=(getInput('tg-001')?.value||'').trim();
    const notes=(panel.querySelector('textarea')?.value||'').trim();
    if(!kenn){showToast('Bitte Kennzeichen / Kürzel eintragen.',false);return}
    detail=kenn; extra={kennzeichen:kenn,notizen:notes};
  } else if(type==='Urlaub'){
    const zeitraum=(getInput('20.09')?.value||'').trim();
    const grund=(panel.querySelector('textarea')?.value||'').trim();
    if(!zeitraum||!grund){showToast('Bitte Zeitraum und Grund ausfüllen.',false);return}
    detail=`${zeitraum} · ${grund}`; extra={zeitraum,grund};
  } else if(type==='Sanktion'){
    const geld=(getInput('5.000')?.value||'').trim();
    const grund=(panel.querySelector('textarea')?.value||'').trim();
    if(!geld||!grund){showToast('Bitte Geldstrafe und Grund ausfüllen.',false);return}
    detail=`${geld} · ${grund}`; extra={geldstrafe:geld,grund};
  } else if(type==='Hausverbot'){
    const zeitraum=(getInput('7 tage')?.value||'').trim();
    const grund=(panel.querySelector('textarea')?.value||'').trim();
    if(!zeitraum||!grund){showToast('Bitte Zeitraum und Grund ausfüllen.',false);return}
    detail=`${zeitraum} · ${grund}`; extra={zeitraum,grund};
  }

  if((type==='Xenon'||type==='Stance')&&image?.files?.[0]) extra.image=await fileToDataUrl(image.files[0]);
  const orders=getOrders();
  const createdAt=new Date().toISOString();
  orders.push({id:crypto.randomUUID(),type,name,detail,...extra,createdAt,createdBy:currentUser});
  setOrders(orders);

  // App -> API -> Discord Bridge
  if(getApiToken()){
    try{
      const discordData={type,name,createdBy:currentDisplayName(),data:{...extra,detail}};
      const bridge=await apiRequest('/api/discord/action',{
        method:'POST',
        body:JSON.stringify(discordData)
      });
      if(!bridge.ok) throw new Error('Discord-Vorgang konnte nicht bestätigt werden.');
    }catch(err){
      showToast(`${type} lokal gespeichert, aber Discord konnte nicht aktualisiert werden.`,false);
    }
  }
  textFields.forEach(f=>{if(f.type!=='file')f.value=''});
  if(image)image.value='';
  renderOrders();
  // Direkt zur Auftragsübersicht springen.
  document.querySelectorAll('.employee-tab').forEach(t=>t.classList.toggle('active',t.dataset.tab==='orders'));
  document.querySelectorAll('.employee-tab-content').forEach(t=>t.classList.remove('active'));
  document.getElementById('tab-orders')?.classList.add('active');
  showToast(`${type} wurde als Auftrag gespeichert.`);
}
document.querySelectorAll('.save-action').forEach(b=>b.addEventListener('click',()=>saveAction(b)));
function deleteOrder(id){const orders=getOrders();const order=orders.find(o=>o.id===id);if(!order)return;if(!confirm(`Auftrag „${order.type} · ${order.name}“ wirklich löschen?`))return;setOrders(orders.filter(o=>o.id!==id));renderOrders();showToast('Auftrag gelöscht.')}
function renderOrders(){const list=document.getElementById('ordersList');const count=document.getElementById('orderCount');if(!list)return;const orders=getOrders();if(count)count.textContent=`${orders.length} ${orders.length===1?'Auftrag':'Aufträge'}`;if(!orders.length){list.innerHTML='<div class="empty-history">Noch keine Aufträge gespeichert.</div>';return}list.innerHTML=orders.slice().reverse().map(o=>{const label=o.type==='Xenon'?'⚡ XENON':o.type==='Stance'?'🚗 STANCE':o.type==='Urlaub'?'🌴 URLAUB':o.type==='Sanktion'?'⚠ SANKTION':'🚫 HAUSVERBOT';const hasImage=!!o.image;let details='';if(o.type==='Xenon')details=`<p><b>Kennzeichen:</b> ${escapeHtml(o.kennzeichen)}</p><p><b>Farbe:</b> ${escapeHtml(o.farbe)}</p>`;else if(o.type==='Stance')details=`<p><b>Kennzeichen:</b> ${escapeHtml(o.kennzeichen)}</p>`;else if(o.type==='Urlaub')details=`<p><b>Zeitraum:</b> ${escapeHtml(o.zeitraum)}</p><p><b>Grund:</b> ${escapeHtml(o.grund)}</p>`;else if(o.type==='Sanktion')details=`<p><b>Geldstrafe:</b> ${escapeHtml(o.geldstrafe)}</p><p><b>Grund:</b> ${escapeHtml(o.grund)}</p>`;else details=`<p><b>Zeitraum:</b> ${escapeHtml(o.zeitraum)}</p><p><b>Grund:</b> ${escapeHtml(o.grund)}</p>`;const media=hasImage?`<button class="order-image-btn" data-image="${escapeHtml(o.image)}" data-caption="${escapeHtml(o.type)} · ${escapeHtml(o.name)}"><img src="${escapeHtml(o.image)}" alt="Fahrzeugbild"></button>`:`<div class="order-icon-box">${label.split(' ')[0]}</div>`;return `<article class="order-card ${hasImage?'with-image':'no-image'}">${media}<div class="order-info"><div class="order-top"><span class="order-type">${label}</span><time>${new Date(o.createdAt).toLocaleDateString('de-DE')}</time></div><h3>${escapeHtml(o.name)}</h3>${details}${hasImage?`<button class="view-image" data-image="${escapeHtml(o.image)}" data-caption="${escapeHtml(o.type)} · ${escapeHtml(o.name)}">Bild groß ansehen</button>`:''}<button class="delete-order" data-delete="${escapeHtml(o.id)}">🗑 Auftrag löschen</button></div></article>`}).join('');list.querySelectorAll('[data-image]').forEach(b=>b.addEventListener('click',()=>openImage(b.dataset.image,b.dataset.caption)));list.querySelectorAll('[data-delete]').forEach(b=>b.addEventListener('click',()=>deleteOrder(b.dataset.delete)))}
const modal=document.getElementById('imageModal'),modalImage=document.getElementById('modalImage'),modalCaption=document.getElementById('modalCaption');function openImage(src,caption){if(!src)return;modalImage.src=src;modalCaption.textContent=caption||'';modal.classList.add('show')}document.getElementById('closeImageModal')?.addEventListener('click',()=>modal.classList.remove('show'));modal?.addEventListener('click',e=>{if(e.target===modal)modal.classList.remove('show')});

const RANK_NAMES={1:'Praktikant',2:'Azubi',3:'Angestellter',4:'Lackierer',5:'Mechatroniker',6:'Vorarbeiter',7:'Ausbilder',8:'Meister',9:'Team Leitung',10:'Werkstatt Leitung',11:'stellv. Geschäftsführer',12:'Geschäftsführung'};
function rankLabel(rank){const n=Number(rank||1);return `Rang ${n} · ${RANK_NAMES[n]||'Mitglied'}`}
function getMembers(){try{
  const raw=JSON.parse(localStorage.getItem('topgear_members')||'null');
  const base=raw||[];
  return base.map(m=>({...m,role:m.role==='Administrator'?'Administrator':'Mitglied',rank:Math.max(1,Math.min(12,Number(m.rank)||1))}));
}catch{return[]}}
function setMembers(v){localStorage.setItem('topgear_members',JSON.stringify(v))}
function renderMembers(){const grid=document.getElementById('membersGrid');if(!grid)return;let members=getMembers();const q=(document.getElementById('memberSearch')?.value||'').toLowerCase().trim(),role=document.getElementById('memberRoleFilter')?.value||'all';members=members.filter(m=>(!q||m.name.toLowerCase().includes(q)||m.username.toLowerCase().includes(q))&&(role==='all'||m.role===role));const all=getMembers();document.getElementById('memberCount').textContent=`${all.length} ${all.length===1?'Mitglied':'Mitglieder'}`;document.getElementById('memberOnlineCount').textContent=`${all.filter(m=>m.online).length} online`;const hint=document.getElementById('memberPermissionHint');if(hint){hint.textContent='';hint.classList.remove('show')}grid.innerHTML=members.map(m=>{const initials=m.name.split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase();const manage=canManageMembers();return `<article class="member-card"><div class="member-avatar">${escapeHtml(initials)}</div><div class="member-main"><div class="member-name-row"><h3>${escapeHtml(m.name)}</h3><span class="member-status ${m.online?'is-online':'is-offline'}">${m.online?'Online':'Offline'}</span></div><p>@${escapeHtml(m.username)}</p><span class="member-role">${escapeHtml(m.role)}</span><span class="member-rank">${escapeHtml(rankLabel(m.rank))}</span>${manage?`<div class="member-actions"><button class="member-action-btn" data-edit-member="${escapeHtml(m.id)}">Bearbeiten</button>${m.username!=='admin'?`<button class="member-action-btn danger" data-delete-member="${escapeHtml(m.id)}">Löschen</button>`:''}</div>`:''}</div></article>`}).join('')||'<div class="empty-members">Keine Mitglieder gefunden.</div>';grid.querySelectorAll('[data-edit-member]').forEach(b=>b.addEventListener('click',()=>openMemberModal(b.dataset.editMember)));grid.querySelectorAll('[data-delete-member]').forEach(b=>b.addEventListener('click',()=>deleteMember(b.dataset.deleteMember)));}
function openMemberModal(id){if(!canManageMembers()){showToast('Keine Berechtigung zum Verwalten.',false);return}const member=getMembers().find(m=>m.id===id);if(!member)return;editingMemberId=id;populateRankOptions();document.getElementById('memberModalTitle').textContent=member.name;document.getElementById('memberModalSubtitle').textContent=`@${member.username} · Mitglied verwalten`;document.getElementById('editMemberName').value=member.name;document.getElementById('editMemberUsername').value=member.username;document.getElementById('editMemberRank').value=String(member.rank||1);document.getElementById('editMemberRole').value=member.role||'Mitglied';document.getElementById('editMemberPassword').value='';document.getElementById('memberEditNote').textContent='';document.getElementById('memberEditNote').classList.remove('error');document.getElementById('memberModal').classList.add('show')}
function closeMemberModal(){document.getElementById('memberModal')?.classList.remove('show');editingMemberId=null}
function syncUserRecord(member,oldUsername=member.username){const users=getUsers();const idx=users.findIndex(u=>u.username===oldUsername);if(idx>=0){users[idx]={...users[idx],name:member.name,role:member.role,rank:member.rank};setUsers(users)}}
function saveMemberChanges(){
  if(!editingMemberId||!canManageMembers())return;
  const actor=currentMember();
  const members=getMembers();
  const idx=members.findIndex(m=>m.id===editingMemberId);
  if(idx<0)return;
  const oldUsername=members[idx].username;
  const name=document.getElementById('editMemberName').value.trim();
  const rank=Number(document.getElementById('editMemberRank').value);
  const role=document.getElementById('editMemberRole').value;
  const password=document.getElementById('editMemberPassword').value;
  if(!name){showToast('Bitte Name Nachname eintragen.',false);return}
  if(rank<1||rank>12){showToast('Ungültiger Rang.',false);return}
  if(rank>Number(actor.rank||0) && actor.role!=='Administrator'){showToast('Du kannst keinen höheren Rang als deinen eigenen vergeben.',false);return}
  if(role==='Administrator' && Number(actor.rank||0)<10 && actor.role!=='Administrator'){showToast('Administrator kann nicht vergeben werden.',false);return}
  if(members[idx].username==='admin'&&role!=='Administrator'){showToast('Der Hauptadministrator bleibt Administrator.',false);return}
  if(password && password.length<6){showToast('Passwort muss mindestens 6 Zeichen haben.',false);return}
  members[idx]={...members[idx],name,rank,role};
  setMembers(members);
  syncUserRecord(members[idx],oldUsername);
  if(password){const users=getUsers();const userIdx=users.findIndex(u=>u.username===oldUsername);if(userIdx>=0){users[userIdx].password=password;setUsers(users)}}
  renderMembers();
  showToast('Mitglied aktualisiert.');
  closeMemberModal();
}
function deleteMember(id){if(!canManageMembers())return;const actor=currentMember();const members=getMembers();const member=members.find(m=>m.id===id);if(!member)return;if(member.username==='admin'){showToast('Der Hauptadministrator kann nicht gelöscht werden.',false);return}if(member.username===actor?.username){showToast('Du kannst dich nicht selbst löschen.',false);return}if(Number(member.rank||0)>=Number(actor.rank||0)){showToast('Mitglieder mit gleichem oder höherem Rang können nicht gelöscht werden.',false);return}if(!confirm(`Mitglied „${member.name}“ wirklich löschen?`))return;setMembers(members.filter(m=>m.id!==id));setUsers(getUsers().filter(u=>u.username!==member.username));renderMembers();showToast('Mitglied gelöscht.')}
document.getElementById('memberModalClose')?.addEventListener('click',closeMemberModal);document.getElementById('memberModal')?.addEventListener('click',e=>{if(e.target.id==='memberModal')closeMemberModal()});document.getElementById('saveMemberChanges')?.addEventListener('click',saveMemberChanges);document.getElementById('deleteMemberBtn')?.addEventListener('click',()=>editingMemberId&&deleteMember(editingMemberId));
const API_BASE='https://topgear-api-new-production.up.railway.app';
const loginScreen=document.getElementById('loginScreen'),appShell=document.getElementById('appShell'),loginForm=document.getElementById('loginForm'),loginError=document.getElementById('loginError');
const registerForm=document.getElementById('registerForm');

function getApiUser(){try{return JSON.parse(sessionStorage.getItem('topgear_api_user')||'null')}catch{return null}}
function getApiToken(){return sessionStorage.getItem('topgear_api_token')||''}
function setApiSession(user,token){sessionStorage.setItem('topgear_api_user',JSON.stringify(user));sessionStorage.setItem('topgear_api_token',token);sessionStorage.setItem('topgear_logged_in','1');sessionStorage.setItem('topgear_user',user.username)}
function updateUserUI(){const u=getApiUser()||{};const name=u.display_name||u.name||u.username||'Benutzer';const role=u.software_role||u.role||'Mitglied';const initials=initialsFor(name);['sideUserName','topUserName','heroUserName','settingsUserName'].forEach(id=>{const e=document.getElementById(id);if(e)e.textContent=id==='heroUserName'?`${name}.`:name});['sideUserRole','topUserRole'].forEach(id=>{const e=document.getElementById(id);if(e)e.textContent=role});['sideUserAvatar','topUserAvatar'].forEach(id=>{const e=document.getElementById(id);if(e)e.textContent=initials})}

function clearApiSession(){sessionStorage.removeItem('topgear_api_user');sessionStorage.removeItem('topgear_api_token');sessionStorage.removeItem('topgear_logged_in');sessionStorage.removeItem('topgear_user')}
updateUserUI();

function getUsers(){try{return JSON.parse(localStorage.getItem('topgear_users')||'[]')}catch{return[]}}
function setUsers(v){localStorage.setItem('topgear_users',JSON.stringify(v))}

function showApp(){
  const apiUser=getApiUser();
  const u=apiUser?.username||sessionStorage.getItem('topgear_user')||'admin';
  const me=getMembers().find(m=>m.username===u)||apiUser||{name:u,display_name:u,role:'Mitglied',software_role:'Mitglied',rank:1};
  const displayName=me.name||me.display_name||u;
  const role=me.role||me.software_role||'Mitglied';
  document.querySelectorAll('.profile strong,.top-profile b').forEach(el=>el.textContent=displayName);
  document.querySelectorAll('.profile small,.top-profile small').forEach(el=>el.textContent=role);
  const avatar=displayName.split(/\s+/).map(x=>x[0]).join('').slice(0,2).toUpperCase();
  document.querySelectorAll('.profile .avatar,.top-profile .avatar').forEach(el=>el.textContent=avatar);
  const heroName=document.querySelector('.hero-copy h1 b'); if(heroName) heroName.textContent=displayName;
  loginScreen.classList.remove('show');
  appShell.classList.add('authenticated');
  renderMembers();
  renderOrders();
}

async function apiLogout(){
  const token=getApiToken();
  if(!token)return;
  try{await fetch(`${API_BASE}/api/auth/logout`,{method:'POST',headers:{Authorization:`Bearer ${token}`}})}catch{}
}

async function apiHeartbeat(){
  const token=getApiToken();
  if(!token)return false;
  try{
    const response=await fetch(`${API_BASE}/api/auth/heartbeat`,{
      method:'POST',
      headers:{Authorization:`Bearer ${token}`}
    });
    if(!response.ok)return false;
    return true;
  }catch{
    return false;
  }
}

async function logout(){
  await apiLogout();
  clearApiSession();
  appShell.classList.remove('authenticated');
  loginScreen.classList.add('show');
  document.getElementById('loginPass').value='';
  showToast('Du wurdest abgemeldet.');
}

const authTabs=document.querySelectorAll('.auth-tab');
function switchAuth(mode){
  authTabs.forEach(b=>b.classList.toggle('active',b.dataset.auth===mode));
  loginForm.classList.toggle('hidden-auth-form',mode!=='login');
  registerForm.classList.toggle('hidden-auth-form',mode!=='register');
  loginError.textContent='';
  document.getElementById('registerError').textContent='';
}
authTabs.forEach(b=>b.addEventListener('click',()=>switchAuth(b.dataset.auth)));

loginForm.addEventListener('submit',async e=>{
  e.preventDefault();
  const u=document.getElementById('loginUser').value.trim(), p=document.getElementById('loginPass').value;
  loginError.textContent='Anmeldung wird geprüft …';
  loginError.classList.remove('error');
  try{
    const response=await fetch(`${API_BASE}/api/auth/login`,{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:u,password:p})
    });
    const data=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(data.error||'Anmeldung fehlgeschlagen');
    setApiSession(data.user,data.token);
    seedCurrentApiUser?.();
    updateUserUI();
    loginError.textContent='';
    showApp();
    syncMembersFromApi?.();
  }catch(err){
    loginError.textContent=err.message==='Failed to fetch'?'Keine Verbindung zur TopGear API.':(err.message||'Benutzername oder Passwort ist falsch.');
    loginError.classList.add('error');
  }
});

registerForm.addEventListener('submit',async e=>{
  e.preventDefault();
  const name=document.getElementById('regName').value.trim();
  const u=document.getElementById('regUser').value.trim();
  const p=document.getElementById('regPass').value;
  const p2=document.getElementById('regPass2').value;
  const err=document.getElementById('registerError');
  if(!name||!u||p.length<6){err.textContent='Bitte alle Felder ausfüllen. Das Passwort braucht 6 Zeichen.';return}
  if(p!==p2){err.textContent='Die Passwörter stimmen nicht überein.';return}
  err.textContent='Konto wird erstellt …';
  try{
    const response=await fetch(`${API_BASE}/api/auth/register`,{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:u,display_name:name,password:p})
    });
    const data=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(data.error||'Registrierung fehlgeschlagen');
    setApiSession(data.user,data.token);
    seedCurrentApiUser?.();
    updateUserUI();
    registerForm.reset();
    err.textContent='';
    showApp();
    syncMembersFromApi?.();
  }catch(e){err.textContent=e.message==='Failed to fetch'?'Keine Verbindung zur TopGear API.':(e.message||'Registrierung fehlgeschlagen');}
});

document.getElementById('profileMenu')?.addEventListener('click',()=>{loadSettings();openPage('settings')});

// Initial auth state
if(getApiToken() && getApiUser()) showApp();
else loginScreen.classList.add('show');
renderOrders();
const shortcutMap={'Mitarbeiter':'mitarbeiter','Farbkatalog':'farben','Kooperation':'kooperationen','Discord':'discord','Einstellungen':'settings','Support öffnen':'support','Ankündigung':'ankuendigungen','Neuer Termin':'termine'};
document.querySelectorAll('.quick-grid button').forEach(btn=>btn.addEventListener('click',()=>{const key=btn.querySelector('span')?.textContent.trim();if(shortcutMap[key])openPage(shortcutMap[key])}));

function renderCatalog(){document.querySelectorAll('.catalog-card').forEach((card,i)=>{card.style.animationDelay=(i*45)+'ms'})}

const COLOR_CATALOG={
  Gesamt:{
    Primär:[['Obsidian Black','#000000'],['Arctic White','#FFFFFF'],['Neon Green','#59FF73'],['Midnight Blue','#0B1A33']],
    Sekunder:[['Gunmetal','#3A4145'],['Graphite','#202426'],['Silver','#9AA3A7'],['Steel','#6E777B']],
    Perleffekt:[['Pearl White','#E8F1EF'],['Emerald Pearl','#1E7F49'],['Ice Pearl','#B9D9D4'],['Blue Pearl','#496E9D']],
    Unterboden:[['Underbody Green','#39FF5F'],['Underbody Blue','#2B6BFF'],['Underbody Purple','#8A4DFF'],['Underbody Red','#FF3D4D']]
  },
  Familie:{
    Primär:[['Familie Schwarz','#0A0A0A'],['Familie Weiß','#F4F6F5'],['Familie Grün','#2E7D4D'],['Familie Blau','#285A9A']],
    Sekunder:[['Familie Grau','#4C5152'],['Familie Silber','#8D9698'],['Familie Bronze','#9B6C3D'],['Familie Beige','#B7A88B']],
    Perleffekt:[['Familien Pearl','#D7E4DE'],['Familie Emerald Pearl','#3C9B69'],['Familie Ice Pearl','#BFE8DE'],['Familie Ocean Pearl','#5C8FA8']],
    Unterboden:[['Familie Green Glow','#35FF6A'],['Familie Blue Glow','#3E7BFF'],['Familie Violet Glow','#9E65FF'],['Familie Red Glow','#FF4C56']]
  },
  Staatlich:{
    Primär:[['Staatlich Schwarz','#111111'],['Staatlich Weiß','#EEEEEE'],['Staatlich Blau','#173B6B'],['Staatlich Grün','#225C3B']],
    Sekunder:[['Behörden Grau','#565B5F'],['Behörden Silber','#A8AFB2'],['Behörden Dunkelblau','#24344E'],['Behörden Beige','#8D8270']],
    Perleffekt:[['Staat Pearl','#DDE6E4'],['Stahl Pearl','#7E9094'],['Navy Pearl','#506884'],['Forest Pearl','#3E6B58']],
    Unterboden:[['Blue Safety Glow','#2E71FF'],['Green Safety Glow','#42FF7A'],['Red Safety Glow','#FF414B'],['Amber Glow','#FFBE45']]
  },
  Unternehmen:{
    Primär:[['Business Black','#151718'],['Business White','#F7F7F4'],['Business Green','#2A6B48'],['Business Blue','#234B75']],
    Sekunder:[['Corporate Grey','#60676B'],['Corporate Silver','#B0B7B8'],['Corporate Gold','#9F7A38'],['Corporate Bronze','#825B3D']],
    Perleffekt:[['Company Pearl','#E0E7E4'],['Company Green Pearl','#4D906D'],['Company Blue Pearl','#5A7798'],['Company Graphite Pearl','#677073']],
    Unterboden:[['Company Green Glow','#5BFF73'],['Company Blue Glow','#4C83FF'],['Company Purple Glow','#A768FF'],['Company Orange Glow','#FF914D']]
  }
};
function activeCatalogFamily(){return document.querySelector('.catalog-family-tab.active')?.dataset.family||'Gesamt'}
function copyHex(hex,item){
  const done=()=>{item.classList.add('copied');showToast(`${hex} kopiert.`);setTimeout(()=>item.classList.remove('copied'),900)};
  if(navigator.clipboard?.writeText) navigator.clipboard.writeText(hex).then(done).catch(()=>fallbackCopy(hex,done)); else fallbackCopy(hex,done);
}
function fallbackCopy(text,cb){const t=document.createElement('textarea');t.value=text;document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();cb()}
function renderCatalog(){
  const family=activeCatalogFamily(), q=(document.getElementById('catalogSearch')?.value||'').toLowerCase().trim();
  const groups=COLOR_CATALOG[family]||{}; const root=document.getElementById('colorGroups'); if(!root)return;
  let total=0;
  root.innerHTML=Object.entries(groups).map(([group,colors])=>{
    const filtered=colors.filter(([name,hex])=>!q||name.toLowerCase().includes(q)||hex.toLowerCase().includes(q));
    total+=filtered.length;
    if(!filtered.length)return '';
    return `<article class="color-group"><div class="color-group-head"><h3>${escapeHtml(group)}</h3><span>${filtered.length} FARBEN</span></div><div class="color-items">${filtered.map(([name,hex])=>`<div class="color-item"><span class="color-swatch" style="background:${hex}"></span><div class="color-name"><b>${escapeHtml(name)}</b><small>${escapeHtml(group)}</small></div><button class="hex-pill" data-copy-hex="${escapeHtml(hex)}">${escapeHtml(hex)}<span class="copy-badge">✓</span></button></div>`).join('')}</div></article>`
  }).join('');
  if(!root.innerHTML)root.innerHTML='<div class="empty-history">Keine passenden Farben gefunden.</div>';
  const count=document.getElementById('catalogCount'); if(count)count.textContent=`${total} ${total===1?'Farbe':'Farben'}`;
  root.querySelectorAll('[data-copy-hex]').forEach(btn=>btn.addEventListener('click',()=>copyHex(btn.dataset.copyHex,btn.closest('.color-item'))));
}
document.querySelectorAll('.catalog-family-tab').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('.catalog-family-tab').forEach(b=>b.classList.toggle('active',b===btn));
  renderCatalog();
}));
document.getElementById('catalogSearch')?.addEventListener('input',renderCatalog);
renderCatalog();



// ===== Eigener Farbkatalog =====
const DEFAULT_CATALOG = [
  ['AgirMC','Familie','#000000','#000000','Ice White','-',''],
  ['Aztecas','Familie','Dark Blue','Dark Blue','Hot Pink','Hot Pink',''],
  ['Ballers','Familie','#431599','#431599','Schafter Purple','Weiß','Metallic'],
  ['Bisa','Familie','#000000','#000000','Lava Red','#FF0000',''],
  ['Black line','Familie','#D5DACA','#D5DACA','black','#FFFFFF',''],
  ['Black Souls','Familie','#350308','weiß','Grace Red','Weiß','Metallic'],
  ['Blackline','Familie','#795607','#795607','Gold Pearl','#795607',''],
  ['Block Six','Familie','#FF873D','Ice White','Ice White','White',''],
  ['Blue Devils','Familie','Sea Green','Sea Green','Ultra Blue','Mint Green',''],
  ['Staat Gruppe 01','Staatlich','#173B6B','#173B6B','Navy Pearl','#2E71FF',''],
  ['Staat Gruppe 02','Staatlich','#225C3B','#565B5F','Forest Pearl','#42FF7A',''],
  ['Unternehmen 01','Unternehmen','#151718','#60676B','Company Pearl','#5BFF73','Metallic'],
  ['Unternehmen 02','Unternehmen','#234B75','#B0B7B8','Company Blue Pearl','#4C83FF','Metallic']
].map((x,i)=>({id:'cat-'+i,name:x[0],category:x[1],primary:x[2],secondary:x[3],pearl:x[4],underbody:x[5],effect:x[6],info:''}));
let editingCatalogId=null;
function getCatalog(){try{const raw=JSON.parse(localStorage.getItem('topgear_catalog_entries')||'null');return Array.isArray(raw)?raw:DEFAULT_CATALOG}catch{return DEFAULT_CATALOG}}
function setCatalog(v){localStorage.setItem('topgear_catalog_entries',JSON.stringify(v))}
function catalogCanEdit(){const u=sessionStorage.getItem('topgear_user')||'admin';const m=getMembers().find(x=>x.username===u);return !!m&&(m.role==='Administrator'||Number(m.rank||0)>=3)}
function renderCatalogCards(){
  const root=document.getElementById('catalogCards'); if(!root)return;
  const selected=document.querySelector('.summary-card.active')?.dataset.familyFilter||'Gesamt';
  const q=(document.getElementById('catalogSearch')?.value||'').toLowerCase().trim();
  const checks=[...document.querySelectorAll('.cat-check:checked')].map(x=>x.dataset.cat);
  let data=getCatalog().filter(x=>selected==='Gesamt'?checks.includes(x.category):x.category===selected);
  if(q)data=data.filter(x=>[x.name,x.primary,x.secondary,x.pearl,x.underbody,x.effect,x.category].some(v=>String(v||'').toLowerCase().includes(q)));
  const can=catalogCanEdit();
  root.innerHTML=data.map(x=>`<article class="catalog-person-card">
    <div class="catalog-person-top"><h3>${escapeHtml(x.name)}</h3><span class="catalog-badge ${x.category.toLowerCase()} ">${escapeHtml(x.category.toUpperCase())}</span></div>
    <div class="catalog-values">
      ${catalogRow('Primär',x.primary)}
      ${catalogRow('Sekundär',x.secondary)}
      ${catalogRow('Perleffekt',x.pearl)}
      ${catalogRow('Unterboden',x.underbody)}
    </div>
    ${x.effect?`<div class="catalog-effect"><span>Effekt:</span> <b>${escapeHtml(x.effect)}</b></div>`:''}
    ${x.info?`<div class="catalog-info">${escapeHtml(x.info)}</div>`:''}
    <div class="catalog-card-actions"><button class="more-info">★ Weitere Infos <span>⌄</span></button>${can?`<button class="edit-catalog" data-edit-catalog="${escapeHtml(x.id)}">Bearbeiten</button><button class="delete-catalog" data-delete-catalog="${escapeHtml(x.id)}" title="Farbgruppe löschen">Löschen</button>`:''}</div>
  </article>`).join('')||'<div class="empty-history">Keine passenden Einträge gefunden.</div>';
  root.querySelectorAll('[data-copy-catalog]').forEach(btn=>btn.addEventListener('click',()=>copyCatalogValue(btn.dataset.copyCatalog)));
  root.querySelectorAll('[data-edit-catalog]').forEach(btn=>btn.addEventListener('click',()=>openCatalogEditor(btn.dataset.editCatalog)));
  root.querySelectorAll('[data-delete-catalog]').forEach(btn=>btn.addEventListener('click',()=>deleteCatalogEntry(btn.dataset.deleteCatalog)));
  root.querySelectorAll('.more-info').forEach(btn=>btn.addEventListener('click',()=>btn.classList.toggle('open')));
  updateCatalogCounts();
}
function catalogRow(label,value){return `<div class="catalog-value-row"><span class="catalog-mini-dot" style="background:${isHex(value)?value:'#2B3538'}"></span><span class="cv-label">${label}:</span><b class="cv-value">${escapeHtml(value||'-')}</b><button class="copy-inline" data-copy-catalog="${escapeHtml(value||'')}">⧉</button></div>`}
function isHex(v){return /^#[0-9a-f]{6}$/i.test(String(v||''))}
function copyCatalogValue(value){if(!value||value==='-')return;navigator.clipboard?.writeText(value).then(()=>showToast(`${value} kopiert.`)).catch(()=>{const t=document.createElement('textarea');t.value=value;document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();showToast(`${value} kopiert.`)})}
function updateCatalogCounts(){const data=getCatalog();const set=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=v};set('countTotal',data.length);set('countFamilie',data.filter(x=>x.category==='Familie').length);set('countStaatlich',data.filter(x=>x.category==='Staatlich').length);set('countUnternehmen',data.filter(x=>x.category==='Unternehmen').length);const c=document.getElementById('catalogCount');if(c)c.textContent=`${data.length} Einträge`}
function openCatalogEditor(id){
  if(!catalogCanEdit()){showToast('Keine Berechtigung zum Bearbeiten.',false);return}
  const item=getCatalog().find(x=>x.id===id); if(!item)return; editingCatalogId=id;
  document.getElementById('catalogEditorTitle').textContent=`${item.name} bearbeiten`;
  document.getElementById('catalogEditName').value=item.name; document.getElementById('catalogEditCategory').value=item.category;
  document.getElementById('catalogEditPrimary').value=item.primary; document.getElementById('catalogEditSecondary').value=item.secondary;
  document.getElementById('catalogEditPearl').value=item.pearl; document.getElementById('catalogEditUnderbody').value=item.underbody;
  document.getElementById('catalogEditEffect').value=item.effect||''; document.getElementById('catalogEditInfo').value=item.info||'';
  document.getElementById('catalogEditorModal').classList.add('show');
}
function openNewCatalogEditor(){if(!catalogCanEdit()){showToast('Keine Berechtigung zum Bearbeiten.',false);return}editingCatalogId=null;document.getElementById('catalogEditorTitle').textContent='Neue Farbgruppe';document.querySelectorAll('#catalogEditorModal input,#catalogEditorModal textarea').forEach(e=>e.value='');document.getElementById('catalogEditCategory').value='Familie';document.getElementById('catalogEditorModal').classList.add('show')}
function closeCatalogEditor(){document.getElementById('catalogEditorModal')?.classList.remove('show');editingCatalogId=null}
async function syncCatalogFromApi(){
  try{
    const d=await apiRequest('/api/catalog');
    const remote=Array.isArray(d.catalog)?d.catalog:[];
    if(remote.length>0){setCatalog(remote);renderCatalogCards();return}
    if(d.initialized){setCatalog([]);renderCatalogCards();return}
    const local=getCatalog();
    if(Array.isArray(local)&&local.length){
      const migrated=await apiRequest('/api/catalog/migrate',{method:'POST',body:JSON.stringify({entries:local})});
      if(Array.isArray(migrated.catalog)){setCatalog(migrated.catalog);renderCatalogCards();showToast('Farbkatalog zentral synchronisiert.');}
    }
  }catch(err){console.warn('Katalog-Sync:',err)}
}
async function saveCatalogEdit(){
  if(!catalogCanEdit())return;
  const name=document.getElementById('catalogEditName').value.trim();
  if(!name){showToast('Bitte einen Namen eintragen.',false);return}
  const payload={name,category:document.getElementById('catalogEditCategory').value,primary:document.getElementById('catalogEditPrimary').value.trim()||'-',secondary:document.getElementById('catalogEditSecondary').value.trim()||'-',pearl:document.getElementById('catalogEditPearl').value.trim()||'-',underbody:document.getElementById('catalogEditUnderbody').value.trim()||'-',effect:document.getElementById('catalogEditEffect').value.trim(),info:document.getElementById('catalogEditInfo').value.trim()};
  try{
    if(editingCatalogId && /^\d+$/.test(String(editingCatalogId))) await apiRequest(`/api/catalog/${editingCatalogId}`,{method:'PATCH',body:JSON.stringify(payload)});
    else await apiRequest('/api/catalog',{method:'POST',body:JSON.stringify(payload)});
    closeCatalogEditor(); await syncCatalogFromApi(); showToast('Farbgruppe gespeichert.');
  }catch(err){showToast(err.message||'Farbgruppe konnte nicht gespeichert werden.',false)}
}
async function deleteCatalogEntry(id){
  if(!catalogCanEdit()){showToast('Keine Berechtigung zum Löschen.',false);return}
  const item=getCatalog().find(x=>String(x.id)===String(id)); if(!item)return;
  if(!confirm(`Farbgruppe „${item.name}“ wirklich löschen?`))return;
  try{
    if(/^\d+$/.test(String(id))) await apiRequest(`/api/catalog/${id}`,{method:'DELETE'});
    else setCatalog(getCatalog().filter(x=>String(x.id)!==String(id)));
    await syncCatalogFromApi(); renderCatalogCards(); showToast('Farbgruppe gelöscht.');
  }catch(err){showToast(err.message||'Farbgruppe konnte nicht gelöscht werden.',false)}
}
document.querySelectorAll('.summary-card').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.summary-card').forEach(b=>b.classList.toggle('active',b===btn));renderCatalogCards()}));
document.querySelectorAll('.cat-check').forEach(cb=>cb.addEventListener('change',()=>{const selected=document.querySelector('.summary-card.active')?.dataset.familyFilter||'Gesamt';if(selected!=='Gesamt'&& !cb.checked){document.querySelectorAll('.summary-card').forEach(b=>b.classList.toggle('active',b.dataset.familyFilter==='Gesamt'))}renderCatalogCards()}));
document.getElementById('catalogSearch')?.addEventListener('input',renderCatalogCards);document.getElementById('catalogAddBtn')?.addEventListener('click',openNewCatalogEditor);document.getElementById('catalogEditorClose')?.addEventListener('click',closeCatalogEditor);document.getElementById('catalogEditorCancel')?.addEventListener('click',closeCatalogEditor);document.getElementById('catalogEditorSave')?.addEventListener('click',saveCatalogEdit);document.getElementById('catalogEditorModal')?.addEventListener('click',e=>{if(e.target.id==='catalogEditorModal')closeCatalogEditor()});renderCatalogCards();

// Mitgliederverwaltung
let editingMemberId=null;
function currentMember(){const u=sessionStorage.getItem('topgear_user')||'admin';return getMembers().find(m=>m.username===u)||null}
function canManageMembers(){const m=currentMember();return !!m&&(Number(m.rank||0)>=10||m.role==='Administrator')}
function getMaxAssignableRank(){return canManageMembers()?12:0}
function populateRankOptions(){
  const select=document.getElementById('editMemberRank'); if(!select)return;
  const current=Number(select.value||1); select.innerHTML='';
  for(let i=1;i<=12;i++){const o=document.createElement('option');o.value=i;o.textContent=`Rang ${i} · ${RANK_NAMES[i]}`;select.appendChild(o)}
  select.value=String(Math.min(12,Math.max(1,current)));
}
function renderMembers(){
  const grid=document.getElementById('membersGrid'); if(!grid)return;
  let members=getMembers();
  const q=(document.getElementById('memberSearch')?.value||'').toLowerCase().trim();
  const role=(document.getElementById('memberRoleFilter')?.value||'all');
  members=members.filter(m=>(!q||m.name.toLowerCase().includes(q)||m.username.toLowerCase().includes(q))&&(role==='all'||m.role===role));
  const all=getMembers();
  const memberCount=document.getElementById('memberCount'); if(memberCount)memberCount.textContent=`${all.length} ${all.length===1?'Mitglied':'Mitglieder'}`;
  const online=document.getElementById('memberOnlineCount'); if(online)online.textContent=`${all.filter(m=>m.online).length} online`;
  const manage=canManageMembers();
  grid.innerHTML=members.map(m=>{
    const initials=m.name.split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase();
    return `<article class="member-card"><div class="member-avatar">${escapeHtml(initials)}</div><div class="member-main"><div class="member-name-row"><h3>${escapeHtml(m.name)}</h3><span class="member-status ${m.online?'is-online':'is-offline'}">${m.online?'Online':'Offline'}</span></div><p>@${escapeHtml(m.username)}</p><span class="member-role">${escapeHtml(m.role)}</span><span class="member-rank">Rang ${Number(m.rank||1)} · ${escapeHtml(RANK_NAMES[Number(m.rank||1)]||'Mitglied')}</span>${manage?`<div class="member-actions"><button class="member-action-btn" data-edit-member="${escapeHtml(m.id)}">Bearbeiten</button>${m.username!=='admin'?`<button class="member-action-btn danger" data-delete-member="${escapeHtml(m.id)}">Löschen</button>`:''}</div>`:''}</div></article>`;
  }).join('')||'<div class="empty-members">Keine Mitglieder gefunden.</div>';
  grid.querySelectorAll('[data-edit-member]').forEach(b=>b.addEventListener('click',()=>openMemberModal(b.dataset.editMember)));
  grid.querySelectorAll('[data-delete-member]').forEach(b=>b.addEventListener('click',()=>deleteMember(b.dataset.deleteMember)));
}
function openMemberModal(id){
  if(!canManageMembers()){showToast('Keine Berechtigung zum Verwalten.',false);return}
  const member=getMembers().find(m=>m.id===id); if(!member)return;
  editingMemberId=id; populateRankOptions();
  document.getElementById('memberModalTitle').textContent=member.name;
  document.getElementById('memberModalSubtitle').textContent=`@${member.username} · Mitglied verwalten`;
  document.getElementById('editMemberName').value=member.name;
  document.getElementById('editMemberUsername').value=member.username;
  document.getElementById('editMemberRank').value=String(member.rank||1);
  document.getElementById('editMemberRole').value=member.role||'Mitglied';
  document.getElementById('memberEditNote').textContent='';
  document.getElementById('memberEditNote').classList.remove('error');
  document.getElementById('memberModal').classList.add('show');
}
function closeMemberModal(){document.getElementById('memberModal')?.classList.remove('show');editingMemberId=null}
function syncUserRecord(member,oldUsername=member.username){const users=getUsers();const idx=users.findIndex(u=>u.username===oldUsername);if(idx>=0){users[idx]={...users[idx],name:member.name,role:member.role,rank:member.rank};setUsers(users)}}
function saveMemberChanges(){
  if(!editingMemberId||!canManageMembers())return;
  const actor=currentMember();const members=getMembers();const idx=members.findIndex(m=>m.id===editingMemberId);if(idx<0)return;
  const rank=Number(document.getElementById('editMemberRank').value);const role=document.getElementById('editMemberRole').value;
  if(rank<1||rank>12){showToast('Ungültiger Rang.',false);return}
  if(rank>Number(actor.rank||0)&&actor.role!=='Administrator'){showToast('Du kannst keinen höheren Rang als deinen eigenen vergeben.',false);return}
  if(members[idx].username==='admin'&&role!=='Administrator'){showToast('Der Hauptadministrator bleibt Administrator.',false);return}
  members[idx]={...members[idx],name:document.getElementById('editMemberName').value.trim()||members[idx].name,rank,role};
  setMembers(members); syncUserRecord(members[idx]); renderMembers(); showToast('Mitglied aktualisiert.'); closeMemberModal();
}
function changeMemberPassword(){
  if(!editingMemberId||!canManageMembers())return;const member=getMembers().find(m=>m.id===editingMemberId);if(!member)return;
  const p=prompt(`Neues Passwort für ${member.name}:`);if(p===null)return;if(p.length<6){showToast('Passwort muss mindestens 6 Zeichen haben.',false);return}
  const users=getUsers();const idx=users.findIndex(u=>u.username===member.username);if(idx<0){showToast('Benutzerkonto nicht gefunden.',false);return}
  users[idx].password=p;setUsers(users);showToast('Passwort geändert.');
}
function deleteMember(id){
  if(!canManageMembers())return;const actor=currentMember();const members=getMembers();const member=members.find(m=>m.id===id);if(!member)return;
  if(member.username==='admin'){showToast('Der Hauptadministrator kann nicht gelöscht werden.',false);return}
  if(member.username===actor?.username){showToast('Du kannst dich nicht selbst löschen.',false);return}
  if(Number(member.rank||0)>=Number(actor.rank||0)&&actor.role!=='Administrator'){showToast('Mitglieder mit gleichem oder höherem Rang können nicht gelöscht werden.',false);return}
  if(!confirm(`Mitglied „${member.name}“ wirklich löschen?`))return;
  setMembers(members.filter(m=>m.id!==id));setUsers(getUsers().filter(u=>u.username!==member.username));renderMembers();showToast('Mitglied gelöscht.');
}
document.getElementById('memberModalClose')?.addEventListener('click',closeMemberModal);
document.getElementById('memberModal')?.addEventListener('click',e=>{if(e.target.id==='memberModal')closeMemberModal()});
document.getElementById('saveMemberChanges')?.addEventListener('click',saveMemberChanges);

document.getElementById('deleteMemberBtn')?.addEventListener('click',()=>editingMemberId&&deleteMember(editingMemberId));


// ===== Dashboard Synchronisation =====
function formatRelative(iso){
  const diff=Math.max(0,Date.now()-new Date(iso).getTime());
  const min=Math.floor(diff/60000); if(min<1)return 'gerade eben'; if(min<60)return `vor ${min} Min.`;
  const h=Math.floor(min/60); if(h<24)return `vor ${h} Std.`; const d=Math.floor(h/24); return `vor ${d} Tg.`;
}
function initialsFor(name){return String(name||'').trim().split(/\s+/).map(x=>x[0]||'').join('').slice(0,2).toUpperCase()||'TG'}
function orderLabel(type){return type==='Xenon'?'Xenon':type==='Stance'?'Stance':type==='Urlaub'?'Urlaub':type==='Sanktion'?'Sanktion':'Hausverbot'}
function orderTone(type){return ['Sanktion','Hausverbot'].includes(type)?'warn':'ok'}
function refreshDashboardSync(){
  const members=getMembers();
  const orders=getOrders();
  const online=members.filter(m=>m.online);
  const total=Math.max(members.length,1);
  const onlinePct=Math.round((online.length/total)*100);
  const set=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=v};
  set('dashOnlineCount',online.length); set('dashMemberTotal',`/${members.length}`); set('dashOnlinePercent',`${onlinePct}% Auslastung`); set('dashTeamOnlineText',`${online.length} online`);
  const ob=document.getElementById('dashOnlineBar'); if(ob)ob.style.width=`${onlinePct}%`;
  const todayKey=new Date().toDateString();
  const todayOrders=orders.filter(o=>new Date(o.createdAt).toDateString()===todayKey);
  const activityCount=todayOrders.length;
  set('dashActivityCount',activityCount); set('dashActivityLabel',activityCount===1?'Auftrag heute':'Aufträge heute');
  const ab=document.getElementById('dashActivityBar'); if(ab)ab.style.width=`${Math.min(100,activityCount*10)}%`;
  set('dashActivityTrend',activityCount?`+${activityCount}`:'LIVE');
  const notices=orders.filter(o=>o.type==='Sanktion'||o.type==='Hausverbot').length;
  set('dashNoticeCount',notices); set('dashNoticePill',notices?`${notices} Vorgänge`:'LIVE');
  const nb=document.getElementById('dashNoticeBar'); if(nb)nb.style.width=`${Math.min(100,notices*15)}%`;

  const list=document.getElementById('dashboardEmployeeList');
  if(list){
    list.innerHTML=members.slice(0,8).map(m=>`<div class="employee" data-name="${escapeHtml(m.name)}" data-role="${escapeHtml(String(m.rank||1))}" data-status="${m.online?'online':'offline'}"><i class="${m.online?'':'offline'}"></i><b>${escapeHtml(initialsFor(m.name))}</b><strong>${escapeHtml(m.name)}</strong><span>${escapeHtml(rankLabel(m.rank))}</span><small>${m.online?'Online':'Offline'}</small></div>`).join('') || '<div class="empty-history">Keine Mitglieder vorhanden.</div>';
  }
  const activityList=document.getElementById('dashboardActivityList');
  if(activityList){
    const recent=orders.slice().sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).slice(0,5);
    activityList.innerHTML=recent.map(o=>`<div class="activity-row"><b>${escapeHtml(initialsFor(o.createdBy||o.name))}</b><i class="${orderTone(o.type)}"></i><span>${escapeHtml(o.createdBy||o.name)} hat einen <strong>${escapeHtml(orderLabel(o.type))}-Auftrag</strong> für ${escapeHtml(o.name)} angelegt</span><small>${formatRelative(o.createdAt)}</small><em>›</em></div>`).join('') || '<div class="empty-history">Noch keine Aktivitäten vorhanden.</div>';
  }
  document.getElementById('dashboardActivityOpen')?.replaceChildren(document.createTextNode('Alle Aufträge →'));
}

// Re-render dashboard data after every local change and when another window changes localStorage.
window.addEventListener('storage', refreshDashboardSync);
setInterval(refreshDashboardSync, 700);
document.getElementById('dashboardActivityOpen')?.addEventListener('click',()=>{openPage('mitarbeiter');document.querySelectorAll('.employee-tab').forEach(t=>t.classList.toggle('active',t.dataset.tab==='orders'));document.querySelectorAll('.employee-tab-content').forEach(t=>t.classList.remove('active'));document.getElementById('tab-orders')?.classList.add('active')});

// ===== V24: Unified local data sync for dashboard, announcements and appointments =====
function getStore(key,fallback=[]){try{const v=JSON.parse(localStorage.getItem(key)||'null');return Array.isArray(v)?v:fallback}catch{return fallback}}
function setStore(key,value){localStorage.setItem(key,JSON.stringify(value)); window.dispatchEvent(new Event('topgear-data-change'))}
function getAnnouncements(){return getStore('topgear_announcements',[])}
function getAppointments(){return getStore('topgear_appointments',[])}
function currentDisplayName(){const u=sessionStorage.getItem('topgear_user')||'admin';return getMembers().find(m=>m.username===u)?.name||u}
function canManageContent(){const m=currentMember();return !!m&&(m.role==='Administrator'||Number(m.rank||0)>=3)}
function formatDateDE(iso){const d=new Date(iso+'T00:00:00');return isNaN(d)?iso:d.toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'})}
function appointmentDateValue(a){return new Date(`${a.date}T${a.time||'23:59'}`).getTime()}

function renderAnnouncements(){
 const root=document.getElementById('announcementsList'); if(!root)return;
 const data=getAnnouncements().slice().sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
 root.innerHTML=data.map(a=>`<article class="management-card"><div><div class="section-kicker">ANKÜNDIGUNG · ${formatRelative(a.createdAt)}</div><h3>${escapeHtml(a.title)}</h3><p>${escapeHtml(a.text).replace(/\n/g,'<br>')}</p><div class="management-meta"><span>von ${escapeHtml(a.author)}</span><span>${new Date(a.createdAt).toLocaleDateString('de-DE')}</span></div></div><div class="management-card-actions">${canManageContent()?`<button class="danger-mini" data-delete-announcement="${escapeHtml(a.id)}">Löschen</button>`:''}</div></article>`).join('') || '<div class="empty-management">Noch keine Ankündigungen vorhanden.</div>';
 root.querySelectorAll('[data-delete-announcement]').forEach(b=>b.addEventListener('click',()=>deleteAnnouncement(b.dataset.deleteAnnouncement)));
}
function saveAnnouncement(){
 const title=document.getElementById('announcementTitle')?.value.trim(),text=document.getElementById('announcementText')?.value.trim();
 if(!title||!text){showToast('Bitte Titel und Inhalt ausfüllen.',false);return}
 if(!canManageContent()){showToast('Keine Berechtigung.',false);return}
 const list=getAnnouncements();list.push({id:'ann-'+Date.now(),title,text,author:currentDisplayName(),createdAt:new Date().toISOString()});setStore('topgear_announcements',list);document.getElementById('announcementTitle').value='';document.getElementById('announcementText').value='';renderAnnouncements();refreshDashboardAll();showToast('Ankündigung veröffentlicht.');
}
function deleteAnnouncement(id){if(!canManageContent())return;if(!confirm('Ankündigung wirklich löschen?'))return;setStore('topgear_announcements',getAnnouncements().filter(x=>x.id!==id));renderAnnouncements();refreshDashboardAll();showToast('Ankündigung gelöscht.')}

function renderAppointments(){
 const root=document.getElementById('appointmentsList');if(!root)return;
 const data=getAppointments().slice().sort((a,b)=>appointmentDateValue(a)-appointmentDateValue(b));
 root.innerHTML=data.map(a=>`<article class="management-card"><div><div class="section-kicker">TERMIN · ${escapeHtml(a.time||'')}</div><h3>${escapeHtml(a.title)}</h3><p>${formatDateDE(a.date)} · ${escapeHtml(a.location||'Kein Ort')}</p>${a.note?`<div class="appointment-note-large">${escapeHtml(a.note).replace(/\n/g,'<br>')}</div>`:''}</div><div class="management-card-actions">${canManageContent()?`<button class="danger-mini" data-delete-appointment="${escapeHtml(a.id)}">Löschen</button>`:''}</div></article>`).join('') || '<div class="empty-management">Noch keine Termine vorhanden.</div>';
 root.querySelectorAll('[data-delete-appointment]').forEach(b=>b.addEventListener('click',()=>deleteAppointment(b.dataset.deleteAppointment)));
}
function saveAppointment(){
 const title=document.getElementById('appointmentTitle')?.value.trim(),date=document.getElementById('appointmentDate')?.value,time=document.getElementById('appointmentTime')?.value,location=document.getElementById('appointmentLocation')?.value.trim(),note=document.getElementById('appointmentNote')?.value.trim();
 if(!title||!date||!time){showToast('Bitte Titel, Datum und Uhrzeit ausfüllen.',false);return}
 if(!canManageContent()){showToast('Keine Berechtigung.',false);return}
 const list=getAppointments();list.push({id:'term-'+Date.now(),title,date,time,location,note,author:currentDisplayName(),createdAt:new Date().toISOString()});setStore('topgear_appointments',list);resetAppointmentForm();renderAppointments();refreshDashboardAll();showToast('Termin gespeichert.');
}
function deleteAppointment(id){if(!canManageContent())return;if(!confirm('Termin wirklich löschen?'))return;setStore('topgear_appointments',getAppointments().filter(x=>x.id!==id));renderAppointments();refreshDashboardAll();showToast('Termin gelöscht.')}
function resetAppointmentForm(){['appointmentTitle','appointmentDate','appointmentTime','appointmentLocation','appointmentNote'].forEach(id=>{const el=document.getElementById(id);if(el)el.value=''})}

function renderDashboardAppointments(){
 const root=document.getElementById('dashboardAppointments'); if(!root)return;
 const now=new Date();const start=now.getTime()-3600000;const data=getAppointments().slice().sort((a,b)=>appointmentDateValue(a)-appointmentDateValue(b)).filter(a=>appointmentDateValue(a)>=start).slice(0,4);
 root.innerHTML=data.map((a,i)=>{const d=new Date(`${a.date}T${a.time}`);const month=d.toLocaleDateString('de-DE',{month:'short'}).replace('.','').toUpperCase();const day=d.toLocaleDateString('de-DE',{day:'2-digit'});const isToday=d.toDateString()===now.toDateString();return `<div class="appointment"><b>${day}<span>${month}</span></b><div><strong>${escapeHtml(a.title)}</strong><small>${escapeHtml(a.location||'')}</small></div><em class="${isToday?'today-tag':''}">${escapeHtml(a.time)}</em></div>`}).join('')||'<div class="empty-history">Keine kommenden Termine.</div>';
}
function refreshDashboardAll(){
 refreshDashboardSync();
 renderDashboardAppointments();
 const apps=getAppointments();const ann=getAnnouncements();
 const now=new Date();const today=apps.filter(a=>{const d=new Date(`${a.date}T${a.time||'23:59'}`);return d.toDateString()===now.toDateString()}).length;
 const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v};
 set('dashTodayAppointments',today);set('dashAppointmentFoot',today?`${today} Termin${today===1?'':'e'} heute`:'Keine Termine');
 const bar=document.getElementById('dashAppointmentBar');if(bar)bar.style.width=`${Math.min(100,today*25)}%`;
 const next=apps.slice().sort((a,b)=>appointmentDateValue(a)-appointmentDateValue(b)).find(a=>appointmentDateValue(a)>=Date.now()-3600000);
 set('dashNextAppointment',next?`Nächster ${next.time}`:'Nächster Termin');
 const badge=document.querySelector('.list-title button');
 // show a small live count in system feed without altering existing layout
 const activity=document.getElementById('dashboardActivityList');
 if(activity){
   const orders=getOrders().slice().sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).slice(0,3);
   const feed=[...orders.map(o=>({date:o.createdAt,text:`${o.type}-Auftrag für ${o.name}`,author:o.createdBy||o.name,kind:'AUFTRAG'})),...ann.map(a=>({date:a.createdAt,text:`Ankündigung: ${a.title}`,author:a.author,kind:'NEWS'}))].sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,5);
   activity.innerHTML=feed.map(x=>`<div class="activity-row"><b>${escapeHtml(initialsFor(x.author))}</b><i class="${x.kind==='NEWS'?'ok':'ok'}"></i><span><strong>${escapeHtml(x.kind)}</strong> · ${escapeHtml(x.text)}</span><small>${formatRelative(x.date)}</small><em>›</em></div>`).join('')||'<div class="empty-history">Noch keine Aktivitäten vorhanden.</div>';
 }
}

function syncPageUI(page){
 if(page==='ankuendigungen')renderAnnouncements();
 if(page==='termine')renderAppointments();
 if(page==='mitglieder')renderMembers();
 if(page==='farben')renderCatalogCards();
 refreshDashboardAll();
}

// Replace page switching with a synchronized version while keeping the existing navigation.
const originalOpenPage = openPage;
openPage = function(page){
 const announcementPage=document.getElementById('announcementsPage'), appointmentsPage=document.getElementById('appointmentsPage'), catalogPage=document.getElementById('catalogPage');
 navItems.forEach(x=>x.classList.toggle('active',x.dataset.page===page));
 dashboard.style.display=page==='dashboard'?'block':'none';
 employeePage.classList.toggle('show',page==='mitarbeiter');
 membersPage.classList.toggle('show',page==='mitglieder');
 catalogPage?.classList.toggle('show',page==='farben');
 announcementPage?.classList.toggle('show',page==='ankuendigungen');
 appointmentsPage?.classList.toggle('show',page==='termine');
 eingangPage?.classList.toggle('show',page==='eingang');
 kooperationenPage?.classList.toggle('show',page==='kooperationen');
 otherPage.classList.toggle('show',!['dashboard','mitarbeiter','mitglieder','farben','ankuendigungen','termine','eingang','kooperationen'].includes(page));
 if(pages[page]){pageTitle.textContent=pages[page][0];pageDescription.textContent=pages[page][1]}
 syncPageUI(page);
};

document.getElementById('announcementSave')?.addEventListener('click',saveAnnouncement);
document.getElementById('announcementReset')?.addEventListener('click',()=>{document.getElementById('announcementTitle').value='';document.getElementById('announcementText').value=''});
document.getElementById('newAnnouncementBtn')?.addEventListener('click',()=>document.getElementById('announcementTitle')?.focus());
document.getElementById('appointmentSave')?.addEventListener('click',saveAppointment);
document.getElementById('appointmentReset')?.addEventListener('click',resetAppointmentForm);
document.getElementById('newAppointmentBtn')?.addEventListener('click',()=>document.getElementById('appointmentTitle')?.focus());
document.getElementById('openCalendarFromDash')?.addEventListener('click',()=>openPage('termine'));
document.querySelectorAll('.quick-grid button').forEach(btn=>btn.addEventListener('click',()=>{const key=btn.querySelector('span')?.textContent.trim();if(key==='Neuer Termin')openPage('termine');if(key==='Ankündigung')openPage('ankuendigungen')}));
window.addEventListener('topgear-data-change',refreshDashboardAll);

// Start with seeded demo content only when the stores are empty.
if(!localStorage.getItem('topgear_appointments')){
 const d=new Date(); const iso=(offset)=>{const x=new Date(d);x.setDate(x.getDate()+offset);return x.toISOString().slice(0,10)};
 setStore('topgear_appointments',[
  {id:'demo-t1',title:'Fahrzeugübergabe',date:iso(1),time:'14:00',location:'Werkstatt 02',note:'Übergabe & Abnahme',author:'System',createdAt:new Date().toISOString()},
  {id:'demo-t2',title:'Team-Besprechung',date:iso(2),time:'17:30',location:'Büro',note:'Wöchentlicher Team-Termin',author:'System',createdAt:new Date().toISOString()},
  {id:'demo-t3',title:'Kooperation',date:iso(3),time:'19:00',location:'Paleto Bay',note:'Partnertermin',author:'System',createdAt:new Date().toISOString()}
 ]);
}
if(!localStorage.getItem('topgear_announcements')) setStore('topgear_announcements',[]);

refreshDashboardAll();

// Global search also covers appointments and announcements.
searchEverything = function(query){
  const q=String(query||'').toLowerCase().trim();
  if(!globalResults)return;
  if(!q){globalResults.classList.remove('show');globalResults.innerHTML='';return}
  const members=getMembers().filter(m=>(m.name+' '+m.username+' '+rankLabel(m.rank)+' '+m.role).toLowerCase().includes(q));
  const orders=getOrders().filter(o=>JSON.stringify(o).toLowerCase().includes(q));
  const appointments=getAppointments().filter(a=>JSON.stringify(a).toLowerCase().includes(q));
  const announcements=getAnnouncements().filter(a=>JSON.stringify(a).toLowerCase().includes(q));
  const catalog=getCatalog().filter(a=>JSON.stringify(a).toLowerCase().includes(q));
  const nav=navItems.filter(n=>n.textContent.toLowerCase().includes(q));
  let html='';
  const section=(title,items)=>items?`<div class="global-result-section"><span>${title}</span>${items}</div>`:'';
  if(members.length) html+=section('MITGLIEDER',members.slice(0,6).map(m=>`<button class="global-result" data-search-member="${escapeHtml(m.id)}"><b>${escapeHtml(m.name)}</b><small>${escapeHtml(rankLabel(m.rank))} · ${escapeHtml(m.role)}</small></button>`).join(''));
  if(orders.length) html+=section('AUFTRÄGE',orders.slice().reverse().slice(0,8).map(o=>`<button class="global-result" data-search-order="${escapeHtml(o.id)}"><b>${escapeHtml(o.name)}</b><small>${escapeHtml(o.type)} · ${escapeHtml(o.detail||'')}</small></button>`).join(''));
  if(appointments.length) html+=section('TERMINE',appointments.slice().sort((a,b)=>appointmentDateValue(a)-appointmentDateValue(b)).slice(0,6).map(a=>`<button class="global-result" data-search-appointment="${escapeHtml(a.id)}"><b>${escapeHtml(a.title)}</b><small>${formatDateDE(a.date)} · ${escapeHtml(a.time)}</small></button>`).join(''));
  if(announcements.length) html+=section('ANKÜNDIGUNGEN',announcements.slice().reverse().slice(0,6).map(a=>`<button class="global-result" data-search-announcement="${escapeHtml(a.id)}"><b>${escapeHtml(a.title)}</b><small>${escapeHtml(a.author)}</small></button>`).join(''));
  if(catalog.length) html+=section('FARBKATALOG',catalog.slice(0,6).map(a=>`<button class="global-result" data-search-catalog="${escapeHtml(a.id)}"><b>${escapeHtml(a.name)}</b><small>${escapeHtml(a.category)} · ${escapeHtml(a.primary)}</small></button>`).join(''));
  if(nav.length) html+=section('BEREICHE',nav.slice(0,5).map(n=>`<button class="global-result" data-search-page="${escapeHtml(n.dataset.page)}"><b>${escapeHtml(n.textContent.trim())}</b><small>Bereich öffnen</small></button>`).join(''));
  globalResults.innerHTML=html||'<div class="global-empty">Keine Ergebnisse gefunden.</div>';globalResults.classList.add('show');
  globalResults.querySelectorAll('[data-search-page]').forEach(b=>b.addEventListener('click',()=>{openPage(b.dataset.searchPage);globalSearch.value='';searchEverything('')}));
  globalResults.querySelectorAll('[data-search-member]').forEach(b=>b.addEventListener('click',()=>{openPage('mitglieder');document.getElementById('memberSearch').value=getMembers().find(x=>x.id===b.dataset.searchMember)?.name||'';renderMembers();globalSearch.value='';searchEverything('')}));
  globalResults.querySelectorAll('[data-search-order]').forEach(b=>b.addEventListener('click',()=>{openPage('mitarbeiter');document.querySelectorAll('.employee-tab').forEach(t=>t.classList.toggle('active',t.dataset.tab==='orders'));document.querySelectorAll('.employee-tab-content').forEach(t=>t.classList.remove('active'));document.getElementById('tab-orders')?.classList.add('active');renderOrders();globalSearch.value='';searchEverything('')}));
  globalResults.querySelectorAll('[data-search-appointment]').forEach(b=>b.addEventListener('click',()=>{openPage('termine');document.querySelectorAll('[data-search-appointment]');setTimeout(()=>document.querySelector(`#appointmentsList [data-delete-appointment="${b.dataset.searchAppointment}"]`)?.closest('.management-card')?.scrollIntoView({behavior:'smooth',block:'center'}),30);globalSearch.value='';searchEverything('')}));
  globalResults.querySelectorAll('[data-search-announcement]').forEach(b=>b.addEventListener('click',()=>{openPage('ankuendigungen');setTimeout(()=>document.querySelector(`#announcementsList [data-delete-announcement="${b.dataset.searchAnnouncement}"]`)?.closest('.management-card')?.scrollIntoView({behavior:'smooth',block:'center'}),30);globalSearch.value='';searchEverything('')}));
  globalResults.querySelectorAll('[data-search-catalog]').forEach(b=>b.addEventListener('click',()=>{openPage('farben');globalSearch.value='';searchEverything('')}));
};


// ===== TopGear V10 · Zentrale Inhalte =====
async function apiRequest(path,options={}){const token=getApiToken();const response=await fetch(`${API_BASE}${path}`,{...options,headers:{'Content-Type':'application/json',...(options.headers||{}),...(token?{Authorization:`Bearer ${token}`}:{})}});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||`API Fehler ${response.status}`);return data}
async function syncRulesFromApi(){try{const d=await apiRequest('/api/content/rules');if(d.content){setStoredJson(RULES_KEY,d.content);hydrateRulesUI()}}catch{}}
async function saveRulesToApi(content){try{await apiRequest('/api/content/rules',{method:'PATCH',body:JSON.stringify({content})})}catch(err){showToast(err.message||'Dienstordnung konnte nicht zentral gespeichert werden.',false)}}
async function syncCoopsFromApi(){try{const d=await apiRequest('/api/cooperations');if(Array.isArray(d.cooperations)){setStoredJson(COOPS_KEY,d.cooperations);renderCoops()}}catch{}}
async function saveCoopToApi(c,index=null){try{if(index===null){const d=await apiRequest('/api/cooperations',{method:'POST',body:JSON.stringify(c)});return d.cooperation?.id||null}else{const a=getCoops();const id=a[index]?.id;if(id){const d=await apiRequest(`/api/cooperations/${id}`,{method:'PATCH',body:JSON.stringify(c)});return d.cooperation?.id||id}}}catch(err){showToast(err.message||'Kooperation konnte nicht zentral gespeichert werden.',false);return null}}
async function deleteCoopFromApi(index){try{const a=getCoops(),id=a[index]?.id;if(id)await apiRequest(`/api/cooperations/${id}`,{method:'DELETE'})}catch(err){showToast(err.message||'Kooperation konnte nicht zentral gelöscht werden.',false)}}
async function syncSupportFromApi(){try{const d=await apiRequest('/api/support');if(Array.isArray(d.tickets)){setStoredJson(SUPPORT_KEY,d.tickets);renderSupport()}}catch{}}
async function saveSupportToApi(ticket){try{const d=await apiRequest('/api/support',{method:'POST',body:JSON.stringify(ticket)});return d.ticket||null}catch(err){showToast(err.message||'Support-Anfrage konnte nicht zentral gespeichert werden.',false);return null}}

// ===== TopGear V10 · PC-Zeit / Wetter =====
const SUPPORT_KEY='topgear_support_requests';
const RULES_KEY='topgear_rules_content';
const COOPS_KEY='topgear_cooperations';
const DISCORD_URL='https://discord.com/app';
let editingCoopIndex=null;
const defaultRules={
 intro:'Diese Dienstordnung regelt das Verhalten sowie die Pflichten und Rechte aller Mitarbeiter von Top Gear Performance. Jeder Mitarbeiter ist verpflichtet, diese Dienstordnung zu kennen und einzuhalten. Verstöße können arbeitsrechtliche Konsequenzen nach sich ziehen.',
 leitbild:'Top Gear Performance steht für:\n🔧 Hochwertigen Fahrzeugservice\n🤝 Professionellen, freundlichen und respektvollen Umgang mit Kunden\n📋 Saubere und transparente Arbeitsabläufe\n\nUnser Ziel ist es, einer der führenden Tuning- und Performance-Betriebe in Los Santos zu sein. 🏎️💨',
 hierarchie:'12 – Inhaber / Geschäftsführer 👑\nGesamtverantwortung für den Betrieb\n\n11 – Betriebsleiter / Manager 📊\nLeitung des Tagesgeschäfts · Ansprechpartner für Mitarbeiter\n\n10 – Meistermechaniker 🛠️\nFachliche Aufsicht · Ausbildung neuer Mitarbeiter\n\n9 – Mechaniker 🔧\nDurchführung von Reparaturen und Tuning\n\n1–7 – Azubi / Praktikant 📚\nUnterstützung der Mechaniker · Lernen unter Aufsicht',
 anwesenheit:'📡 Dienstbeginn: Einstempeln sowie GPS und Funk aktivieren\nDienstende: Ausstempeln sowie GPS und Funk deaktivieren\nLängere Abwesenheiten sind vorab bei der Leitung zu melden\nWährend des Dienstes besteht Pflicht zur Erreichbarkeit über Funk, GPS oder Telefon',
 auftreten:'Während des Dienstes ist die vorgeschriebene Arbeitskleidung zu tragen\n🚫 Masken, unrealistische Outfits sowie das Mitführen von Waffen sind im Dienst untersagt',
 kunden:'Kunden sind stets respektvoll und freundlich zu behandeln\n❌ Abzocke, Betrug oder unrealistisches Verhalten sind streng verboten\nBeschwerden sind ruhig und professionell zu klären',
 arbeitsweise:'Fahrzeuge dürfen nur mit Zustimmung des Kunden bearbeitet werden\nTuning und Reparaturen sind nachvollziehbar und transparent durchzuführen',
 handbook:'https://docs.google.com/document/d/1U77FA7cIyNeuDMlUH9W-oi1bo0xpeprtrXLdQLEmx2k/edit?tab=t.0'
};
const defaultCoops=[
 {name:'COMISION MOTORS',description:'Wir von Top Gear freuen uns sehr, eine neue Zusammenarbeit mit COMISION MOTORS bekanntzugeben.',benefit:'15 % Rabatt auf alle Fahrzeuge',warning:'Die Rabatte gelten nur mit Dienstkleidung.',voucher:'',image:'https://media.discordapp.net/attachments/1480732032891093022/1535655895772430459/COMISION_MOTORS.png?ex=6aabf900&is=6aaaa780&hm=03883102d91ca70f834dee62a0ead25b3e153a367ff8502abfb98fbf6a615f15&=&format=webp&quality=lossless'},
 {name:'Mister Taxi',description:'Wir von Top Gear freuen uns sehr, eine neue Zusammenarbeit mit dem Mister Taxi bekanntzugeben.',benefit:'15 % Rabatt auf Arbeitsfahrzeuge',warning:'Die Rabatte gelten nur gegen Vorlage eines gültigen Dienstausweises. 🪪',voucher:'Monatlich 20 Gutscheine (1× pro Person) für eine kostenlose Fahrt. Beim Einsteigen erwähnen, dass ihr Top Gear Mitarbeiter seid, und den Gutschein abgeben.',image:'https://media.discordapp.net/attachments/1480732032891093022/1541489578643300464/cc.png?ex=6aac1a0b&is=6aaac88b&hm=2bb670600e7eb0b5e39faccf6cbdaeae66c368578114dec20643e24c9e740c40&=&format=webp&quality=lossless'}
];
function getStoredJson(key,fallback){try{const raw=localStorage.getItem(key);return raw?JSON.parse(raw):fallback}catch{return fallback}}
function setStoredJson(key,value){localStorage.setItem(key,JSON.stringify(value))}
function canEditContent(){const m=currentMember();return !!m&&(m.role==='Administrator'||Number(m.rank||0)>=10)}
function updatePcTime(){const e=document.getElementById('pcTime'),hero=document.getElementById('heroLocalWeather');const use=document.getElementById('settingUseTime')?.checked??true;if(!use)return;const now=new Date();const time=now.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});if(e)e.textContent=time;if(hero){const temp=document.getElementById('settingsTemp')?.textContent||'--°C';hero.textContent=`${time} · ${temp}`}}
setInterval(updatePcTime,1000);updatePcTime();
async function loadLocalWeather(){
 const h=document.getElementById('settingsTemp'), hero=document.getElementById('heroLocalWeather');
 if(h)h.textContent='…';
 if(!navigator.geolocation){if(h)h.textContent='--°C';return}
 navigator.geolocation.getCurrentPosition(async pos=>{try{const {latitude,longitude}=pos.coords;localStorage.setItem('topgear_weather_location',JSON.stringify({latitude,longitude}));const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m&timezone=auto`);const d=await r.json();const t=Math.round(Number(d.current?.temperature_2m));const text=Number.isFinite(t)?`${t}°C`:'--°C';if(h)h.textContent=text;document.getElementById('heroLocalWeather')?.setAttribute('data-temp',text);updatePcTime()}catch{if(h)h.textContent='--°C';updatePcTime()}},()=>{if(h)h.textContent='--°C';updatePcTime()},{enableHighAccuracy:false,timeout:8000,maximumAge:600000});
}
function applyAnimationSetting(){document.body.classList.toggle('no-animations',!document.getElementById('settingAnimations')?.checked)}

// ===== Zentrale Mitglieder aus Railway =====
async function syncMembersFromApi(){
 const token=getApiToken(); if(!token)return;
 try{const response=await fetch(`${API_BASE}/api/members`,{headers:{Authorization:`Bearer ${token}`}});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'Mitglieder konnten nicht geladen werden');const members=(data.members||[]).map(m=>({id:String(m.id),name:m.name||m.display_name||m.username,username:m.username,role:m.role||m.software_role||'Mitglied',rank:Number(m.rank||1),online:!!m.online}));setMembers(members);const apiUser=getApiUser();const self=members.find(m=>String(m.id)===String(apiUser?.id));if(self&&apiUser){setApiSession({...apiUser,display_name:self.name,name:self.name,rank:self.rank,software_role:self.role,online:self.online},getApiToken())}window.dispatchEvent(new Event('topgear-members-sync'));showToast('Mitgliederliste aktualisiert.')}catch(err){showToast(err.message||'Mitglieder konnten nicht geladen werden.',false)}
}
window.addEventListener('topgear-members-sync',()=>{renderMembers();refreshDashboardAll()});

// ===== Regeln =====
function getRules(){return {...defaultRules,...getStoredJson(RULES_KEY,{})}}
function renderRulesPage(){const r=getRules();const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v};set('rulesIntroText',r.intro)}
function openRulesEditor(){if(!canEditContent()){showToast('Keine Berechtigung.',false);return}const r=getRules();const vals=[['rulesEditIntro',r.intro],['rulesEditLeitbild',r.leitbild],['rulesEditHierarchie',r.hierarchie],['rulesEditAnwesenheit',r.anwesenheit],['rulesEditAuftreten',r.auftreten],['rulesEditKunden',r.kunden],['rulesEditArbeitsweise',r.arbeitsweise],['rulesEditHandbook',r.handbook]];vals.forEach(([id,v])=>{const e=document.getElementById(id);if(e)e.value=v||''});document.getElementById('rulesEditorModal')?.classList.add('show')}
function closeRulesEditor(){document.getElementById('rulesEditorModal')?.classList.remove('show')}
async function saveRules(){if(!canEditContent())return;const r={intro:document.getElementById('rulesEditIntro').value.trim(),leitbild:document.getElementById('rulesEditLeitbild').value.trim(),hierarchie:document.getElementById('rulesEditHierarchie').value.trim(),anwesenheit:document.getElementById('rulesEditAnwesenheit').value.trim(),auftreten:document.getElementById('rulesEditAuftreten').value.trim(),kunden:document.getElementById('rulesEditKunden').value.trim(),arbeitsweise:document.getElementById('rulesEditArbeitsweise').value.trim(),handbook:document.getElementById('rulesEditHandbook').value.trim()};setStoredJson(RULES_KEY,r);hydrateRulesUI();await saveRulesToApi(r);closeRulesEditor();showToast('Dienstordnung gespeichert.');}

document.getElementById('editRulesBtn')?.addEventListener('click',openRulesEditor);document.getElementById('rulesEditorClose')?.addEventListener('click',closeRulesEditor);document.getElementById('rulesEditorCancel')?.addEventListener('click',closeRulesEditor);document.getElementById('rulesEditorSave')?.addEventListener('click',saveRules);document.getElementById('rulesEditorModal')?.addEventListener('click',e=>{if(e.target.id==='rulesEditorModal')closeRulesEditor()});

// ===== Kooperationen =====
function getCoops(){return getStoredJson(COOPS_KEY,defaultCoops)}
function renderCoops(){const root=document.getElementById('coopGrid');if(!root)return;const coops=getCoops();const edit=canEditContent();root.innerHTML=coops.map((c,i)=>`<article class="coop-card"><div class="coop-image">${c.image?`<img src="${escapeHtml(c.image)}" alt="${escapeHtml(c.name)}">`:''}<span>🤝</span></div><div class="coop-body"><div class="section-kicker">KOOPERATION ${String(i+1).padStart(2,'0')}</div><h2>${escapeHtml(c.name)}</h2><p>${escapeHtml(c.description).replace(/\n/g,'<br>')}</p>${c.benefit?`<div class="benefit"><b>🚗 ${escapeHtml(c.benefit)}</b></div>`:''}${c.warning?`<div class="coop-warning">⚠️ ${escapeHtml(c.warning).replace(/\n/g,'<br>')}</div>`:''}${c.voucher?`<div class="voucher-box"><b>🎟️ Zusatzinformation</b><p>${escapeHtml(c.voucher).replace(/\n/g,'<br>')}</p></div>`:''}<div class="management-card-actions coop-actions">${edit?`<button class="manage-mini" data-edit-coop="${i}">Bearbeiten</button><button class="danger-mini" data-delete-coop="${i}">Löschen</button>`:''}</div></div></article>`).join('')||'<div class="empty-management">Noch keine Kooperationen vorhanden.</div>';root.querySelectorAll('[data-edit-coop]').forEach(b=>b.addEventListener('click',()=>openCoopEditor(Number(b.dataset.editCoop))));root.querySelectorAll('[data-delete-coop]').forEach(b=>b.addEventListener('click',async()=>{if(!confirm('Kooperation wirklich löschen?'))return;const index=Number(b.dataset.deleteCoop);await deleteCoopFromApi(index);const a=getCoops();a.splice(index,1);setStoredJson(COOPS_KEY,a);renderCoops()}))}
function openCoopEditor(index=null){if(!canEditContent()){showToast('Keine Berechtigung.',false);return}editingCoopIndex=index;const c=index===null?{name:'',description:'',benefit:'',warning:'',voucher:'',image:''}:getCoops()[index];document.getElementById('coopEditorTitle').textContent=index===null?'Kooperation hinzufügen':'Kooperation bearbeiten';[['coopEditName',c.name],['coopEditDescription',c.description],['coopEditBenefit',c.benefit],['coopEditWarning',c.warning],['coopEditVoucher',c.voucher],['coopEditImage',c.image]].forEach(([id,v])=>document.getElementById(id).value=v||'');document.getElementById('coopEditorModal').classList.add('show')}
function closeCoopEditor(){document.getElementById('coopEditorModal')?.classList.remove('show');editingCoopIndex=null}
async function saveCoop(){if(!canEditContent())return;const c={name:document.getElementById('coopEditName').value.trim(),description:document.getElementById('coopEditDescription').value.trim(),benefit:document.getElementById('coopEditBenefit').value.trim(),warning:document.getElementById('coopEditWarning').value.trim(),voucher:document.getElementById('coopEditVoucher').value.trim(),image:document.getElementById('coopEditImage').value.trim()};if(!c.name){showToast('Bitte Namen eintragen.',false);return}const a=getCoops();const idx=editingCoopIndex;const id=await saveCoopToApi(c,idx);if(idx===null){c.id=id;a.push(c)}else{c.id=id||a[idx]?.id;a[idx]=c}setStoredJson(COOPS_KEY,a);closeCoopEditor();renderCoops();showToast('Kooperation gespeichert.')}
document.getElementById('addCoopBtn')?.addEventListener('click',()=>openCoopEditor());document.getElementById('coopEditorClose')?.addEventListener('click',closeCoopEditor);document.getElementById('coopEditorCancel')?.addEventListener('click',closeCoopEditor);document.getElementById('coopEditorSave')?.addEventListener('click',saveCoop);document.getElementById('coopEditorModal')?.addEventListener('click',e=>{if(e.target.id==='coopEditorModal')closeCoopEditor()});

// inject editable rule content after page is loaded
function hydrateRulesUI(){const r=getRules();const q=(sel,val,field='textContent')=>{const e=document.querySelector(sel);if(e)e[field]=val};const cards=document.querySelectorAll('#eingangPage .rule-card');if(cards.length>=7){const p0=cards[0].querySelector('p');if(p0)p0.textContent=r.leitbild.split('\n')[0];const ul0=cards[0].querySelector('ul');if(ul0)ul0.innerHTML=r.leitbild.split('\n').filter(x=>x.trim()).slice(1,4).map(x=>`<li>${escapeHtml(x)}</li>`).join('');const quote=cards[0].querySelector('.rule-quote');if(quote)quote.textContent=r.leitbild.split('\n').slice(4).join(' ').trim();const rank=cards[1].querySelector('.rank-list');if(rank)rank.innerHTML=r.hierarchie.split(/\n\n+/).map(block=>{const lines=block.split('\n');return `<div><b>${escapeHtml(lines[0]||'')}</b><small>${escapeHtml(lines.slice(1).join(' · '))}</small></div>`}).join('');const map=[[2,r.anwesenheit],[3,r.auftreten],[4,r.kunden],[5,r.arbeitsweise]];map.forEach(([i,text])=>{const ul=cards[i]?.querySelector('ul');if(ul)ul.innerHTML=text.split(/\n+/).filter(Boolean).map(x=>`<li>${escapeHtml(x)}</li>`).join('')});const intro=document.querySelector('#eingangPage .notice-card p');if(intro)intro.textContent=r.intro;const link=document.querySelector('#eingangPage .handbook-card a');if(link)link.href=r.handbook||defaultRules.handbook}}
hydrateRulesUI();renderCoops();

// ===== Support =====
function getSupport(){return getStoredJson(SUPPORT_KEY,[])}
function renderSupport(){const root=document.getElementById('supportList');if(!root)return;const items=getSupport();root.innerHTML=items.slice().reverse().map(x=>`<article class="support-item"><div><span class="support-state">${escapeHtml(x.status)}</span><h3>${escapeHtml(x.subject)}</h3><p>${escapeHtml(x.message)}</p><small>${escapeHtml(x.category)} · ${new Date(x.createdAt).toLocaleString('de-DE')}</small></div><button class="danger-mini" data-support-del="${escapeHtml(x.id)}">Löschen</button></article>`).join('')||'<div class="empty-management">Noch keine Support-Anfragen.</div>';root.querySelectorAll('[data-support-del]').forEach(b=>b.addEventListener('click',()=>{if(!confirm('Support-Anfrage löschen?'))return;setStoredJson(SUPPORT_KEY,getSupport().filter(x=>x.id!==b.dataset.supportDel));renderSupport()}))}
async function saveSupport(){const subject=document.getElementById('supportSubject').value.trim(),category=document.getElementById('supportCategory').value,message=document.getElementById('supportMessage').value.trim();if(!subject||!message){showToast('Bitte Betreff und Nachricht ausfüllen.',false);return}const ticket={subject,category,message,status:'Offen'};const remote=await saveSupportToApi(ticket);const a=getSupport();a.push(remote||{id:'sup-'+Date.now(),...ticket,createdAt:new Date().toISOString(),author:currentDisplayName()});setStoredJson(SUPPORT_KEY,a);document.getElementById('supportSubject').value='';document.getElementById('supportMessage').value='';renderSupport();showToast('Support-Anfrage erstellt.')}
document.getElementById('supportSave')?.addEventListener('click',saveSupport);document.getElementById('supportReset')?.addEventListener('click',()=>{document.getElementById('supportSubject').value='';document.getElementById('supportMessage').value=''});document.getElementById('supportDiscordBtn')?.addEventListener('click',()=>window.electronAPI?.openExternal?window.electronAPI.openExternal(DISCORD_URL):window.open(DISCORD_URL,'_blank'));

// ===== Discord =====
document.getElementById('discordOpenBtn')?.addEventListener('click',()=>window.electronAPI?.openExternal?window.electronAPI.openExternal(DISCORD_URL):window.open(DISCORD_URL,'_blank'));
document.getElementById('discordConnectBtn')?.addEventListener('click',async()=>{try{const r=await fetch(`${API_BASE}/api/discord/start`,{headers:{Authorization:`Bearer ${getApiToken()}`}});if(r.ok){const d=await r.json();if(d.url){window.electronAPI?.openExternal?window.electronAPI.openExternal(d.url):window.open(d.url,'_blank');return}}showToast('Discord-OAuth2 ist in der API noch nicht eingerichtet.',false)}catch{showToast('Discord-Verbindung konnte nicht gestartet werden.',false)}});

// ===== Einstellungen =====
const settingKeys=['topgear_use_time','topgear_notifications','topgear_animations'];
function loadSettings(){const get=(k,def=true)=>localStorage.getItem(k)===null?def:localStorage.getItem(k)==='true';document.getElementById('settingUseTime').checked=get(settingKeys[0],true);document.getElementById('settingNotifications').checked=get(settingKeys[1],true);document.getElementById('settingAnimations').checked=get(settingKeys[2],true);applyAnimationSetting();const u=getApiUser()||{};document.getElementById('settingsUserName').textContent=u.display_name||u.name||u.username||'Benutzer';document.getElementById('settingsUserMeta').textContent=`@${u.username||''} · Rang ${u.rank||1} · ${u.software_role||u.role||'Mitglied'}`;updatePcTime()}
['settingUseTime','settingNotifications','settingAnimations'].forEach((id,i)=>document.getElementById(id)?.addEventListener('change',e=>{localStorage.setItem(settingKeys[i],String(e.target.checked));applyAnimationSetting();updatePcTime()}));
document.getElementById('weatherRefreshBtn')?.addEventListener('click',loadLocalWeather);document.getElementById('weatherResetBtn')?.addEventListener('click',()=>{localStorage.removeItem('topgear_weather_location');document.getElementById('settingsTemp').textContent='--°C';updatePcTime()});
document.getElementById('apiTestBtn')?.addEventListener('click',async()=>{const s=document.getElementById('apiSettingsStatus');try{const r=await fetch(`${API_BASE}/health`);const d=await r.json();s.textContent=d.ok?'Verbunden':'Fehler'}catch{s.textContent='Nicht erreichbar'}});
document.getElementById('settingsLogoutBtn')?.addEventListener('click',logout);

window.addEventListener('topgear-data-change',()=>{renderCoops();hydrateRulesUI();renderSupport()});

// Ensure current API user is present before members sync.
function seedCurrentApiUser(){const u=getApiUser();if(!u)return;const m={id:String(u.id||'self'),name:u.display_name||u.name||u.username,username:u.username,role:u.software_role||u.role||'Mitglied',rank:Number(u.rank||1),online:true};const members=getStoredJson('topgear_members',[]);if(!members.some(x=>x.username===m.username))setMembers([m,...members.filter(x=>x.username!==m.username)]);}
seedCurrentApiUser();
if(getApiToken()){
  apiHeartbeat();
  syncMembersFromApi();syncRulesFromApi();syncCoopsFromApi();syncSupportFromApi();syncCatalogFromApi();
  setInterval(()=>{
    apiHeartbeat();
    syncMembersFromApi();
  },30000);
}
loadSettings();loadLocalWeather();renderSupport();updateUserUI();updatePcTime();

// Update final openPage override with new pages
const oldOpenPageV10=openPage;
openPage=function(page){
 const announcementPage=document.getElementById('announcementsPage'),appointmentsPage=document.getElementById('appointmentsPage'),catalogPage=document.getElementById('catalogPage');
 navItems.forEach(x=>x.classList.toggle('active',x.dataset.page===page));
 dashboard.style.display=page==='dashboard'?'block':'none';employeePage.classList.toggle('show',page==='mitarbeiter');membersPage.classList.toggle('show',page==='mitglieder');catalogPage?.classList.toggle('show',page==='farben');announcementPage?.classList.toggle('show',page==='ankuendigungen');appointmentsPage?.classList.toggle('show',page==='termine');eingangPage?.classList.toggle('show',page==='eingang');kooperationenPage?.classList.toggle('show',page==='kooperationen');document.getElementById('supportPage')?.classList.toggle('show',page==='support');document.getElementById('discordPage')?.classList.toggle('show',page==='discord');document.getElementById('settingsPage')?.classList.toggle('show',page==='settings');
 otherPage.classList.toggle('show',!['dashboard','mitarbeiter','mitglieder','farben','ankuendigungen','termine','eingang','kooperationen','support','discord','settings'].includes(page));
 if(pages[page]){pageTitle.textContent=pages[page][0];pageDescription.textContent=pages[page][1]}
 if(page==='mitglieder')renderMembers();if(page==='farben')renderCatalogCards();if(page==='support'){renderSupport();syncSupportFromApi()}if(page==='discord'){}if(page==='settings')loadSettings();if(page==='eingang'){hydrateRulesUI();syncRulesFromApi()}if(page==='kooperationen'){renderCoops();syncCoopsFromApi()}refreshDashboardAll();
};

refreshDashboardAll();

// ===== TopGear V11 · Zentrale Ankündigungen, Termine, Reaktionen & Benachrichtigungen =====
(function installV11Features(){
  const token = () => getApiToken();

  const safeJsonArray = (value) => Array.isArray(value) ? value : [];
  const normalizeResponses = (r) => ({
    yes: safeJsonArray(r?.yes),
    no: safeJsonArray(r?.no),
    mine: r?.mine || null
  });
  const normalizeAnnouncement = (a) => ({
    id: String(a.id),
    title: a.title || '',
    text: a.text ?? a.content ?? '',
    author: a.author || 'Unbekannt',
    createdAt: a.createdAt || new Date().toISOString(),
    responses: normalizeResponses(a.responses)
  });
  const normalizeAppointment = (a) => ({
    id: String(a.id),
    title: a.title || '',
    date: String(a.date || '').slice(0,10),
    time: a.time || '',
    location: a.location || '',
    note: a.note ?? a.description ?? '',
    author: a.author || 'Unbekannt',
    createdAt: a.createdAt || new Date().toISOString(),
    responses: normalizeResponses(a.responses)
  });

  function responseMarkup(r){
    r = normalizeResponses(r);
    const yesNames = r.yes.map(x => x.name).filter(Boolean);
    const noNames = r.no.map(x => x.name).filter(Boolean);
    return `<div class="event-rsvp-summary">
      <div class="event-rsvp-line yes"><b>✅ Dabei (${yesNames.length})</b><span>${yesNames.length ? yesNames.map(escapeHtml).join(', ') : 'Noch niemand'}</span></div>
      <div class="event-rsvp-line no"><b>❌ Nicht dabei (${noNames.length})</b><span>${noNames.length ? noNames.map(escapeHtml).join(', ') : 'Noch niemand'}</span></div>
    </div>`;
  }

  function reactionButtons(type, item){
    const r = normalizeResponses(item.responses);
    const base = type === 'announcement' ? 'announcement' : 'appointment';
    return `<div class="event-rsvp-actions">
      <button class="rsvp-btn yes ${r.mine==='yes'?'selected':''}" data-rsvp-type="${base}" data-rsvp-id="${escapeHtml(item.id)}" data-rsvp="yes">✅ Ich komme</button>
      <button class="rsvp-btn no ${r.mine==='no'?'selected':''}" data-rsvp-type="${base}" data-rsvp-id="${escapeHtml(item.id)}" data-rsvp="no">❌ Ich komme nicht</button>
      ${r.mine ? `<button class="rsvp-btn clear" data-rsvp-type="${base}" data-rsvp-id="${escapeHtml(item.id)}" data-rsvp="clear">↩ Antwort löschen</button>` : ''}
    </div>`;
  }

  function wireRSVP(root){
    root?.querySelectorAll('[data-rsvp]').forEach(btn=>btn.addEventListener('click',async()=>{
      const type=btn.dataset.rsvpType, id=btn.dataset.rsvpId, response=btn.dataset.rsvp;
      try{
        const d = response === 'clear'
          ? await apiRequest(`/api/events/${type}s/${id}/respond`, {method:'DELETE'})
          : await apiRequest(`/api/events/${type}s/${id}/respond`, {method:'POST', body:JSON.stringify({response})});
        const key = type === 'announcement' ? 'topgear_announcements' : 'topgear_appointments';
        const arr = getStore(key,[]).map(x=>String(x.id)===String(id)?{...x,responses:normalizeResponses(d)}:x);
        setStore(key,arr);
        if(type==='announcement') renderAnnouncements(); else renderAppointments();
        refreshDashboardAll();
        showToast(response === 'yes' ? 'Du bist als dabei eingetragen.' : response === 'no' ? 'Du bist als nicht dabei eingetragen.' : 'Antwort gelöscht.');
      }catch(err){ showToast(err.message||'Reaktion konnte nicht gespeichert werden.',false); }
    }));
  }

  async function syncAnnouncementsV11(){
    if(!token()) return;
    try{
      const d=await apiRequest('/api/events/announcements');
      const items=safeJsonArray(d.announcements).map(normalizeAnnouncement);
      setStore('topgear_announcements',items);
      renderAnnouncements();
      updateNotificationUI();
    }catch(err){ /* API errors are shown when saving; background sync stays quiet */ }
  }

  async function syncAppointmentsV11(){
    if(!token()) return;
    try{
      const d=await apiRequest('/api/events/appointments');
      const items=safeJsonArray(d.appointments).map(normalizeAppointment);
      setStore('topgear_appointments',items);
      renderAppointments();
      updateNotificationUI();
    }catch(err){ }
  }

  // Replace local-only content functions with centralized API versions.
  getAnnouncements = function(){ return getStore('topgear_announcements',[]).map(normalizeAnnouncement); };
  getAppointments = function(){ return getStore('topgear_appointments',[]).map(normalizeAppointment); };

  renderAnnouncements = function(){
    const root=document.getElementById('announcementsList'); if(!root)return;
    const data=getAnnouncements().slice().sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
    root.innerHTML=data.map(a=>`<article class="management-card event-card announcement-event-card">
      <div class="event-card-main">
        <div class="section-kicker">ANKÜNDIGUNG · ${formatRelative(a.createdAt)}</div>
        <h3 class="announcement-big-title">${escapeHtml(a.title)}</h3>
        <div class="announcement-event-text">${escapeHtml(a.text).replace(/\n/g,'<br>')}</div>
        <div class="management-meta"><span>von ${escapeHtml(a.author)}</span><span>${new Date(a.createdAt).toLocaleDateString('de-DE')}</span></div>
        ${reactionButtons('announcement',a)}
        ${responseMarkup(a.responses)}
      </div>
      <div class="management-card-actions">${canManageContent()?`<button class="manage-mini" data-edit-announcement="${escapeHtml(a.id)}">Bearbeiten</button><button class="danger-mini" data-delete-announcement="${escapeHtml(a.id)}">Löschen</button>`:''}</div>
    </article>`).join('') || '<div class="empty-management">Noch keine Ankündigungen vorhanden.</div>';
    root.querySelectorAll('[data-delete-announcement]').forEach(b=>b.addEventListener('click',()=>deleteAnnouncement(b.dataset.deleteAnnouncement)));
    root.querySelectorAll('[data-edit-announcement]').forEach(b=>b.addEventListener('click',()=>openAnnouncementEditorV11(b.dataset.editAnnouncement)));
    wireRSVP(root);
  };

  let editingAnnouncementId=null;
  window.openAnnouncementEditorV11=function(id){
    if(!canManageContent()){showToast('Keine Berechtigung.',false);return;}
    const a=getAnnouncements().find(x=>String(x.id)===String(id)); if(!a)return;
    editingAnnouncementId=String(id);
    const title=document.getElementById('announcementTitle'), text=document.getElementById('announcementText'), save=document.getElementById('announcementSave');
    if(title)title.value=a.title; if(text)text.value=a.text; if(save)save.textContent='Änderung speichern';
    title?.focus();
  };

  saveAnnouncement = async function(){
    const title=document.getElementById('announcementTitle')?.value.trim(), text=document.getElementById('announcementText')?.value.trim();
    if(!title||!text){showToast('Bitte Titel und Inhalt ausfüllen.',false);return}
    if(!canManageContent()){showToast('Keine Berechtigung.',false);return}
    try{
      const path=editingAnnouncementId?`/api/events/announcements/${editingAnnouncementId}`:'/api/events/announcements';
      const method=editingAnnouncementId?'PATCH':'POST';
      await apiRequest(path,{method,body:JSON.stringify({title,content:text})});
      try{
        await apiRequest('/api/discord/action',{
          method:'POST',
          body:JSON.stringify({
            type:'Ankündigung',
            name:title,
            createdBy:currentDisplayName(),
            data:{inhalt:text}
          })
        });
      }catch{}
      editingAnnouncementId=null;
      document.getElementById('announcementTitle').value='';document.getElementById('announcementText').value='';
      const save=document.getElementById('announcementSave');if(save)save.textContent='Veröffentlichen';
      await syncAnnouncementsV11(); refreshDashboardAll();
      showToast(method==='PATCH'?'Ankündigung aktualisiert.':'Ankündigung veröffentlicht.');
    }catch(err){showToast(err.message||'Ankündigung konnte nicht gespeichert werden.',false)}
  };
  deleteAnnouncement = async function(id){
    if(!canManageContent())return;
    if(!confirm('Ankündigung wirklich löschen?'))return;
    try{await apiRequest(`/api/events/announcements/${id}`,{method:'DELETE'});await syncAnnouncementsV11();refreshDashboardAll();showToast('Ankündigung gelöscht.')}catch(err){showToast(err.message||'Ankündigung konnte nicht gelöscht werden.',false)}
  };

  renderAppointments = function(){
    const root=document.getElementById('appointmentsList');if(!root)return;
    const data=getAppointments().slice().sort((a,b)=>appointmentDateValue(a)-appointmentDateValue(b));
    root.innerHTML=data.map(a=>`<article class="management-card event-card appointment-event-card">
      <div class="event-card-main">
        <div class="section-kicker">TERMIN · ${escapeHtml(a.time||'')}</div>
        <h3>${escapeHtml(a.title)}</h3>
        <div class="appointment-main-line"><b>${formatDateDE(a.date)}</b><span>${escapeHtml(a.location||'Kein Ort')}</span></div>
        ${a.note?`<div class="appointment-note-large">${escapeHtml(a.note).replace(/\n/g,'<br>')}</div>`:''}
        <div class="management-meta"><span>von ${escapeHtml(a.author)}</span></div>
        ${reactionButtons('appointment',a)}
        ${responseMarkup(a.responses)}
      </div>
      <div class="management-card-actions">${canManageContent()?`<button class="manage-mini" data-edit-appointment="${escapeHtml(a.id)}">Bearbeiten</button><button class="danger-mini" data-delete-appointment="${escapeHtml(a.id)}">Löschen</button>`:''}</div>
    </article>`).join('') || '<div class="empty-management">Noch keine Termine vorhanden.</div>';
    root.querySelectorAll('[data-delete-appointment]').forEach(b=>b.addEventListener('click',()=>deleteAppointment(b.dataset.deleteAppointment)));
    root.querySelectorAll('[data-edit-appointment]').forEach(b=>b.addEventListener('click',()=>openAppointmentEditorV11(b.dataset.editAppointment)));
    wireRSVP(root);
  };

  let editingAppointmentId=null;
  window.openAppointmentEditorV11=function(id){
    if(!canManageContent()){showToast('Keine Berechtigung.',false);return;}
    const a=getAppointments().find(x=>String(x.id)===String(id)); if(!a)return;
    editingAppointmentId=String(id);
    const fields={appointmentTitle:a.title,appointmentDate:a.date,appointmentTime:a.time,appointmentLocation:a.location,appointmentNote:a.note};
    Object.entries(fields).forEach(([k,v])=>{const e=document.getElementById(k);if(e)e.value=v||''});
    const save=document.getElementById('appointmentSave');if(save)save.textContent='Änderung speichern';
    document.getElementById('appointmentTitle')?.focus();
  };
  saveAppointment = async function(){
    const title=document.getElementById('appointmentTitle')?.value.trim(),date=document.getElementById('appointmentDate')?.value,time=document.getElementById('appointmentTime')?.value,location=document.getElementById('appointmentLocation')?.value.trim(),note=document.getElementById('appointmentNote')?.value.trim();
    if(!title||!date||!time){showToast('Bitte Titel, Datum und Uhrzeit ausfüllen.',false);return}
    if(!canManageContent()){showToast('Keine Berechtigung.',false);return}
    try{
      const path=editingAppointmentId?`/api/events/appointments/${editingAppointmentId}`:'/api/events/appointments';
      const method=editingAppointmentId?'PATCH':'POST';
      await apiRequest(path,{method,body:JSON.stringify({title,date,time,location,note})});
      editingAppointmentId=null; resetAppointmentForm();
      const save=document.getElementById('appointmentSave');if(save)save.textContent='Termin speichern';
      await syncAppointmentsV11();refreshDashboardAll();showToast(method==='PATCH'?'Termin aktualisiert.':'Termin gespeichert.');
    }catch(err){showToast(err.message||'Termin konnte nicht gespeichert werden.',false)}
  };
  deleteAppointment = async function(id){
    if(!canManageContent())return;
    if(!confirm('Termin wirklich löschen?'))return;
    try{await apiRequest(`/api/events/appointments/${id}`,{method:'DELETE'});await syncAppointmentsV11();refreshDashboardAll();showToast('Termin gelöscht.')}catch(err){showToast(err.message||'Termin konnte nicht gelöscht werden.',false)}
  };

  // Remove old listeners from content action buttons and bind V11 handlers.
  function replaceButton(id, handler, text){
    const old=document.getElementById(id);if(!old)return;
    const btn=old.cloneNode(true);old.replaceWith(btn);if(text)btn.textContent=text;btn.addEventListener('click',handler);
  }
  replaceButton('announcementSave',()=>saveAnnouncement());
  replaceButton('appointmentSave',()=>saveAppointment());
  replaceButton('newAnnouncementBtn',()=>{editingAnnouncementId=null;document.getElementById('announcementTitle').value='';document.getElementById('announcementText').value='';document.getElementById('announcementSave').textContent='Veröffentlichen';document.getElementById('announcementTitle').focus()});
  replaceButton('announcementReset',()=>{editingAnnouncementId=null;document.getElementById('announcementTitle').value='';document.getElementById('announcementText').value='';document.getElementById('announcementSave').textContent='Veröffentlichen'});
  replaceButton('newAppointmentBtn',()=>{editingAppointmentId=null;resetAppointmentForm();document.getElementById('appointmentSave').textContent='Termin speichern';document.getElementById('appointmentTitle').focus()});
  replaceButton('appointmentReset',()=>{editingAppointmentId=null;resetAppointmentForm();document.getElementById('appointmentSave').textContent='Termin speichern'});

  // Member administration: administrators may assign any rank; the main admin remains protected.
  saveMemberChanges = async function(){
    if(!editingMemberId||!canManageMembers())return;
    const actor=currentMember();
    const members=getMembers();
    const idx=members.findIndex(m=>String(m.id)===String(editingMemberId)); if(idx<0)return;
    const target=members[idx];
    const name=document.getElementById('editMemberName').value.trim();
    const rank=Number(document.getElementById('editMemberRank').value);
    const role=document.getElementById('editMemberRole').value;
    const password=document.getElementById('editMemberPassword').value;
    if(!name){showToast('Bitte Name Nachname eintragen.',false);return}
    if(rank<1||rank>12){showToast('Ungültiger Rang.',false);return}
    const isAdmin=actor?.role==='Administrator';
    if(target.username==='admin' && role!=='Administrator'){showToast('Der Hauptadministrator bleibt Administrator.',false);return}
    if(!isAdmin && Number(target.rank)>=Number(actor?.rank||0)){showToast('Dieses Mitglied ist durch deinen Rang geschützt.',false);return}
    if(!isAdmin && rank>Number(actor?.rank||0)){showToast('Du kannst keinen höheren Rang vergeben als deinen eigenen.',false);return}
    if(!isAdmin && role==='Administrator'){showToast('Administrator kann nur durch einen Administrator vergeben werden.',false);return}
    if(password && password.length<6){showToast('Passwort muss mindestens 6 Zeichen haben.',false);return}
    try{
      const d=await apiRequest(`/api/members/${encodeURIComponent(target.id)}`,{method:'PATCH',body:JSON.stringify({name,rank,role,password})});
      try{
        const actionType=rank>Number(target.rank||0)?'Beförderung':'Einstellung';
        await apiRequest('/api/discord/action',{
          method:'POST',
          body:JSON.stringify({
            type:actionType,
            name,
            createdBy:currentDisplayName(),
            data:{
              alterRang:Number(target.rank||0),
              neuerRang:rank,
              rolle:role
            }
          })
        });
      }catch{}
      closeMemberModal(); await syncMembersFromApi(); updateUserUI(); showToast('Mitglied aktualisiert.');
      if(String(target.id)===String(getApiUser()?.id)) refreshDashboardAll();
    }catch(err){showToast(err.message||'Mitglied konnte nicht aktualisiert werden.',false)}
  };

  deleteMember = async function(id){
    if(!canManageMembers())return;
    const actor=currentMember();const target=getMembers().find(m=>String(m.id)===String(id));if(!target)return;
    if(target.username==='admin'){showToast('Der Hauptadministrator kann nicht gelöscht werden.',false);return}
    if(target.username===actor?.username){showToast('Du kannst dich nicht selbst löschen.',false);return}
    if(actor?.role!=='Administrator' && Number(target.rank)>=Number(actor?.rank||0)){showToast('Dieses Mitglied ist durch deinen Rang geschützt.',false);return}
    if(!confirm(`Mitglied „${target.name}“ wirklich löschen?`))return;
    try{
      await apiRequest(`/api/members/${encodeURIComponent(target.id)}`,{method:'DELETE'});
      try{
        await apiRequest('/api/discord/action',{
          method:'POST',
          body:JSON.stringify({
            type:'Kündigung',
            name:target.name,
            createdBy:currentDisplayName(),
            data:{rang:Number(target.rank||0),username:target.username}
          })
        });
      }catch{}
      closeMemberModal();await syncMembersFromApi();renderMembers();refreshDashboardAll();showToast('Mitglied gelöscht.')
    }catch(err){showToast(err.message||'Mitglied konnte nicht gelöscht werden.',false)}
  };
  replaceButton('saveMemberChanges',()=>saveMemberChanges());
  replaceButton('deleteMemberBtn',()=>editingMemberId&&deleteMember(editingMemberId));

  // Bigger announcement typography and new top notifications.
  function buildNotificationPanel(){
    const top=document.querySelector('.top-right');
    if(!top || document.getElementById('notificationPanelV11'))return;
    const btn=top.querySelector('.top-icon');
    if(!btn)return;
    btn.id='notificationBtnV11';
    btn.setAttribute('aria-label','Benachrichtigungen');
    const panel=document.createElement('div');
    panel.id='notificationPanelV11';
    panel.className='notification-panel-v11';
    panel.innerHTML='<div class="notification-head"><div><b>Benachrichtigungen</b><small id="notificationCountText">Keine neuen Meldungen</small></div><button id="notificationReadAll" type="button">Alle gelesen</button></div><div id="notificationListV11" class="notification-list-v11"></div>';
    top.appendChild(panel);
    btn.addEventListener('click',e=>{e.stopPropagation();panel.classList.toggle('show');updateNotificationUI()});
    panel.addEventListener('click',e=>e.stopPropagation());
    document.addEventListener('click',()=>panel.classList.remove('show'));
    document.getElementById('notificationReadAll')?.addEventListener('click',()=>{markAllNotificationsRead();updateNotificationUI()});
  }
  buildNotificationPanel();

  function notificationKey(type,id){return `${type}:${id}`}
  function getSeenNotifications(){try{return JSON.parse(localStorage.getItem('topgear_seen_notifications')||'{}')}catch{return{}}}
  function setSeenNotifications(v){localStorage.setItem('topgear_seen_notifications',JSON.stringify(v))}
  function markNotificationSeen(type,id){const s=getSeenNotifications();s[notificationKey(type,id)]=new Date().toISOString();setSeenNotifications(s)}
  function markAllNotificationsRead(){
    const s=getSeenNotifications();
    getAnnouncements().forEach(x=>s[notificationKey('announcement',x.id)]=x.createdAt||new Date().toISOString());
    getAppointments().forEach(x=>s[notificationKey('appointment',x.id)]=x.createdAt||new Date().toISOString());
    setSeenNotifications(s);
  }
  function unreadEvents(){
    const seen=getSeenNotifications();
    const items=[...getAnnouncements().map(x=>({type:'announcement',id:x.id,title:x.title,date:x.createdAt,meta:'Neue Ankündigung'})),...getAppointments().map(x=>({type:'appointment',id:x.id,title:x.title,date:x.createdAt,meta:`Termin · ${formatDateDE(x.date)} ${x.time||''}`}))];
    return items.filter(x=>!seen[notificationKey(x.type,x.id)]).sort((a,b)=>new Date(b.date)-new Date(a.date));
  }
  function updateNotificationUI(){
    const btn=document.getElementById('notificationBtnV11');const badge=btn?.querySelector('em');const items=unreadEvents();
    if(badge){badge.textContent=String(items.length);badge.style.display=items.length?'':'none'}
    const count=document.getElementById('notificationCountText');if(count)count.textContent=items.length?`${items.length} neue Meldung${items.length===1?'':'en'}`:'Keine neuen Meldungen';
    const list=document.getElementById('notificationListV11');if(!list)return;
    list.innerHTML=items.slice(0,12).map(x=>`<button class="notification-item-v11" data-notify-type="${x.type}" data-notify-id="${escapeHtml(x.id)}"><span class="notification-dot-v11"></span><span><b>${escapeHtml(x.title)}</b><small>${escapeHtml(x.meta)}</small></span></button>`).join('') || '<div class="notification-empty-v11">Alles erledigt. Keine neuen Ankündigungen oder Termine.</div>';
    list.querySelectorAll('[data-notify-type]').forEach(b=>b.addEventListener('click',()=>{const type=b.dataset.notifyType,id=b.dataset.notifyId;markNotificationSeen(type,id);openPage(type==='announcement'?'ankuendigungen':'termine');document.getElementById('notificationPanelV11')?.classList.remove('show');updateNotificationUI()}));
  }

  function markTypeSeen(type){
    const s=getSeenNotifications();
    (type==='announcement'?getAnnouncements():getAppointments()).forEach(x=>s[notificationKey(type,x.id)]=x.createdAt||new Date().toISOString());
    setSeenNotifications(s); updateNotificationUI();
  }

  // Wrap the existing page navigation so opening the page marks its notifications read.
  const openPageBaseV11=openPage;
  openPage=function(page){
    openPageBaseV11(page);
    if(page==='ankuendigungen'){renderAnnouncements();markTypeSeen('announcement')}
    if(page==='termine'){renderAppointments();markTypeSeen('appointment')}
    if(page==='mitglieder'){renderMembers()}
    updateNotificationUI();
  };

  // Make dashboard counters include unread announcement + appointment notifications.
  const refreshDashboardBaseV11=refreshDashboardAll;
  refreshDashboardAll=function(){
    refreshDashboardBaseV11();
    const unread=unreadEvents();
    const el=document.getElementById('dashNoticeCount');if(el)el.textContent=String(unread.length);
    const pill=document.getElementById('dashNoticePill');if(pill)pill.textContent=unread.length?`${unread.length} NEU`:'LIVE';
    const bar=document.getElementById('dashNoticeBar');if(bar)bar.style.width=`${Math.min(100,unread.length*15)}%`;
    updateNotificationUI();
  };

  async function syncAllEventsV11(){
    if(!getApiToken())return;
    await Promise.allSettled([syncAnnouncementsV11(),syncAppointmentsV11()]);
    refreshDashboardAll();
  }
  window.syncAllEventsV11=syncAllEventsV11;

  // Clear the old local demo appointments from a fresh V11 install.
  if(localStorage.getItem('topgear_v11_demo_cleared')!=='1'){
    const a=getAppointments();
    const filtered=a.filter(x=>!String(x.id).startsWith('demo-'));
    setStore('topgear_appointments',filtered);
    localStorage.setItem('topgear_v11_demo_cleared','1');
  }

  // Initial data load + periodic central refresh.
  if(getApiToken())syncAllEventsV11();
  setInterval(()=>{if(getApiToken())syncAllEventsV11()},30000);
  window.addEventListener('topgear-data-change',()=>{renderAnnouncements();renderAppointments();updateNotificationUI()});

  renderAnnouncements();renderAppointments();updateNotificationUI();refreshDashboardAll();
})();
