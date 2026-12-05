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
const disclosures=[...document.querySelectorAll('.nav-dropdown, .language')];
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

  let active=0, timer;
  let paused=motion.matches, hovering=false, focused=false;
  function schedule(){
    clearTimeout(timer);
    if(!paused&&!hovering&&!focused&&!document.hidden)timer=setTimeout(()=>show(1),6500);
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
