'use strict';
const $=s=>document.querySelector(s), keys=['input','theme','output','constraint'];
const categories={input:{label:'Modalities of work',short:'Input',path:'M5 5h14v14H5zM9 5v14M5 10h14M5 15h14'},theme:{label:'Thematic interventions',short:'Theme',path:'M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4'},output:{label:'Modalities of output',short:'Output',path:'M5 3h10l4 4v14H5zM15 3v5h4M8 12h8M8 16h6'},constraint:{label:'Design constraints',short:'Constraint',path:'M5 4v16M12 4v16M19 4v16M3 8h4M10 16h4M17 10h4'}};
const storageKey='t725-machine-v1';
let durable=true,stored={};try{stored=JSON.parse(localStorage.getItem(storageKey)||'{}')||{};}catch{durable=false;}
let custom=Array.isArray(stored.custom)?stored.custom.filter(x=>x&&keys.includes(x.category)&&typeof x.title==='string'&&typeof x.prompt==='string'&&typeof x.id==='string'):[];
let archive=Array.isArray(stored.archive)?stored.archive.filter(x=>x&&x.cards&&keys.every(k=>x.cards[k]&&typeof x.cards[k].title==='string'&&typeof x.cards[k].prompt==='string')):[];
const deck=k=>[...window.DECK[k],...custom.filter(x=>x.category===k)];
let current=Object.fromEntries(keys.map((k,i)=>[k,deck(k)[[8,0,0,0][i]]]));
let held=new Set(),duration=14,started=today(),activeCategory='input',spinning=false,timer,lastRemoved;
function today(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
function shift(date,n){const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+n);return d.toLocaleDateString('en-GB',{day:'numeric',month:'short'});}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function svg(path){return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;}
const unlocked=()=>svg('M7 10V7a5 5 0 0 1 9-3M5 10h14v11H5zM12 14v3');
const locked=()=>svg('M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5zM12 14v3');
function persist(){try{localStorage.setItem(storageKey,JSON.stringify({custom,archive,last:{cards:current,duration,started,held:[...held]}}));durable=true;return true;}catch{durable=false;return false;}}
function toast(text){clearTimeout(timer);$('#toast').textContent=text;$('#toast').classList.add('show');timer=setTimeout(()=>$('#toast').classList.remove('show'),3500);}
function validCards(cards){return cards&&keys.every(k=>cards[k]&&typeof cards[k].title==='string'&&cards[k].title.length<=100&&typeof cards[k].prompt==='string'&&cards[k].prompt.length<=1200);}
function loadInitial(){let shared=false;if(location.hash.startsWith('#brief=')){try{const b=JSON.parse(decodeURIComponent(location.hash.slice(7)));if(validCards(b.cards)){current=b.cards;duration=b.duration===7?7:14;started=today();shared=true;}}catch{toast('That shared brief could not be read. The machine is ready for a new spin.');}}if(!shared&&validCards(stored.last?.cards)){current=stored.last.cards;duration=stored.last.duration===7?7:14;started=/^\d{4}-\d{2}-\d{2}$/.test(stored.last.started)?stored.last.started:today();held=new Set((stored.last.held||[]).filter(k=>keys.includes(k)));}$('#duration').value=duration;}
function cardIndex(k){const index=deck(k).findIndex(x=>x.id===current[k].id);return index<0?'Shared prompt':`Prompt ${index+1} / ${deck(k).length}`;}
function renderReels(){const focus=document.activeElement?.dataset?.hold;$('#reels').innerHTML=keys.map(k=>`<article class="reel ${held.has(k)?'held':''}" data-key="${k}"><div class="reel-head"><span class="deck-dot"></span>${categories[k].short}</div><div class="reel-window"><div class="reel-symbol">${svg(categories[k].path)}</div><h2 class="reel-title">${esc(current[k].title)}</h2><span class="reel-id">${cardIndex(k)}</span></div><button class="hold" data-hold="${k}" aria-label="${held.has(k)?'Release':'Hold'} ${categories[k].short.toLowerCase()} reel" aria-pressed="${held.has(k)}" ${spinning?'disabled':''}>${held.has(k)?locked():unlocked()}${held.has(k)?'Held':'Hold'}</button></article>`).join('');if(focus)$(`[data-hold="${focus}"]`)?.focus();$('#deck-stat').textContent=`${keys.reduce((n,k)=>n+deck(k).length,0)} prompts · 4 decks`;$('#spin').disabled=held.size===4||spinning;$('#pull-lever').disabled=held.size===4||spinning;$('#cabinet-message').textContent=spinning?'REELS IN MOTION':held.size===4?'ALL REELS HELD':'READY TO SPIN';$('#spin span').textContent=spinning?'Finding a direction…':held.size===4?'All reels held':'Spin the machine';}
function briefText(research=false){const c=current;return `${research?'Research partner prompt':'Tentatively 725 — Sprint brief'}\n${duration}-day sprint · starts ${started}\n\n${keys.map(k=>`${categories[k].label}: ${c[k].title}\n${k === 'theme' && themeContext(c.theme) ? themeContext(c.theme) + '\n\n' : ''}${c[k].prompt}`).join('\n\n')}\n\n${research?`Act as a research partner. Use this combination to propose three specific, achievable investigations. Find a niche crossover, not a generic overview. For each, give a question, a tangible subject, two primary sources to verify and a first experiment using ${c.input.title}. Do not invent evidence or citations. State uncertainty. Keep the ${c.constraint.title} constraint, adapt accessibly where needed, and end with a practical ${duration}-day plan for producing ${c.output.title}.`:`Start: ${c.theme.start||'Find one tangible example of the question and record an observation.'}\n\nDays 1–${Math.floor(duration/2)}: gather and test.\nMidpoint: an informal, unrecorded check-in.\nDays ${Math.floor(duration/2)+1}–${duration}: make, edit and share.\nCapture a little of the process and finish with a reflection.`}`;}
function themeContext(theme) {
  if (typeof theme.context === 'string' && theme.context) return theme.context;
  return deck('theme').find(card => card.id === theme.id && card.title === theme.title)?.context || '';
}

