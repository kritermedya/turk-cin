import { importedMedia } from './aktarim-icerik.mjs';
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { config, seed, kinds } from './content.mjs';
import { camptonFiles, e, publicStyles, render } from './views.mjs';

const output=new URL('./dist/',import.meta.url);
const origin=new URL(process.env.SITE_URL||'https://turk-cin.vercel.app').origin;
const items=seed.map((item,index)=>({status:'published',...item,id:index+1})).filter(item=>item.status==='published');
const archives=Object.keys(kinds).filter(kind=>!['sayfa','kategoriler','etiketler'].includes(kind));
const paths=new Set(['/','/iletisim',...archives.map(kind=>'/'+kind),...items.map(item=>item.kind==='sayfa'?'/'+item.slug:'/'+item.kind+'/'+item.slug)]);
const sitemap=[];
function write(name,content){
  const target=new URL(name,output);
  mkdirSync(new URL('./',target),{recursive:true});
  writeFileSync(target,content);
}
rmSync(output,{recursive:true,force:true});
mkdirSync(output);
for(const file of ['opening.css','site.js','dostluk.webp','ipekyolu-slider.webp','ipekyolu-slider-mobil.webp','bordo-desen.webp','vakif-ornaments.svg','vakif-flags.svg','dernek-logo.png','gamze-durmez.webp',...importedMedia.map(path=>path.slice(1)),...camptonFiles]){
  cpSync(new URL(file,import.meta.url),new URL(file,output));
}
write('site.css',publicStyles());
for(const lang of ['tr','en','zh']){
  const prefix=lang==='tr'?'':'/'+lang;
  for(const path of paths){
    let {html,status}=render({path,lang,items,settings:config,origin,staticSite:true});
    if(status!==200)continue;
    if(archives.includes(path.slice(1)))html=html.replace(/<form class="filters"[\s\S]*?<\/form>/,'').replace(/<a[^>]*href="[^"]*\?ozel=1"[^>]*>[^<]*<\/a>/,'');
    const route=prefix+(path==='/'&&prefix?'':path);
    write(route==='/'?'index.html':route.slice(1)+'.html',html);
    if(!html.includes('name="robots" content="noindex"'))sitemap.push(origin+route);
  }
}
write('404.html',render({path:'/404',items,settings:config,origin}).html);
write('robots.txt','User-agent: *\nDisallow: /panel\nSitemap: '+origin+'/sitemap.xml\n');
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+sitemap.map(url=>'<url><loc>'+e(url)+'</loc></url>').join('')+'</urlset>\n');
