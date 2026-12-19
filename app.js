let DATA=[], BUILD={version:'',updated:''};
let nums=[], currentLesson=0, currentVersion='', fs=+(localStorage.getItem('acimFS')||21), lh=+(localStorage.getItem('acimLH')||1.85), scan=100, saveTimer=null;
const $=id=>document.getElementById(id); const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const byLesson=n=>DATA.filter(x=>x.lesson===n);
const materialIds=()=>[...new Set(DATA.filter(x=>x.kind==='material').map(x=>x.lesson))];
const viewFor=item=>item.view||({'罗伯佩里注解':'perry','复习五导言':'intro','复习六导言':'review6'}[item.version]||'text');
function renderRuns(runs){return (runs||[]).map(r=>{let text=esc(r.text);if(r.sup)text=`<sup>${text}</sup>`;if(r.lang)text=`<span lang="${esc(r.lang)}">${text}</span>`;if(r.italic)text=`<em>${text}</em>`;if(r.bold)text=`<strong>${text}</strong>`;if(r.emphasis)text=`<strong class="journey-emphasis">${text}</strong>`;return text}).join('')}
function renderJourneyBlocks(blocks){return blocks.map(b=>{if(b.type==='title')return '';if(b.type==='figure')return `<figure class="journey-figure"><a href="${esc(b.src)}" target="_blank" rel="noopener"><img src="${esc(b.src)}" alt="${esc(b.alt)}"></a><figcaption>${esc(b.alt)} · <a href="${esc(b.src)}" target="_blank" rel="noopener">查看大图</a></figcaption><details><summary>图中文字</summary>${renderJourneyBlocks(b.textBlocks||[])}</details></figure>`;const tag=b.type==='heading'?'h3':'p';return `<${tag}>${renderRuns(b.runs)}</${tag}>`}).join('')}
function renderJourney(pages){return `<details class="journey-toc"><summary>本资料目录（${pages.length}页）</summary><ol>${pages.map(p=>`<li><a href="#journey-page-${p.number}">${p.number}. ${esc(p.title)}</a></li>`).join('')}</ol></details>${pages.map(p=>`<section class="journey-page" id="journey-page-${p.number}"><div class="journey-page-number">第 ${p.number} 页</div><h2>${esc(p.title)}</h2>${renderJourneyBlocks(p.blocks)}</section>`).join('')}`}
function isHeading(t){return /^第 \d+ 页$/.test(t.trim()) || /^(注[释釋]|练习说明|練習說明|目的[:：]|早晚安静时光|早晚安靜時光|每小时整点忆念|每小時整點憶念|频繁提醒|頻繁提醒|总体评论|總體評論|面对诱惑时的回应|面對誘惑時的回應|备注[:：]|備註[:：]|導言|导言)$/.test(t.trim()) || /^(目的|早晚安静时光|早晚安靜時光|每小时整点忆念|每小時整點憶念|频繁提醒|頻繁提醒|总体评论|總體評論|面对诱惑时的回应|面對誘惑時的回應|备注|備註)[：:]/.test(t.trim())}
function isNote(t){return /^(\d{3}|[〔\[]?\d{3}[〕\]]?)/.test(t.trim()) && !/^1\d?\s/.test(t.trim())}
function renderText(blocks,media=[],rich=[],headingBlocks=[],noteBlocks=[],quoteBlocks=[]){return (blocks||[]).map((t,i)=>{let s=String(t).trim(),cls=''; if(isHeading(s)||headingBlocks.includes(i))cls='heading'; else if(quoteBlocks.includes(i))cls='source-quote'; else if(noteBlocks.includes(i)||isNote(s))cls='note'; else if(/^\d+\s/.test(s))cls='numbered'; return `<p class="${cls}">${/^\*\*[\s\S]+\*\*$/.test(s)?esc(s.slice(2,-2)):rich[i]?renderRuns(rich[i]):esc(s)}</p>`+media.filter(m=>m.afterBlock===i).map(m=>`<figure class="journey-figure"><a href="${esc(m.src)}" target="_blank" rel="noopener"><img src="${esc(m.src)}" alt="${esc(m.alt)}"></a><figcaption>${esc(m.caption||m.alt)} · <a href="${esc(m.src)}" target="_blank" rel="noopener">查看大图</a></figcaption></figure>`).join('')}).join('')}
function currentKey(){return `scroll:${currentLesson}:${currentVersion}`}
function saveScroll(){clearTimeout(saveTimer); saveTimer=setTimeout(()=>localStorage.setItem(currentKey(),String(scrollY)),120)}
function restoreScroll(){const y=+(localStorage.getItem(currentKey())||0); setTimeout(()=>{const anchor=location.hash?document.getElementById(location.hash.slice(1)):null;if(anchor)anchor.scrollIntoView({behavior:'instant'});else scrollTo({top:y,behavior:'instant'})},40)}
function urlView(){const item=byLesson(currentLesson).find(x=>x.version===currentVersion);return item?viewFor(item):'text'}
function updateURL(){const u=new URL(location.href);u.searchParams.set('lesson',currentLesson);u.searchParams.set('view',urlView());history.replaceState(null,'',u)}
const groupSize = 20;
const mobile = matchMedia('(max-width: 760px)');
let groups = [];
let expandedGroup = null;
let listedLesson = null;