function renderBrief() {
  const {theme, input, output, constraint} = current;
  const context = themeContext(theme);
  $('#brief').innerHTML = `
    <div class="brief-main">
      <div class="section-top">
        <h2>Your sprint brief</h2>
        <span class="date">${duration}-day experiment · ${shift(started,0)}–${shift(started,duration-1)}</span>
      </div>
      <h3 class="theme-title">${esc(theme.title)}</h3>
      ${context ? `<p class="theme-context">${esc(context)}</p>` : ''}
      <p class="angle"><strong>Investigate</strong> ${esc(theme.prompt)}</p>
      <p class="brief-detail"><strong>Input · ${esc(input.title)}</strong> ${esc(input.prompt)}</p>
      <p class="brief-detail"><strong>Output · ${esc(output.title)}</strong> ${esc(output.prompt)}</p>
      <p class="brief-detail"><strong>Your rule · ${esc(constraint.title)}</strong> ${esc(constraint.prompt)}</p>
      <div class="brief-actions">
        <button class="secondary save" id="save-brief">Save this brief</button>
        <button class="secondary" id="copy-brief">Copy brief</button>
        <button class="secondary" id="share-brief">Copy share link</button>
        <button class="secondary" id="download-brief">Download</button>
      </div>
    </div>
    <aside class="brief-side">
      <div class="schedule">
        <h3>Take it from here</h3>
        <p><strong>Start small</strong>${esc(theme.start || 'Find one tangible example. Make a rough response before refining it.')}</p>
        <p><strong>${shift(started,Math.floor(duration/2))} · Check in</strong>Compare notes. Let the direction shift.</p>
        <p><strong>${shift(started,duration-1)} · Finish</strong>One piece. One conversation. A little process.</p>
        <button class="text-button" id="research-copy">Copy research prompt</button>
      </div>
    </aside>`;
}
function render(){renderReels();renderBrief();$('#saved-count').textContent=archive.length;}
function choose(k){const all=deck(k).filter(c=>c.id!==current[k].id);const n=new Uint32Array(1);crypto.getRandomValues(n);return all[n[0]%all.length]||current[k];}
async function spin({dragged = false, touch = false} = {}) {
  if (spinning || held.size === keys.length) return;
  spinning = true;
  started = today();
  const free = keys.filter(key => !held.has(key));
  const animate = !reducedMotion.matches && !document.body.classList.contains('motion-paused');
  const trigger = document.activeElement;
  renderReels();
  document.dispatchEvent(new CustomEvent('machine:spin', {detail: {dragged, touch, animate}}));

  if (animate) {
    free.forEach(key => $(`[data-key=${key}]`).classList.add('spinning'));
    await new Promise(resolve => {
      let ticks = 0;
      const interval = setInterval(() => {
        for (const key of free) $(`[data-key=${key}] .reel-title`).textContent = choose(key).title;
        ticks += 1;
        if (ticks === 9) {
          clearInterval(interval);
          resolve();
        }
      }, 85);
    });
  }
  for (const [index, key] of free.entries()) {
    current[key] = choose(key);
    const reel = $(`[data-key=${key}]`);
    reel.classList.remove('spinning');
    reel.querySelector('.reel-title').textContent = current[key].title;
    if (animate) reel.classList.add('seated');
    document.dispatchEvent(new CustomEvent('machine:reel-stop', {detail: {index, animate, last: index === free.length - 1}}));
    if (animate) await new Promise(resolve => setTimeout(resolve, 130));
  }
  spinning = false;
  render();
  if (trigger?.matches('#spin, #pull-lever') && document.activeElement === document.body) {
    trigger.focus({preventScroll: true});
  }
  persist();
  history.replaceState(null, '', location.pathname + location.search);
  toast('A new combination is ready.');
}
function setView(view){if(spinning)return;document.querySelectorAll('.view').forEach(el=>el.hidden=el.id!==`${view}-view`);document.querySelectorAll('[data-view]').forEach(el=>{el.classList.toggle('active',el.dataset.view===view);if(el.dataset.view===view)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});if(view==='library')renderLibrary();if(view==='saved')renderSaved();window.scrollTo({top:0,behavior:'instant'});}
function renderLibrary(){const query=$('#search').value.trim().toLowerCase();$('#category-tabs').innerHTML=keys.map(k=>`<button class="category-tab" data-category="${k}" aria-pressed="${activeCategory===k}">${categories[k].short} <span>${deck(k).length}</span></button>`).join('');const list=deck(activeCategory).filter(x=>`${x.title} ${x.prompt} ${x.context || ''}`.toLowerCase().includes(query));$('#library-count').textContent=`${list.length} ${list.length===1?'prompt':'prompts'} · ${categories[activeCategory].label}`;$('#library-list').innerHTML=list.length?list.map((x,i)=>`<article class="library-row"><span class="index">${i+1}</span><h3>${esc(x.title)}</h3><div class="library-description">${x.context ? `<p>${esc(x.context)}</p>` : ''}<p>${esc(x.prompt)}</p></div><div class="row-actions"><button data-use="${esc(x.id)}">Use prompt</button>${x.category?`<button class="remove" data-remove="${esc(x.id)}">Remove</button>`:''}</div></article>`).join(''):'<div class="empty"><h2>No matches yet.</h2><p>Try another word or add your own prompt.</p><button class="secondary" id="clear-search">Clear search</button></div>';}
function renderSaved(){const noteFocus=document.activeElement?.dataset?.note;$('#export-saved').disabled=!archive.length;$('#saved-count').textContent=archive.length;$('#saved-list').innerHTML=archive.length?archive.map(b=>`<article class="saved-card"><div class="saved-header"><h2>${esc(b.cards.theme.title)}</h2><span class="date">${esc(b.started)} · ${b.duration} days</span></div><div class="saved-tags">${keys.map(k=>`<span>${esc(b.cards[k].title)}</span>`).join('')}</div>${themeContext(b.cards.theme) ? `<p class="theme-context">${esc(themeContext(b.cards.theme))}</p>` : ''}<p>${esc(b.cards.theme.prompt)}</p><label>Field notes<textarea data-note="${esc(b.id)}" placeholder="What did you notice? What changed?">${esc(b.notes||'')}</textarea></label><div class="saved-actions"><button class="text-button" data-open="${esc(b.id)}">Open on the machine</button><button class="text-button" data-export="${esc(b.id)}">Download brief</button><button class="text-button" data-delete="${esc(b.id)}">Remove from archive</button></div></article>`).join(''):'<div class="empty"><h2>Every experiment starts somewhere.</h2><p>Spin a combination you like, then save your first brief.</p><button class="secondary" data-view="machine">Go to the machine</button></div>';if(noteFocus)$(`[data-note="${noteFocus}"]`)?.focus();}
function download(name,text,type='text/markdown'){const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
async function copy(text,message){try{await navigator.clipboard.writeText(text);toast(message);}catch{download('tentatively-725-copy.txt',text,'text/plain');toast('Clipboard unavailable. Your text was downloaded instead.');}}
function saveBrief(){const duplicate=archive.some(x=>x.started===started&&x.duration===duration&&keys.every(k=>x.cards[k].id===current[k].id));if(duplicate){toast('This brief is already in your archive.');return;}const b={id:crypto.randomUUID(),cards:structuredClone(current),duration,started,notes:''};archive.unshift(b);if(!persist()){toast('Browser storage is unavailable. Download a copy to keep this brief.');}else toast('Brief saved in this browser.');$('#saved-count').textContent=archive.length;}
function exportSaved(b){const before={current,duration,started};current=b.cards;duration=b.duration;started=b.started;const text=briefText()+`\n\nField notes\n${b.notes||'No notes yet.'}`;({current,duration,started}=before);return text;}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.view){setView(b.dataset.view);return;}if(b.dataset.hold){if(spinning)return;const k=b.dataset.hold;held.has(k)?held.delete(k):held.add(k);renderReels();persist();return;}if(b.dataset.category){activeCategory=b.dataset.category;renderLibrary();$(`[data-category=${activeCategory}]`).focus();return;}if(b.dataset.use){current[activeCategory]=deck(activeCategory).find(x=>x.id===b.dataset.use);held.add(activeCategory);started=today();render();persist();setView('machine');toast('Prompt selected and held. Spin the other reels.');return;}if(b.dataset.remove){custom=custom.filter(x=>x.id!==b.dataset.remove);persist();renderLibrary();renderReels();toast('Custom prompt removed from this deck.');return;}if(b.dataset.open){const saved=archive.find(x=>x.id===b.dataset.open);current=structuredClone(saved.cards);duration=saved.duration;started=saved.started;held=new Set();$('#duration').value=duration;render();persist();setView('machine');return;}if(b.dataset.export){const saved=archive.find(x=>x.id===b.dataset.export);download(`t725-${saved.started}.md`,exportSaved(saved));return;}if(b.dataset.delete){lastRemoved=archive.find(x=>x.id===b.dataset.delete);archive=archive.filter(x=>x.id!==b.dataset.delete);persist();renderSaved();toast('Brief removed.');const undo=document.createElement('button');undo.id='undo-remove';undo.textContent='Undo';$('#toast').append(undo);clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('show'),15000);return;}if(b.hasAttribute('data-close')){b.closest('dialog').close();return;}switch(b.id){case'undo-remove':if(lastRemoved){archive.unshift(lastRemoved);lastRemoved=null;persist();renderSaved();toast('Brief restored.');}break;case'spin':spin({touch:e.pointerType==='touch'});break;case'browse-deck':setView('library');break;case'about-open':$('#about-dialog').showModal();break;case'add-open':$('#add-dialog').showModal();break;case'save-brief':saveBrief();break;case'copy-brief':copy(briefText(),'Brief copied.');break;case'research-copy':copy(briefText(true),'Research prompt copied. Take it to your preferred AI agent.');break;case'share-brief':{const payload={cards:current,duration};copy(location.origin+location.pathname+'#brief='+encodeURIComponent(JSON.stringify(payload)),'Share link copied. It opens this exact combination.');break;}case'download-brief':download(`t725-${started}.md`,briefText());break;case'clear-search':$('#search').value='';renderLibrary();$('#search').focus();break;case'export-deck':download('t725-full-prompt-library.md','# Tentatively 725 — Full prompt library\n\n'+keys.map(k=>`## ${categories[k].label}\n\n${deck(k).map(x=>`### ${x.title}\n\n${x.context ? x.context + '\n\n' : ''}${x.prompt}${x.start?'\n\nFirst step: '+x.start:''}`).join('\n\n')}`).join('\n\n'));break;case'export-saved':download('t725-brief-archive.md',archive.map(exportSaved).join('\n\n---\n\n'));break;}});
$('#duration').addEventListener('change',e=>{duration=Number(e.target.value);renderBrief();persist();});$('#search').addEventListener('input',renderLibrary);$('#saved-list').addEventListener('input',e=>{const id=e.target.dataset.note;if(id){archive.find(x=>x.id===id).notes=e.target.value;if(!persist())toast('Notes could not be stored. Export the archive to keep them.');}});$('.brand').addEventListener('click',e=>{e.preventDefault();setView('machine');});
$('#add-form').addEventListener('submit',e=>{e.preventDefault();const title=$('#custom-title').value.trim(),prompt=$('#custom-prompt').value.trim();if(!title||!prompt)return;const category=$('#custom-category').value;custom.push({id:'custom-'+crypto.randomUUID(),category,title,prompt,start:''});activeCategory=category;const saved=persist();$('#add-dialog').close();e.target.reset();$('#search').value='';renderLibrary();renderReels();toast(saved?'Your prompt is in the deck.':'Prompt added for this session. Download the library to keep it.');});
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}}));
loadInitial();render();if(!durable)toast('Browser storage is unavailable. Download briefs to keep a copy.');

