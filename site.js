const html=document.documentElement;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const prefersDark=matchMedia('(prefers-color-scheme: dark)');
const storage={
  get(key,session=false){try{return (session?sessionStorage:localStorage).getItem(key);}catch{return null;}},
  set(key,value,session=false){try{(session?sessionStorage:localStorage).setItem(key,value);}catch{}}
};
const themeButtons=[...document.querySelectorAll('[data-theme-choice]')];
function theme(value){
  html.dataset.theme=value;
  for(const button of themeButtons)button.setAttribute('aria-pressed',String(button.dataset.themeChoice===value));
}
theme(storage.get('vakif-theme')||(prefersDark.matches?'dark':'light'));
for(const button of themeButtons)button.addEventListener('click',()=>{
  theme(button.dataset.themeChoice);
  storage.set('vakif-theme',button.dataset.themeChoice);
});
const menuButton=document.querySelector('.mobile-toggle');
const nav=document.getElementById('navigation');
const mobileNav=matchMedia('(max-width: 1024px)');
const disclosures=[...document.querySelectorAll('.nav-dropdown, .language, .site-search')];
function menu(open){
  nav.toggleAttribute('data-open',open);
  menuButton.setAttribute('aria-expanded',String(open));
  if(!open)for(const dropdown of disclosures)if(nav.contains(dropdown))dropdown.open=false;
}
menuButton?.addEventListener('click',()=>menu(!nav.hasAttribute('data-open')));
mobileNav.addEventListener('change',()=>{
  if(!nav||!menuButton)return;
  const focusInside=nav.contains(document.activeElement);
  menu(false);
  if(focusInside&&mobileNav.matches)menuButton.focus();
});
for(const dropdown of disclosures)dropdown.addEventListener('toggle',()=>{
  if(dropdown.open)for(const other of disclosures)if(other!==dropdown)other.open=false;
});
document.addEventListener('click',event=>{
  for(const dropdown of disclosures)if(!dropdown.contains(event.target))dropdown.open=false;
  if(nav?.hasAttribute('data-open')&&!nav.contains(event.target)&&!menuButton.contains(event.target))menu(false);
});
document.addEventListener('keydown',event=>{
  if(event.key!=='Escape')return;
  const dropdown=document.activeElement?.closest('details[open]');
  if(dropdown){
    dropdown.open=false;
    dropdown.querySelector('summary').focus();
  } else if(nav?.hasAttribute('data-open')){
    menu(false);
    menuButton.focus();
  }
});
const template=document.getElementById('opening');
if(template&&!motion.matches&&!storage.get('vakif-opening-plum',true)){
  storage.set('vakif-opening-plum','1',true);
  const intro=template.content.firstElementChild.cloneNode(true);
  const page=document.getElementById('page');
  let timeout;
  function finish(focus=false){
    if(!intro.isConnected)return;
    clearTimeout(timeout);
    document.removeEventListener('keydown',escape);
    motion.removeEventListener('change',onMotion);
    intro.remove();
    page.inert=false;
    if(focus||document.activeElement===document.body)document.getElementById('main').focus({preventScroll:true});
  }
  function escape(event){if(event.key==='Escape')finish(true);}
  function onMotion(event){if(event.matches)finish(true);}
  page.inert=true;
  document.body.append(intro);
  document.addEventListener('keydown',escape);
  motion.addEventListener('change',onMotion);
  intro.addEventListener('animationend',event=>{
    if(event.target===intro&&event.animationName==='exit')finish(true);
  });
  timeout=setTimeout(()=>finish(true),3200);
}
for(const slider of document.querySelectorAll('[data-slider]')){
  const messages=[...slider.querySelectorAll('.hero-message')];
  const images=[...slider.querySelectorAll('.hero-media picture')];
  const rotation=slider.querySelector('[data-rotation]');
  if(!rotation)continue;

  const dots = Array.from(slider.querySelectorAll('[data-slide-index]'));
  let active=0, timer;
  let paused=motion.matches, hovering=false, focused=false;
  function schedule(){
    clearTimeout(timer);
    if(!paused&&!hovering&&!focused&&!document.hidden)timer=setTimeout(()=>show(1),Number(messages[active].dataset.duration)||6000);
  }
  function show(step){
    const previous=active;
    active=(active+step+messages.length)%messages.length;
    for(const layers of [messages,images]){
      layers[previous].removeAttribute('data-current');
      layers[previous].inert=true;
      layers[active].setAttribute('data-current','');
      layers[active].inert=false;
    }
    dots[previous].removeAttribute("aria-current");
    dots[active].setAttribute("aria-current", "true");
    schedule();
  }
  function setPaused(value){
    paused=value;
    rotation.setAttribute('aria-pressed',String(paused));
    rotation.textContent=paused?'▶':'❚❚';
    schedule();
  }
  for(const button of slider.querySelectorAll('[data-slide]')){
    button.addEventListener('click',()=>show(Number(button.dataset.slide)));
  }
  dots.forEach((dot, index) => dot.addEventListener('click', () => show(index - active)));
  const media = slider.querySelector('.hero-media');
  let gesture;
  media.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch' && !event.target.closest('button')) {
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
    }
  });
  media.addEventListener('pointerup', (event) => {
    if (gesture?.id !== event.pointerId) return;
    const x = event.clientX - gesture.x;
    const y = event.clientY - gesture.y;
    gesture = undefined;
    if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y)) show(x < 0 ? 1 : -1);
  });
  media.addEventListener('pointercancel', () => { gesture = undefined; });
  rotation.addEventListener('click',()=>setPaused(!paused));
  slider.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'){hovering=true;schedule();}});
  slider.addEventListener('pointerleave',()=>{hovering=false;schedule();});
  slider.addEventListener('focusin',()=>{focused=true;schedule();});
  slider.addEventListener('focusout',event=>{focused=slider.contains(event.relatedTarget);schedule();});
  document.addEventListener('visibilitychange',schedule);
  motion.addEventListener('change',event=>setPaused(event.matches));
  setPaused(paused);
}
for(const gallery of document.querySelectorAll('[data-gallery]')){
  const buttons=[...gallery.querySelectorAll('[data-photo]')];
  const dialog=gallery.querySelector('dialog');
  let active=0;
  function show(index){
    active=(index+buttons.length)%buttons.length;
    const thumb=buttons[active].querySelector('img');
    const large=dialog.querySelector('img');
    large.src=thumb.src;
    large.alt=thumb.alt;
    dialog.querySelector('figcaption').textContent=(active+1)+' / '+buttons.length+(thumb.alt?' · '+thumb.alt:'');
  }
  for(const button of buttons)button.addEventListener('click',()=>{
    show(Number(button.dataset.photo));
    dialog.showModal();
  });
  dialog.querySelector('[data-close]').onclick=()=>dialog.close();
  dialog.querySelector('[data-prev]').onclick=()=>show(active-1);
  dialog.querySelector('[data-next]').onclick=()=>show(active+1);
  dialog.addEventListener('keydown',event=>{
    if(event.key==='ArrowLeft')show(active-1);
    if(event.key==='ArrowRight')show(active+1);
  });
}

const query = document.querySelector('[data-site-query]');
if (query) {
  const locale = html.lang === 'tr' ? 'tr' : 'zh';
  const results = Array.from(document.querySelector('[data-search-results]').children);
  const status = document.querySelector('[data-search-status]');
  const normalize = (value) => value.trim().toLocaleLowerCase(locale);
  query.addEventListener('input', () => {
    const value = normalize(query.value);
    let count = 0;
    for (const row of results) {
      row.hidden = !value || count >= 10 || !normalize(row.textContent).includes(value);
      if (!row.hidden) count++;
    }
    status.textContent = value && !count ? status.dataset.empty : '';
  });
}
if ('IntersectionObserver' in window && !motion.matches) {
  const counters = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      counters.unobserve(target);
      const end = Number(target.dataset.count);
      const formatter = new Intl.NumberFormat(html.lang);
      const start = performance.now();
      function tick(now) {
        const progress = Math.min((now - start) / 600, 1);
        target.textContent = formatter.format(Math.round(end * (1 - (1 - progress) ** 3)));
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
  });
  document.querySelectorAll('[data-count]').forEach((counter) => counters.observe(counter));
}
