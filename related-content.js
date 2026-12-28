(() => {
  const scriptRoot = new URL('./', document.currentScript.src);
  const asset = path => new URL(path, scriptRoot).href;
  (async()=>{
    const path=location.pathname;
    const current=path.includes('vn-template')?'vn':path.includes('code-template')?'codes':path.includes('template-detail')?(new URLSearchParams(location.search).get('category')||''):path.includes('/prompts/')?'prompts':'';
    if(!current)return;
    try {
      const data=[];
      const load=async(path,cat)=>{try{const r=await fetch(asset(path));if(r.ok){const a=await r.json();a.forEach((x,i)=>data.push({cat,title:x.title||'Template',url:cat==='prompts'?asset(x.file?.startsWith('prompts/')?x.file:'prompts/'+x.file):asset('template-detail.html?category='+cat+'&index='+i)}));}}catch{}};
      await Promise.all([load('prompts/manifest.json','prompts'),load('capcut/manifest.json','capcut'),load('tzone/manifest.json','tzone')]);
      try { const vr=await fetch(asset('assets/vn/manifest.json')); if(vr.ok){const files=await vr.json();files.filter(n=>/[-_]preview\.(png|jpe?g|webp|gif)$/i.test(n)).forEach(n=>{const title=n.replace(/\.[^.]+$/,'').replace(/[-_]preview$/i,'');data.push({cat:'vn',title:title.replace(/[-_]/g,' '),url:asset('vn-template.html?template='+encodeURIComponent(title))});});}} catch {}
      data.push({cat:'codes',title:'Drone View Editing Code',url:asset('code-template.html?text=droneview.txt')});
      const related=data.filter(x=>x.cat===current||current==='prompts').filter(x=>new URL(x.url,location.href).href!==location.href).slice(0,4);
      if(!related.length)return;
      const section=document.createElement('section');section.className='related-posts hub-page';
      const h=document.createElement('h2');h.textContent='Related Posts';
      const list=document.createElement('div');list.className='related-links';
      related.forEach(x=>{const a=document.createElement('a');a.href=x.url;a.textContent=x.title+' →';list.appendChild(a);});
      section.append(h,list);const footer=document.querySelector('footer');if(footer)footer.before(section);else document.body.append(section);
    } catch {}
  })();
})();