const motionToggle = $('#motion-toggle');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function updateMotionControl() {
  const paused = document.body.classList.contains('motion-paused');
  motionToggle.hidden = reducedMotion.matches;
  motionToggle.setAttribute('aria-pressed', String(paused));
  motionToggle.textContent = paused ? 'Resume animation' : 'Pause animation';
}
try { document.body.classList.toggle('motion-paused', localStorage.getItem('t725-pause-motion') === 'yes'); } catch {}
motionToggle.addEventListener('click', () => {
  const paused = document.body.classList.toggle('motion-paused');
  try { localStorage.setItem('t725-pause-motion', paused ? 'yes' : 'no'); } catch {}
  updateMotionControl();
});
reducedMotion.addEventListener('change', updateMotionControl);
updateMotionControl();

const leverButton = $('#pull-lever');
const cabinetStage = $('#cabinet-stage');
let leverDrag;
let ignoreLeverClick = false;

function showLeverTravel(amount) {
  cabinetStage.style.setProperty('--lever-travel', amount);
  document.dispatchEvent(new CustomEvent('machine:lever-travel', {detail: amount}));
}

leverButton.addEventListener('pointerdown', event => {
  if (spinning || event.button !== 0 || !event.isPrimary) return;
  ignoreLeverClick = false;
  leverDrag = {id: event.pointerId, start: event.clientY, amount: 0, moved: false};
  leverButton.setPointerCapture(event.pointerId);
});

leverButton.addEventListener('pointermove', event => {
  if (leverDrag?.id !== event.pointerId) return;
  const distance = event.clientY - leverDrag.start;
  leverDrag.moved ||= Math.abs(distance) > 7;
  const reach = Math.min(98, Math.max(52, cabinetStage.clientHeight * 0.23));
  leverDrag.amount = Math.max(0, Math.min(1, distance / reach));
  showLeverTravel(leverDrag.amount);
});

function releaseLever(event) {
  if (leverDrag?.id !== event.pointerId) return;
  const {amount, moved} = leverDrag;
  leverDrag = null;
  ignoreLeverClick = moved;
  const dragged = event.type === 'pointerup' && amount >= 0.6;
  if (dragged) spin({dragged: true, touch: event.pointerType === 'touch'});
  showLeverTravel(0);
}
leverButton.addEventListener('pointerup', releaseLever);
leverButton.addEventListener('pointercancel', releaseLever);
leverButton.addEventListener('lostpointercapture', releaseLever);
leverButton.addEventListener('click', event => {
  if (!ignoreLeverClick || event.detail === 0) spin({touch: event.pointerType === 'touch'});
  ignoreLeverClick = false;
});
