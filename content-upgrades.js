/* ZRX SAMRAT Edit Zone — content and usability upgrades */
(() => {
  'use strict';
  const OWNER = 'samratsaho2010qq-arch';
  const REPO = 'ZRX-SAMRAT-edit-Zone-';
  const API = `https://api.github.com/repos/${OWNER}/${REPO}/contents`;
  const $ = (s, r=document) => r.querySelector(s);
  const safeRead = (key, fallback=[]) => { try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); } catch { return fallback; } };
  const safeWrite = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let allPosts = [];
  const postKey = p => p.key || `${p.category}:${p.slug || p.title}`;
  function notify(message) {
    let toast = $('#zrx-toast');
    if (!toast) { toast=document.createElement('div'); toast.id='zrx-toast'; toast.setAttribute('role','status'); document.body.appendChild(toast); }
    toast.textContent=message; toast.classList.add('show'); clearTimeout(notify.timer); notify.timer=setTimeout(()=>toast.classList.remove('show'),2200);
  }
  function addCardActions(card, post) {
    const actions=document.createElement('div'); actions.className='post-card-actions';
    const saved=safeRead('zrx_bookmarks',[]).some(x=>x.key===postKey(post));
    const bookmark=document.createElement('button'); bookmark.type='button'; bookmark.className='bookmark-action'; bookmark.textContent=saved?'★ Saved':'☆ Save'; bookmark.setAttribute('aria-pressed',String(saved));
    bookmark.addEventListener('click',()=>{
      let items=safeRead('zrx_bookmarks',[]); const key=postKey(post);
      if(items.some(x=>x.key===key)){items=items.filter(x=>x.key!==key);bookmark.textContent='☆ Save';bookmark.setAttribute('aria-pressed','false');notify('Saved post থেকে সরানো হয়েছে');}
      else {items.unshift({key,title:post.title,url:post.url,category:post.category,image:post.image,description:post.description});bookmark.textContent='★ Saved';bookmark.setAttribute('aria-pressed','true');notify('Post saved successfully');}
      safeWrite('zrx_bookmarks',items); renderPersonalLists();
    });
    const share=document.createElement('button'); share.type='button'; share.className='share-action'; share.textContent='↗ Share';
    share.addEventListener('click',async()=>{
      const url=new URL(post.url,location.href).href;
      try { if(navigator.share) await navigator.share({title:post.title,url}); else {await navigator.clipboard.writeText(url);notify('Post link copied');} }
      catch(e){ if(e.name!=='AbortError') { try{await navigator.clipboard.writeText(url);notify('Post link copied');}catch{notify('Share is not available on this browser');} } }
    });
    actions.append(bookmark,share); card.appendChild(actions);
  }
  function makePostCard(post) {
    const card=document.createElement('article'); card.className='resource-card post-card'; card.dataset.category=post.category; card.dataset.search=[post.title,post.description,post.category].join(' ').toLowerCase(); card.dataset.title=post.title.toLowerCase(); card.dataset.createdAt=String(Date.parse(post.createdAt)||post.order||0);
    const media=document.createElement('a'); media.className='post-card-media'; media.href=post.url; 
    if(post.image){const img=document.createElement('img');img.src=post.image;img.alt=post.title;img.loading='lazy';img.decoding='async';img.onerror=()=>{img.remove();media.classList.add('no-post-image');};media.appendChild(img);}
    const tag=document.createElement('span');tag.className='post-category-tag';tag.textContent=post.label;
    const isNew=post.createdAt && Date.now()-Date.parse(post.createdAt)<7*86400000;if(isNew){const fresh=document.createElement('span');fresh.className='post-new-badge';fresh.textContent='NEW';media.appendChild(fresh);}
    const title=document.createElement('strong');title.className='post-image-title';title.textContent=post.title;
    media.append(tag,title); card.appendChild(media);
    const cta=document.createElement('a');cta.className='resource-detail-link';cta.href=post.category==='capcut'&&post.templateUrl?post.templateUrl:post.url;if(post.category==='capcut'&&post.templateUrl){cta.target='_blank';cta.rel='noopener noreferrer';}cta.textContent=post.action||'View Details →';
    card.append(cta); addCardActions(card,post); return card;
  }
  async function json(path) { const r=await fetch(path+'?v='+Date.now(),{cache:'no-store'}); if(!r.ok) throw new Error(path); return r.json(); }
  async function githubFiles(folder) { const r=await fetch(`${API}/${folder}?ref=main`,{headers:{Accept:'application/vnd.github+json'}}); if(!r.ok) throw new Error(folder); return r.json(); }
  async function latestCommit(path) { try { const r=await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/commits?path=${encodeURIComponent(path)}&per_page=1`,{headers:{Accept:'application/vnd.github+json'}}); const a=r.ok?await r.json():[]; return a[0]?.commit?.committer?.date||''; } catch { return ''; } }
  async function getPosts() {
    const posts=[];
    try { const a=await json('./prompts/manifest.json'); a.forEach((x,i)=>posts.push({category:'prompts',label:'PHOTO EDITING PROMPT',title:x.title||'AI Photo Prompt',image:x.image?(x.image.startsWith('assets/')?'./'+x.image:'./prompts/'+x.image.replace(/^prompts\//,'')):'',url:'./'+(x.file?.startsWith('prompts/')?x.file:'prompts/'+(x.file||'')),slug:x.file||x.title,order:i})); } catch {}
    try { const files=await githubFiles('assets/vn'); const groups={}; files.filter(f=>f.type==='file'&&/\.(png|jpe?g|webp|gif)$/i.test(f.name)).forEach(f=>{const b=f.name.replace(/\.[^.]+$/,'');const title=b.replace(/[-_](preview|qr)$/i,'');const k=title.toLowerCase();groups[k]??={title,preview:null,qr:null,path:f.path};if(/[-_]preview$/i.test(b))groups[k].preview=f;else if(/[-_]qr$/i.test(b))groups[k].qr=f;}); const arr=Object.values(groups).filter(x=>x.preview); const dates=await Promise.all(arr.map(x=>latestCommit(x.preview.path))); arr.forEach((x,i)=>posts.push({category:'vn',label:'VN TEMPLATE',title:x.title.replace(/[-_]/g,' '),image:x.preview.download_url,url:'./vn-template.html?template='+encodeURIComponent(x.title),slug:x.title,createdAt:dates[i],action:'View VN Template QR & How to Use →'})); } catch {}
    try {
      const files=await githubFiles('photo-codes/images');
      const imgs=files.filter(f=>f.type==='file'&&/\.(png|jpe?g|webp|gif)$/i.test(f.name));
      const dates=await Promise.all(imgs.map(f=>latestCommit(f.path)));
      const toSlug=name=>name.replace(/\.[^.]+$/,'').toLowerCase().replace(/[^a-z0-9-]+/g,'-').replace(/^-+|-+$/g,'');
      imgs.forEach((f,i)=>{const title=f.name.replace(/\.[^.]+$/,'').replace(/[-_]/g,' ');posts.push({category:'codes',label:'PHOTO EDITING CODE',title,image:f.download_url,url:'./'+toSlug(f.name),slug:f.name,createdAt:dates[i],action:'View Code →'});});
      const textFiles=await githubFiles('photo-codes');
      const imageSlugs=new Set(imgs.map(f=>toSlug(f.name)));
      textFiles.filter(f=>f.type==='file'&&/\.txt$/i.test(f.name)&&!imageSlugs.has(toSlug(f.name))).forEach(f=>posts.push({category:'codes',label:'PHOTO EDITING CODE',title:f.name.replace(/\.txt$/i,'').replace(/[-_]/g,' '),url:'./'+toSlug(f.name),slug:f.name,action:'View Code →'}));
    } catch {}
    try { let a=[]; try { a=await json('./templates.json'); } catch { a=await json('./capcut/manifest.json'); } a.forEach((x,i)=>posts.push({category:'capcut',label:'CAPCUT TEMPLATE',title:x.title||'CapCut Template',image:x.image?(x.image.startsWith('http')?x.image:'./'+x.image.replace(/^\//,'')):'',url:'./template-detail.html?category=capcut&index='+i,slug:String(i),templateUrl:x.templateUrl,downloadUrl:x.downloadUrl,action:'Use This Template →',order:i})); } catch {}
    return posts;
  }
  function byNewest(posts){return posts.slice().sort((a,b)=>{const da=Date.parse(a.createdAt)||0,db=Date.parse(b.createdAt)||0;return db-da || (b.order??0)-(a.order??0) || b.title.localeCompare(a.title);});}
  function renderGrid(id,posts){const box=$('#'+id);if(!box)return;box.innerHTML='';if(!posts.length){box.innerHTML='<p class="empty-state">এখনও কোনো পোস্ট যোগ করা হয়নি। নতুন পোস্ট প্রকাশ হলে এখানে দেখা যাবে।</p>';return;}posts.forEach(p=>box.appendChild(makePostCard(p)));}
  function renderTrending(posts){
    const box=$('#trending-track');if(!box)return;box.innerHTML='';
    const sorted=byNewest(posts).slice(0,10);
    if(!sorted.length){box.innerHTML='<span class="empty-state">নতুন পোস্ট প্রকাশ হলে এখানে দেখা যাবে।</span>';return;}
    const flow=document.createElement('div');flow.className='trending-flow';
    [...sorted,...sorted].forEach((p,i)=>{
      const a=document.createElement('a');a.className='trending-item';a.href=p.url;
      const media=document.createElement('span');media.className='trending-thumb';
      if(p.image){const img=document.createElement('img');img.src=p.image;img.alt='';img.loading='lazy';img.decoding='async';img.onerror=()=>{img.remove();media.classList.add('trending-no-image');};media.appendChild(img);}else{media.classList.add('trending-no-image');media.textContent='✦';}
      const copy=document.createElement('span');copy.className='trending-copy';
      const title=document.createElement('b');title.textContent=p.title||'Creative Template';
      const category=document.createElement('small');category.textContent=p.label||'TRENDING';
      copy.append(title,category);a.append(media,copy);a.addEventListener('click',()=>rememberView(p));flow.appendChild(a);
    });
    box.appendChild(flow);
    if(sorted.length<8){const note=document.createElement('span');note.className='trending-note';note.textContent=`এখন ${sorted.length}টি বাস্তব পোস্ট পাওয়া গেছে; আরও পোস্ট যোগ হলে ৮টি বা তার বেশি দেখাবে।`;box.appendChild(note);}
  }
  function renderPersonalLists(){const bookmarks=safeRead('zrx_bookmarks',[]);const sec=$('#saved-posts'),box=$('#saved-gallery');if(!sec||!box)return;sec.hidden=!bookmarks.length;box.innerHTML='';bookmarks.slice(0,4).forEach(x=>{const p=x.category?x:allPosts.find(q=>postKey(q)===x.key);if(p)box.appendChild(makePostCard(p));});}
  function setupSearch(){const input=$('#site-search-input'),category=$('#search-category'),sort=$('#search-sort'),status=$('#site-search-status');if(!input)return;const apply=()=>{const q=input.value.trim().toLowerCase(),cat=category?.value||'all';let visible=0;document.querySelectorAll('.post-card').forEach(c=>{const ok=(!q||(c.dataset.search||'').includes(q))&&(cat==='all'||c.dataset.category===cat);c.hidden=!ok;if(ok)visible++;});if(status)status.textContent=q||cat!=='all'?`${visible}টি পোস্ট পাওয়া গেছে।`:'নাম বা বিভাগ দিয়ে খুঁজুন।';};input.addEventListener('input',apply);category?.addEventListener('change',apply);sort?.addEventListener('change',()=>{const grids=['home-prompts','home-codes','vn-gallery','capcut-gallery'];grids.forEach(id=>{const box=$('#'+id);if(!box)return;const cards=[...box.children];cards.sort((a,b)=>sort.value==='title'?(a.dataset.title||'').localeCompare(b.dataset.title||''):sort.value==='oldest'?(Number(a.dataset.createdAt)||0)-(Number(b.dataset.createdAt)||0):(Number(b.dataset.createdAt)||0)-(Number(a.dataset.createdAt)||0));cards.forEach(c=>box.appendChild(c));});});$('#site-search-clear')?.addEventListener('click',()=>{input.value='';if(category)category.value='all';apply();input.focus();});}
  function setupHeader(){
    const toggle=$('#header-search-toggle'),section=$('.site-search-section');
    toggle?.addEventListener('click',()=>{const open=section.classList.toggle('search-panel-open');toggle.setAttribute('aria-expanded',String(open));if(open)$('#site-search-input')?.focus();});
    const trigger=$('#theme-options-trigger'),panel=$('#theme-options-panel'),close=$('#theme-options-close');
    const validThemes=['original','dark-neon','purple-glow','blue-cyber','green-matrix','minimal-black'];
    const applyTheme=(theme,save=true)=>{
      const selected=validThemes.includes(theme)?theme:'original';
      if(selected==='original')document.documentElement.removeAttribute('data-theme');
      else document.documentElement.dataset.theme=selected;
      if(save){try{localStorage.setItem('zrx_theme_v2',selected);}catch{}}
      panel?.querySelectorAll('[data-theme-choice]').forEach(button=>{
        const active=button.dataset.themeChoice===selected;
        button.classList.toggle('is-selected',active);
        button.setAttribute('aria-pressed',String(active));
      });
    };
    let saved='original';try{saved=localStorage.getItem('zrx_theme_v2')||'original';}catch{}
    applyTheme(saved,false);
    const closePanel=()=>{if(panel)panel.hidden=true;trigger?.setAttribute('aria-expanded','false');};
    trigger?.addEventListener('click',()=>{if(!panel)return;const open=panel.hidden;panel.hidden=!open;trigger.setAttribute('aria-expanded',String(open));});
    close?.addEventListener('click',closePanel);
    panel?.querySelectorAll('[data-theme-choice]').forEach(button=>button.addEventListener('click',()=>{applyTheme(button.dataset.themeChoice);closePanel();}));
    document.addEventListener('click',event=>{if(panel&&!panel.hidden&&!panel.contains(event.target)&&!trigger?.contains(event.target))closePanel();});
    document.addEventListener('keydown',event=>{if(event.key==='Escape')closePanel();});
  }
  function setupBackToTop(){let b=document.getElementById('back-to-top');if(!b){b=document.createElement('button');b.id='back-to-top';b.type='button';b.textContent='↑';b.setAttribute('aria-label','Back to top');document.body.appendChild(b);b.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));}const update=()=>b.classList.toggle('visible',window.scrollY>450);window.addEventListener('scroll',update,{passive:true});update();}
  function setupBrokenLinkReport(){const check=()=>{document.querySelectorAll('a[href],img[src]').forEach(el=>{const raw=el.getAttribute(el.tagName==='IMG'?'src':'href');if(!raw||/^(https?:|mailto:|tel:|#|data:|javascript:)/i.test(raw))return;const url=new URL(raw,location.href);if(url.origin!==location.origin)return; if(el.tagName==='IMG')el.addEventListener('error',()=>el.classList.add('asset-broken'),{once:true});});};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',check);else check();}
  async function init(){setupHeader();setupBackToTop();setupBrokenLinkReport();allPosts=byNewest(await getPosts());
    renderTrending(allPosts);
    renderGrid('home-prompts',allPosts.filter(p=>p.category==='prompts').slice(0,4));
    renderGrid('home-codes',allPosts.filter(p=>p.category==='codes').slice(0,2));
    renderGrid('vn-gallery',allPosts.filter(p=>p.category==='vn').slice(0,4));
    renderGrid('capcut-gallery',allPosts.filter(p=>p.category==='capcut').slice(0,2));
    // Keep the homepage sections in sync with the latest-post limits.
    renderPersonalLists();setupSearch();$('#clear-saved')?.addEventListener('click',()=>{safeWrite('zrx_bookmarks',[]);renderPersonalLists();notify('Saved posts cleared');});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
