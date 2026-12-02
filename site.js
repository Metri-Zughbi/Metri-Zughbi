// Native dialogs with ordinary-link fallback, no dependencies.
document.addEventListener('click', function(event) {
  const cv=event.target.closest('[data-cv]');
  if(cv && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey){
    const dialog=document.querySelector('#cv-dialog');
    if(dialog && typeof dialog.showModal==='function'){
      event.preventDefault(); const frame=dialog.querySelector('iframe');
      if(!frame.getAttribute('src')) frame.src=frame.dataset.pdf;
      dialog.showModal(); return;
    }
  }
  const link=event.target.closest('[data-lightbox]');
  if(link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey){
    const dialog=document.querySelector('#image-dialog');
    if(dialog && typeof dialog.showModal==='function'){
      event.preventDefault(); const card=link.closest('.collection-card'); const img=dialog.querySelector('img');
      img.src=link.href; img.alt=link.querySelector('img').alt;
      dialog.querySelector('#image-title').textContent=card?.querySelector('h3')?.textContent || link.dataset.title || link.querySelector('img').alt || 'Photograph';
      dialog.querySelector('#image-caption').textContent=card?.querySelector('.collection-caption p:not(.eyebrow)')?.textContent || link.dataset.caption || ''; 
      if(dialog.classList.contains('comparison-dialog')) setupComparison(dialog,link);
      dialog.showModal(); return;
    }
  }
  const close=event.target.closest('[data-close]'); if(close) close.closest('dialog').close();
  if(event.target.tagName==='DIALOG') event.target.close();
});

// Only the edited image is shown or requested until the visitor chooses the original.
function setupComparison(dialog, link){
  const image=dialog.querySelector('img'), toggle=dialog.querySelector('#original-toggle');
  const version=dialog.querySelector('#image-version'), status=dialog.querySelector('#comparison-status');
  const edited=link.href, original=link.getAttribute('data-original');
  const alt=link.querySelector('img').alt; let generation=0;
  const showEdited=()=>{image.src=edited; image.alt=alt; version.textContent='Edited micrograph'; toggle.textContent='Show original'; toggle.setAttribute('aria-pressed','false');};
  const clearStatus=()=>{status.hidden=true;status.textContent='';};
  showEdited(); clearStatus(); toggle.hidden=!original; toggle.disabled=false;
  toggle.onclick=()=>{
    const current=++generation; clearStatus();
    if(toggle.getAttribute('aria-pressed')==='true'){showEdited();return;}
    toggle.disabled=true; toggle.textContent='Loading original…';
    const candidate=new Image();
    candidate.onload=()=>{if(current!==generation||!dialog.open)return;image.src=candidate.src;image.alt=alt+' — unedited version';version.textContent='Original / unedited micrograph';toggle.textContent='Show edited';toggle.setAttribute('aria-pressed','true');toggle.disabled=false;};
    candidate.onerror=()=>{if(current!==generation||!dialog.open)return;showEdited();status.textContent='Original image unavailable. The edited version is still displayed.';status.hidden=false;toggle.disabled=false;};
    candidate.src=original;
  };
  dialog.onclose=()=>{++generation;toggle.disabled=false;toggle.onclick=null;image.removeAttribute('src');clearStatus();};
}