function buildGroups() {
  const ranges = new Map();
  for (const n of nums) {
    const start = Math.floor((n - 1) / groupSize) * groupSize + 1;
    if (!ranges.has(start)) {
      ranges.set(start, { label: `第 ${start}–${start + groupSize - 1} 课`, ids: [] });
    }
    ranges.get(start).ids.push(n);
  }
  groups = [...ranges.values()];
  const materials = materialIds();
  if (materials.length) groups.push({ label: '学习资料', ids: materials });
}

function navItem(n) {
  const entries = byLesson(n);
  const item = entries.find(entry => entry.version !== '罗伯佩里注解') || entries[0];
  const button = document.createElement('button');
  button.className = 'navitem';
  if (n === currentLesson) button.setAttribute('aria-current', 'page');
  if (item.kind === 'material') {
    button.textContent = item.title;
  } else {
    button.innerHTML = `<span class="lesson-no">${n}</span><span>${esc(item.title)}</span>`;
    button.setAttribute('aria-label', `第 ${n} 课 ${item.title}`);
  }
  button.onclick = () => {
    listedLesson = null;
    currentLesson = n;
    currentVersion = '';
    show(true);
    closeDrawer();
  };
  return button;
}

// Scroll only the directory, preserving the position of the article.
function revealEntry(entry) {
  if (!entry) return;
  for (const box of [entry.parentElement, $('nav')]) {
    if (box.scrollHeight <= box.clientHeight) continue;
    const bounds = box.getBoundingClientRect();
    const rect = entry.getBoundingClientRect();
    if (rect.top < bounds.top + 8 || rect.bottom > bounds.bottom - 8) {
      box.scrollTop += rect.top - bounds.top - (bounds.height - rect.height) / 2;
    }
  }
}

function toggleGroup(group) {
  expandedGroup = expandedGroup === group ? null : group;
  for (const section of groups) {
    const {header, list} = section;
    list.hidden = section !== expandedGroup;
    header.setAttribute('aria-expanded', String(!list.hidden));
  }
  if (expandedGroup) {
    const {list, header} = expandedGroup;
    list.scrollTop = 0;
    revealEntry(list.querySelector('[aria-current]') || header);
  }
}

