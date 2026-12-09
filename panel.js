document.addEventListener('click', event => {
  const button=event.target.closest('button');
  if(!button)return;
  if(button.dataset.confirm&&!window.confirm(button.dataset.confirm))event.preventDefault();
  if(button.matches('[data-sidebar]')){
    const sidebar=document.getElementById('panel-sidebar');
    sidebar.hidden=!sidebar.hidden;
    button.setAttribute('aria-expanded',String(!sidebar.hidden));
  }
  if(button.dataset.copyLanguage){
    const lang=button.dataset.copyLanguage;
    for(const key of ['title','spot','summary','body','seoTitle','seoDescription','canonical','alt','position','bio','agenda']){
      const target=button.form.elements[key==='title'?lang:key+(lang==='en'?'En':'Zh')];
      if(target&&!target.value)target.value=button.form.elements[key].value;
    }
    button.form.dispatchEvent(new Event('input'));
  }
  if(button.dataset.format){
    const area=button.form.elements[button.closest('[data-editor]').dataset.editor];
    const selected=area.value.slice(area.selectionStart,area.selectionEnd);
    const formats={bold:['**','**'],italic:['_','_'],heading:['### ',''],list:['- ','']};
    const [start,end]=formats[button.dataset.format];
    area.setRangeText(start+selected+end,area.selectionStart,area.selectionEnd,'end');
    area.focus();
    area.dispatchEvent(new Event('input',{bubbles:true}));
  }
});

const entry=document.querySelector('[data-entry]');
if(entry){
  const key='dernek-taslak:'+entry.dataset.entry;
  const endpoint='/panel/taslak/'+encodeURIComponent(entry.dataset.entry);
  const status=entry.querySelector('[data-draft-status]');
  const wasSaved=new URLSearchParams(location.search).has('saved');
  let timer,dirty=false,submitted=false;
  const recover=draft=>{
    if(dirty||!draft||!window.confirm('Kaydedilmemiş taslak geri yüklensin mi?'))return;
    for(const [name,value] of Object.entries(draft)){
      const field=entry.elements[name];
      if(field?.type==='checkbox')field.checked=value==='on';
      else if(field&&field.type!=='file')field.value=value;
    }
    dirty=true;
  };
  try{
    if(wasSaved)sessionStorage.removeItem(key);
    else{
      const local=JSON.parse(sessionStorage.getItem(key)||'null');
      if(local)recover(local);
      else fetch(endpoint,{cache:'no-store'}).then(response=>response.ok?response.json():null).then(recover).catch(()=>{});
    }
  }catch{}
  entry.addEventListener('input',()=>{
    dirty=true;
    clearTimeout(timer);
    const values=Object.fromEntries([...new FormData(entry)].filter(([,value])=>typeof value==='string'));
    for(const field of entry.querySelectorAll('input[type="checkbox"]'))values[field.name]=field.checked?'on':'off';
    try{sessionStorage.setItem(key,JSON.stringify(values));}catch{}
    timer=setTimeout(async()=>{
      try{
        const response=await fetch(endpoint,{method:'POST',body:new URLSearchParams({draft:JSON.stringify(values)})});
        if(!submitted)status.textContent=response.ok?'Geçici taslak sunucuya kaydedildi.':'Geçici taslak bu sekmede saklandı.';
      }catch{if(!submitted)status.textContent='Geçici taslak bu sekmede saklandı.';}
    },650);
  });
  entry.addEventListener('submit',()=>{
    dirty=false;
    submitted=true;
    clearTimeout(timer);
    sessionStorage.removeItem(key);
    entry.querySelector('button.cta').textContent='Kaydediliyor…';
  });
  window.addEventListener('beforeunload',event=>{if(dirty){event.preventDefault();event.returnValue='';}});
}

const rowForm=document.querySelector('[data-settings-rows]');
if(rowForm){
  const rows=rowForm.querySelector('[data-rows]');
  let index=rows.children.length;
  rowForm.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button)return;
    if(button.matches('[data-add-row]')){
      const template=rowForm.querySelector('[data-row-template]');
      rows.insertAdjacentHTML('beforeend',template.innerHTML.replaceAll('__index__',String(index++)));
    }
    const row=button.closest('[data-setting-row]');
    if(!row)return;
    if(button.matches('[data-remove]'))row.remove();
    if(button.dataset.move==='-1'&&row.previousElementSibling)rows.insertBefore(row,row.previousElementSibling);
    if(button.dataset.move==='1'&&row.nextElementSibling)rows.insertBefore(row.nextElementSibling,row);
  });
  rows.addEventListener('pointerdown',event=>{
    const legend=event.target.closest('legend');
    if(legend)legend.draggable=true;
  });
  let dragging;
  rows.addEventListener('dragstart',event=>{dragging=event.target.closest('[data-setting-row]');});
  rows.addEventListener('dragover',event=>{if(dragging)event.preventDefault();});
  rows.addEventListener('drop',event=>{
    const target=event.target.closest('[data-setting-row]');
    if(!dragging||!target||target===dragging)return;
    event.preventDefault();
    const below=event.clientY>target.getBoundingClientRect().top+target.offsetHeight/2;
    target[below?'after':'before'](dragging);
  });
  rows.addEventListener('dragend',()=>{dragging=null;});
}

if(entry){
  const preview=entry.querySelector('[data-seo-preview]');
  entry.addEventListener('input',()=>{
    for(const [selector,field,fallback] of [['url','canonical','slug'],['title','seoTitle','title'],['summary','seoDescription','summary']]){
      preview.querySelector('[data-seo-'+selector+']').textContent=entry.elements[field].value||entry.elements[fallback].value;
    }
  });
}