// One registry powers the gallery and both banners. No original images are assigned to img.src here.
let bannerCleanups=[];
function initializePortfolio(){
  bannerCleanups.forEach(fn=>fn()); bannerCleanups=[];
  const images=window.MICROGRAPHS||[];
  const asset=path=>window.portfolioAsset ? window.portfolioAsset(path) : path;
  function element(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
  function imageLink(entry,cls){
    const a=element('a',cls);a.href=asset(entry.edited);a.dataset.lightbox='';if(entry.original)a.dataset.original=asset(entry.original);
    a.dataset.title=entry.title;a.dataset.caption=entry.caption||'';
    const img=element('img');img.src=asset(entry.edited);img.alt=entry.alt||entry.title;img.loading='lazy';a.append(img);return a;
  }
  document.querySelectorAll('[data-micro-grid]').forEach(grid=>{
    grid.replaceChildren();const technique=grid.dataset.microGrid;
    images.filter(x=>x.technique===technique).forEach((entry,i)=>{
      const card=element('article','collection-card micrograph-card');const a=imageLink(entry,'gallery-image-link');
      a.append(element('span','image-expand','View image ↗'));const caption=element('div','collection-caption');
      caption.append(element('p','eyebrow',technique.toUpperCase()+' / '+String(i+1).padStart(2,'0')),element('h3','',entry.title),element('p','',entry.caption));card.append(a,caption);grid.append(card);
    });
    if(!grid.children.length)grid.append(element('p','section-foot','New micrographs coming soon.'));
  });
  document.querySelectorAll('[data-micro-banner]').forEach(banner=>{
    if(!images.length)return;
    banner.replaceChildren();const track=element('div','banner-track'),controls=element('div','banner-controls');
    const prev=element('button','','←'),next=element('button','','→'),pause=element('button','','Pause'),count=element('span','banner-count');
    prev.type=next.type=pause.type='button';prev.setAttribute('aria-label','Previous micrographs');next.setAttribute('aria-label','Next micrographs');
    let start=0,timer=null,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,hover=false;
    const visible=()=>Math.min(images.length,matchMedia('(max-width:650px)').matches?2:3);
    function draw(){track.replaceChildren();const n=visible();for(let i=0;i<n;i++){const entry=images[(start+i)%images.length];const a=imageLink(entry,'banner-tile');if(banner.dataset.bannerLink){a.href=banner.dataset.bannerLink;delete a.dataset.lightbox;delete a.dataset.original;}a.append(element('span','',entry.technique.toUpperCase()));track.append(a);}count.textContent=`${start+1} / ${images.length}`;track.classList.remove('is-rotating');void track.offsetWidth;track.classList.add('is-rotating');}
    function shift(n){start=(start+n+images.length)%images.length;draw();}
    function restart(){clearInterval(timer);if(!paused&&!hover&&!document.hidden&&images.length>visible())timer=setInterval(()=>shift(1),4200);}
    prev.onclick=()=>{shift(-1);restart();};next.onclick=()=>{shift(1);restart();};pause.onclick=()=>{paused=!paused;pause.textContent=paused?'Play':'Pause';restart();};pause.textContent=paused?'Play':'Pause';
    const enter=()=>{hover=true;restart();},leave=()=>{hover=false;restart();};banner.addEventListener('mouseenter',enter);banner.addEventListener('mouseleave',leave);
    const focus=()=>{hover=true;restart();},blur=e=>{if(!banner.contains(e.relatedTarget)){hover=false;restart();}};banner.addEventListener('focusin',focus);banner.addEventListener('focusout',blur);
    const resize=()=>{draw();restart();};window.addEventListener('resize',resize);document.addEventListener('visibilitychange',restart);
    controls.append(prev,count,next,pause);banner.append(track,controls);draw();restart();bannerCleanups.push(()=>{clearInterval(timer);window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',restart);});
  });
}
// Expand the chosen portrait portal into a full-screen photographic reveal before navigating.
document.addEventListener('click',e=>{
  const link=e.target.closest('[data-portal]');if(!link||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!Element.prototype.animate)return;
  e.preventDefault();if(document.querySelector('.portal-transition'))return;
  const box=link.querySelector('.orb').getBoundingClientRect(),x=box.left+box.width/2,y=box.top+box.height/2;
  const radius=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));const overlay=document.createElement('div');overlay.className='portal-transition';overlay.setAttribute('aria-hidden','true');
  const photo=document.createElement('img');photo.src=document.querySelector('.portrait img').src;photo.alt='';const title=document.createElement('strong');title.textContent=link.dataset.portal;overlay.append(photo,title);document.body.append(overlay);
  const anim=overlay.animate([{clipPath:`circle(${box.width/2}px at ${x}px ${y}px)`},{clipPath:`circle(${radius+30}px at ${x}px ${y}px)`}],{duration:650,easing:'cubic-bezier(.65,0,.2,1)',fill:'forwards'});
  photo.animate([{transform:'scale(1)'},{transform:'scale(1.18)'}],{duration:650,fill:'forwards'});title.animate([{opacity:0,transform:'scale(.9)'},{opacity:1,transform:'scale(1)'}],{duration:500,delay:100,fill:'both'});
  const go=()=>{if(window.portfolioNavigate){window.portfolioNavigate(link.getAttribute('href'));overlay.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'}).finished.then(()=>overlay.remove());}else{location.assign(link.href);}};
  anim.finished.then(go,go);
});
window.addEventListener('pageshow',()=>document.querySelector('.portal-transition')?.remove());
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initializePortfolio);else initializePortfolio();