function renderNav() {
  const nav = $('nav');
  const term = $('search').value.trim().toLowerCase();
  nav.replaceChildren();
  nav.classList.toggle('searching', Boolean(term));
  if (term) {
    const number = term.match(/^(?:第\s*)?(\d+)\s*[课課]?$/);
    for (const group of groups) {
      const matches = group.ids.filter(n => {
        if (number) return typeof n === 'number' && String(n).includes(number[1]);
        const fields = byLesson(n).flatMap(x => [x.title, x.version, x.source || '']);
        return [n, ...fields].join(' ').toLowerCase().includes(term);
      });
      for (const n of matches) nav.appendChild(navItem(n));
    }
    if (!nav.childElementCount) nav.innerHTML = '<p class="empty">没有匹配的课程或资料</p>';
    nav.scrollTop = 0;
    return;
  }
  groups.forEach((group, index) => {
    const section = document.createElement('div');
    section.className = 'nav-group';
    const header = document.createElement('button');
    const list = document.createElement('div');
    group.header = header;
    group.list = list;
    list.className = 'group-items';
    list.id = 'group-' + index;
    list.hidden = expandedGroup !== group;
    header.className = 'group-toggle';
    header.classList.toggle('current', group.ids.includes(currentLesson));
    header.setAttribute('aria-expanded', String(!list.hidden));
    header.setAttribute('aria-controls', list.id);
    header.innerHTML = `<span>${group.label}</span><small>${group.ids.length}${typeof group.ids[0] === 'number' ? '课' : '份'}</small>`;
    header.onclick = () => toggleGroup(group);
    for (const n of group.ids) list.appendChild(navItem(n));
    section.append(header, list);
    nav.appendChild(section);
  });
  revealEntry(nav.querySelector('.group-items:not([hidden]) [aria-current]'));
}
function renderScans(item){
  const label=item.imageTitles?'原版图文':'原版扫描页';
  const toc=item.imageTitles?`<details class="journey-toc"><summary>本资料目录（${item.images.length}页）</summary><ol>${item.imageTitles.map((title,i)=>`<li><a href="#scan-page-${i+1}">${i+1}. ${esc(title)}</a></li>`).join('')}</ol></details>`:'';
  return `${toc}<div class="scancontrols"><button id="scanMinus">缩小原页</button><button id="scanPlus">放大原页</button><span>${label} · ${item.images.length} 页</span></div><div class="scanwrap" id="scanwrap">${item.images.map((src,i)=>`<a class="scanlink" id="scan-page-${i+1}" href="${esc(src)}" target="_blank" rel="noopener" aria-label="查看第 ${i+1} 页大图"><img class="scanpage" alt="${esc(item.imageTitles?.[i]||item.title+' · 第 '+(i+1)+' 页')}" src="${esc(src)}" ${item.imageSizes?.[i]?`width="${item.imageSizes[i][0]}" height="${item.imageSizes[i][1]}"`:''} ${i?'loading="lazy"':''}></a>`).join('')}</div>`;
}
function show(resetScroll=false){
  const arr=byLesson(currentLesson);
  if(!arr.length)return;
  const item=arr.find(x=>x.version===currentVersion)||arr[0];
  currentVersion=item.version;
  localStorage.setItem('acimLesson',currentLesson);
  localStorage.setItem('acimVersion',currentVersion);
  if(resetScroll&&location.hash){const u=new URL(location.href);u.hash='';history.replaceState(null,'',u)}
  updateURL();
  $('kicker').textContent = item.kind === 'material' ? '学习资料' : `第 ${currentLesson} 课`;
  const heading=$('title');
  heading.textContent=item.title;
  if(item.titleNote){const note=document.createElement('sup');note.textContent=' '+item.titleNote;heading.appendChild(note)}
  $('meta').textContent=`来源：${item.source||''} · 资料版本 ${BUILD.version||''}`;
  const vb=$('versionbar');vb.innerHTML='';
  arr.forEach(v=>{
    const b=document.createElement('button');
    b.textContent=v.version;
    b.className=v.version===currentVersion?'active':'';
    b.setAttribute('aria-pressed',String(v.version===currentVersion));
    b.onclick=()=>{localStorage.setItem(currentKey(),String(scrollY));currentVersion=v.version;show(true)};
    vb.appendChild(b);
  });
  const c=$('content'),hasImages=Boolean(item.images?.length);
  c.classList.toggle('text-content',!hasImages);
  c.classList.toggle('scans-content',hasImages);
  c.classList.toggle('material-text',item.kind==='material'&&!item.pages&&!hasImages);
  if(hasImages){
    c.innerHTML=renderScans(item);
    scan=100;
    const w=$('scanwrap');
    const setScan=delta=>{scan=Math.max(100,Math.min(240,scan+delta));w.style.setProperty('--scan',scan+'%')};
    $('scanPlus').onclick=()=>setScan(20);
    $('scanMinus').onclick=()=>setScan(-20);
  }else{
    c.innerHTML=item.pages?renderJourney(item.pages):renderText(item.blocks,item.inlineMedia,item.richBlocks,item.headingBlocks,item.noteBlocks,item.quoteBlocks);
  }
  if (listedLesson !== currentLesson) {
    listedLesson = currentLesson;
    expandedGroup = groups.find(group => group.ids.includes(currentLesson));
    $('search').value = '';
    renderNav();
  }
  const i=nums.indexOf(currentLesson),prev=i>0?nums[i-1]:null,next=i>=0&&i<nums.length-1?nums[i+1]:null;
  for(const [id,n] of [['prev',prev],['prevTop',prev],['next',next],['nextTop',next]]){
    $(id).disabled=!n;
    $(id).onclick=()=>{if(n){currentLesson=n;currentVersion='';show(true)}};
  }
  if(resetScroll)scrollTo({top:0,behavior:'instant'});else restoreScroll();
}
function setSettings(open) {
  $('settings').hidden = !open;
  $('settingsBtn').setAttribute('aria-expanded', String(open));
}

function openDrawer() {
  setSettings(false);
  $('sidebar').classList.add('open');
  $('backdrop').hidden = false;
  $('drawerBtn').setAttribute('aria-expanded', 'true');
  document.querySelector('.main').inert = true;
  document.querySelector('.topbar').inert = true;
  $('drawerClose').focus({preventScroll:true});
  revealEntry($('nav').querySelector('.group-items:not([hidden]) [aria-current]'));
}

function closeDrawer() {
  if (!$('sidebar').classList.contains('open')) return;
  $('sidebar').classList.remove('open');
  $('backdrop').hidden = true;
  $('drawerBtn').setAttribute('aria-expanded', 'false');
  document.querySelector('.main').inert = false;
  document.querySelector('.topbar').inert = false;
  if (mobile.matches) $('drawerBtn').focus({preventScroll:true});
}

function setTheme(theme) {
  if (theme === 'light') theme = 'white';
  if (!['paper','white','dark'].includes(theme)) theme = 'paper';
  document.body.classList.remove('paper', 'white', 'dark');
  document.body.classList.add(theme);
  localStorage.setItem('acimTheme', theme);
  for (const button of document.querySelectorAll('[data-theme]')) {
    button.setAttribute('aria-pressed', String(button.dataset.theme === theme));
  }
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.body).getPropertyValue('--paper').trim();
}

function applyTypography() {
  document.documentElement.style.setProperty('--fs', fs + 'px');
  document.documentElement.style.setProperty('--lh', lh);
  $('fontValue').textContent = fs;
  $('lineValue').textContent = lh;
  $('fontMinus').disabled = fs <= 14;
  $('fontPlus').disabled = fs >= 40;
  $('lineMinus').disabled = lh <= 1.3;
  $('linePlus').disabled = lh >= 2.5;
}

function adjustText(fontDelta, lineDelta) {
  fs = Math.min(40, Math.max(14, +(fs + fontDelta).toFixed(1)));
  lh = Math.min(2.5, Math.max(1.3, +(lh + lineDelta).toFixed(2)));
  applyTypography();
  localStorage.setItem('acimFS', fs);
  localStorage.setItem('acimLH', lh);
}
async function checkUpdate(manual=false){try{if('serviceWorker'in navigator){const r=await navigator.serviceWorker.getRegistration();await r?.update()}const v=await fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.json());if(v.version!==BUILD.version){if(confirm(`发现新内容版本 ${v.version}，现在刷新吗？`))location.reload()}else if(manual)alert('当前已经是最新版本：'+BUILD.version)}catch(e){if(manual)alert('暂时无法联网检查更新；离线内容仍可继续阅读。')}}
function touchDistance(t){const dx=t[0].clientX-t[1].clientX,dy=t[0].clientY-t[1].clientY;return Math.hypot(dx,dy)}
function setupPinchResize(){
  const el=$('content');
  let active=false,startDist=0,startFS=fs,lastFS=fs,gestureStartFS=fs;
  const apply=v=>{lastFS=Math.max(14,Math.min(40,+v.toFixed(1)));fs=lastFS;applyTypography()};
  const commit=()=>{if(!active)return;active=false;fs=lastFS;localStorage.setItem('acimFS',fs)};
  el.addEventListener('touchstart',e=>{if(!el.classList.contains('text-content')||e.touches.length!==2)return;e.preventDefault();active=true;startDist=touchDistance(e.touches);startFS=fs;lastFS=fs},{passive:false});
  el.addEventListener('touchmove',e=>{if(!active||e.touches.length!==2||!startDist)return;e.preventDefault();apply(startFS*(touchDistance(e.touches)/startDist))},{passive:false});
  el.addEventListener('touchend',e=>{if(e.touches.length<2)commit()},{passive:true});
  el.addEventListener('touchcancel',commit,{passive:true});
  el.addEventListener('gesturestart',e=>{if(!el.classList.contains('text-content'))return;e.preventDefault();active=true;gestureStartFS=fs;lastFS=fs},{passive:false});
  el.addEventListener('gesturechange',e=>{if(!active)return;e.preventDefault();apply(gestureStartFS*(e.scale||1))},{passive:false});
  el.addEventListener('gestureend',e=>{e.preventDefault();commit()},{passive:false});
}
function setupInstall(){let deferred=null;const btn=$('installBtn');window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;btn.hidden=false});btn.onclick=async()=>{if(deferred){deferred.prompt();await deferred.userChoice;deferred=null;btn.hidden=true}else{$('installHelp').showModal()}};$('installClose').onclick=()=>$('installHelp').close()}
async function init() {
  try {
    BUILD = await fetch('version.json', {cache:'no-store'})
      .then(response => response.json()).catch(() => ({version:'offline'}));
    const version = encodeURIComponent(BUILD.version);
    const index = await fetch('lessons-index.json?v=' + version).then(response => response.json());
    const parts = await Promise.all(index.files.map(file =>
      fetch(file + '?v=' + version).then(response => response.json())
    ));
    DATA = parts.flat();
    const lessons = DATA.filter(item => item.kind !== 'material').map(item => item.lesson);
    nums = [...new Set(lessons)].sort((a,b) => a - b);
    const query = new URLSearchParams(location.search);
    const key = query.get('lesson') || localStorage.getItem('acimLesson') || nums[0];
    currentLesson = materialIds().includes(key) ? key : Number(key);
    if (!byLesson(currentLesson).length) currentLesson = nums[0];
    const view = query.get('view');
    currentVersion = view
      ? byLesson(currentLesson).find(item => viewFor(item) === view)?.version || ''
      : localStorage.getItem('acimVersion') || '';
    buildGroups();
    const notes = DATA.filter(x => x.version === '罗伯佩里注解').length;
    $('status').textContent = `${nums.length} 个课程 · ${notes} 篇注解 · ${materialIds().length} 份资料`;
    $('status').title = `资料更新：${BUILD.updated || ''} · ${notes} 篇罗伯·佩里注解`;
    show(false);
    setupInstall();
    setupPinchResize();
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./service-worker.js').then(r => r.update()).catch(() => {});
    }
    setTimeout(() => checkUpdate(false), 2500);
  } catch (error) {
    $('content').innerHTML = '<div class="loading">内容载入失败，请检查网络后刷新。</div>';
    console.error(error);
  }
}

$('search').addEventListener('input', renderNav);
$('drawerBtn').onclick = openDrawer;
$('drawerClose').onclick = closeDrawer;
$('backdrop').onclick = closeDrawer;
mobile.addEventListener('change', closeDrawer);
$('settingsBtn').onclick = () => setSettings($('settings').hidden);
function dismissSettings(event) {
  if (!$('settings').contains(event.target) && !$('settingsBtn').contains(event.target)) {
    setSettings(false);
  }
}
document.addEventListener('click', dismissSettings);
document.addEventListener('focusin', dismissSettings);
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (!$('settings').hidden) {
    setSettings(false);
    $('settingsBtn').focus();
  } else if (event.target !== $('search') || !$('search').value) {
    closeDrawer();
  }
});
$('fontPlus').onclick = () => adjustText(1, 0);
$('fontMinus').onclick = () => adjustText(-1, 0);
$('linePlus').onclick = () => adjustText(0, 0.08);
$('lineMinus').onclick = () => adjustText(0, -0.08);
for (const button of document.querySelectorAll('[data-theme]')) {
  button.onclick = () => setTheme(button.dataset.theme);
}
$('updateBtn').onclick = () => checkUpdate(true);
applyTypography();
setTheme(localStorage.getItem('acimTheme') || 'paper');
addEventListener('scroll', saveScroll, {passive:true});
addEventListener('popstate', () => {
  const query = new URLSearchParams(location.search);
  if (query.get('lesson') !== String(currentLesson) || query.get('view') !== urlView()) location.reload();
});
init();
