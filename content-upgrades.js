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
  const categoryDescriptions = {
    prompts: 'Explore creative AI photo editing prompts to transform your photos with amazing styles and effects.',
    codes: 'Find ready-to-use photo editing codes, copy them and use them to create amazing photo edits.',
    vn: 'Discover VN video editing templates with QR codes, previews and easy editing guides.',
    capcut: 'Discover CapCut templates for creative videos, transitions and quick edits.',
    tzone: 'Explore green screen, overlays, effects and creative video-editing resources.'
  };
  let allPosts = [];
  const postKey = p => p.key || `${p.category}:${p.slug || p.title}`;
  function notify(message) {
    let toast = $('#zrx-toast');
    if (!toast) { toast=document.createElement('div'); toast.id='zrx-toast'; toast.setAttribute('role','status'); document.body.appendChild(toast); }
    toast.textContent=message; toast.classList.add('show'); clearTimeout(notify.timer); notify.timer=setTimeout(()=>toast.classList.remove('show'),2200);
  }
  function rememberView(post) {
    const key=postKey(post), recent=safeRead('zrx_recent',[]).filter(x=>x.key!==key);
    recent.unshift({key,title:post.title,url:post.url,category:post.category,image:post.image,description:post.description,at:Date.now()});
    safeWrite('zrx_recent',recent.slice(0,12));
    const counts=safeRead('zrx_views',{}); counts[key]=(counts[key]||0)+1; safeWrite('zrx_views',counts);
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
      try { if(navigator.share) await navigator.share({title:post.title,text:post.description,url}); else {await navigator.clipboard.writeText(url);notify('Post link copied');} }
      catch(e){ if(e.name!=='AbortError') { try{await navigator.clipboard.writeText(url);notify('Post link copied');}catch{notify('Share is not available on this browser');} } }
    });
    actions.append(bookmark,share); card.appendChild(actions);
  }
  function makePostCard(post) {
    const card=document.createElement('article'); card.className='resource-card post-card'; card.dataset.category=post.category; card.dataset.search=[post.title,post.description,post.category].join(' ').toLowerCase(); card.dataset.title=post.title.toLowerCase(); card.dataset.createdAt=String(Date.parse(post.createdAt)||post.order||0);
    const media=document.createElement('a'); media.className='post-card-media'; media.href=post.url; media.addEventListener('click',()=>rememberView(post));
    if(post.image){const img=document.createElement('img');img.src=post.image;img.alt=post.title;img.loading='lazy';img.decoding='async';img.onerror=()=>{img.remove();media.classList.add('no-post-image');};media.appendChild(img);}
    const tag=document.createElement('span');tag.className='post-category-tag';tag.textContent=post.label;
    const isNew=post.createdAt && Date.now()-Date.parse(post.createdAt)<7*86400000;if(isNew){const fresh=document.createElement('span');fresh.className='post-new-badge';fresh.textContent='NEW';media.appendChild(fresh);}
    const title=document.createElement('strong');title.className='post-image-title';title.textContent=post.title;
    media.append(tag,title); card.appendChild(media);
    const desc=document.createElement('p');desc.className='post-purpose';desc.textContent=categoryDescriptions[post.category]||post.description||'';
    const cta=document.createElement('a');cta.className='resource-detail-link';cta.href=post.url;cta.textContent=post.action||'View Details →';cta.addEventListener('click',()=>rememberView(post));
    card.append(desc,cta); addCardActions(card,post); return card;
  }
  async function json(path) { const r=await fetch(path+'?v='+Date.now(),{cache:'no-store'}); if(!r.ok) throw new Error(path); return r.json(); }
  async function githubFiles(folder) { const r=await fetch(`${API}/${folder}?ref=main`,{headers:{Accept:'application/vnd.github+json'}}); if(!r.ok) throw new Error(folder); return r.json(); }
  async function latestCommit(path) { try { const r=await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/commits?path=${encodeURIComponent(path)}&per_page=1`,{headers:{Accept:'application/vnd.github+json'}}); const a=r.ok?await r.json():[]; return a[0]?.commit?.committer?.date||''; } catch { return ''; } }
  async function getPosts() {
    const posts=[];
    try { const a=await json('./prompts/manifest.json'); a.forEach((x,i)=>posts.push({category:'prompts',label:'PHOTO EDITING PROMPT',title:x.title||'AI Photo Prompt',description:x.description||'',image:x.image?(x.image.startsWith('assets/')?'./'+x.image:'./prompts/'+x.image.replace(/^prompts\//,'')):'',url:'./'+(x.file?.startsWith('prompts/')?x.file:'prompts/'+(x.file||'')),slug:x.file||x.title,order:i})); } catch {}
    try { const files=await githubFiles('assets/vn'); const groups={}; files.filter(f=>f.type==='file'&&/\.(png|jpe?g|webp|gif)$/i.test(f.name)).forEach(f=>{const b=f.name.replace(/\.[^.]+$/,'');const title=b.replace(/[-_](preview|qr)$/i,'');const k=title.toLowerCase();groups[k]??={title,preview:null,qr:null,path:f.path};if(/[-_]preview$/i.test(b))groups[k].preview=f;else if(/[-_]qr$/i.test(b))groups[k].qr=f;}); const arr=Object.values(groups).filter(x=>x.preview); const dates=await Promise.all(arr.map(x=>latestCommit(x.preview.path))); arr.forEach((x,i)=>posts.push({category:'vn',label:'VN TEMPLATE',title:x.title.replace(/[-_]/g,' '),description:categoryDescriptions.vn,image:x.preview.download_url,url:'./vn-template.html?template='+encodeURIComponent(x.title),slug:x.title,createdAt:dates[i],action:'View VN Template QR & How to Use →'})); } catch {}
    try { const files=await githubFiles('photo-codes/images'); const imgs=files.filter(f=>f.type==='file'&&/\.(png|jpe?g|webp|gif)$/i.test(f.name)); const dates=await Promise.all(imgs.map(f=>latestCommit(f.path))); imgs.forEach((f,i)=>{const title=f.name.replace(/\.[^.]+$/,'').replace(/[-_]/g,' ');posts.push({category:'codes',label:'PHOTO EDITING CODE',title,image:f.download_url,description:categoryDescriptions.codes,url:'./code-template.html?file='+encodeURIComponent(f.name),slug:f.name,createdAt:dates[i],action:'View Code →'});}); const textFiles=await githubFiles('photo-codes'); textFiles.filter(f=>f.type==='file'&&/\.txt$/i.test(f.name)).forEach((f,i)=>posts.push({category:'codes',label:'PHOTO EDITING CODE',title:f.name.replace(/\.txt$/i,'').replace(/[-_]/g,' '),description:categoryDescriptions.codes,url:'./code-template.html?text='+encodeURIComponent(f.name),slug:f.name,action:'View Code →'})); } catch {}
    try { const a=await json('./capcut/manifest.json'); a.forEach((x,i)=>posts.push({category:'capcut',label:'CAPCUT TEMPLATE',title:x.title||'CapCut Template',description:x.description||'',image:x.image?'./capcut/'+x.image.replace(/^\//,''):'',url:'./template-detail.html?category=capcut&index='+i,slug:String(i),templateUrl:x.templateUrl,downloadUrl:x.downloadUrl,action:'View CapCut Template →',order:i})); } catch {}
    try { const a=await json('./tzone/manifest.json'); a.forEach((x,i)=>posts.push({category:'tzone',label:'ZRX SAMRAT T-ZONE',title:x.title||'T-Zone Template',description:x.description||'',image:x.image?'./tzone/'+x.image.replace(/^\//,''):'',url:'./template-detail.html?category=tzone&index='+i,slug:String(i),instagramUrl:x.instagramUrl,downloadUrl:x.downloadUrl,action:'View T-Zone Template →',order:i})); } catch {}
    return posts;
  }
  function byNewest(posts){return posts.slice().sort((a,b)=>{const da=Date.parse(a.createdAt)||0,db=Date.parse(b.createdAt)||0;return db-da || (b.order??0)-(a.order??0) || b.title.localeCompare(a.title);});}
  function renderGrid(id,posts){const box=$('#'+id);if(!box)return;box.innerHTML='';if(!posts.length){box.innerHTML='<p class="empty-state">এখনও কোনো পোস্ট যোগ করা হয়নি। নতুন পোস্ট প্রকাশ হলে এখানে দেখা যাবে।</p>';return;}posts.forEach(p=>box.appendChild(makePostCard(p)));}
  function renderTrending(posts){const box=$('#trending-track');if(!box)return;box.innerHTML='';const sorted=byNewest(posts).slice(0,8);if(!sorted.length){box.innerHTML='<span class="empty-state">নতুন পোস্ট প্রকাশ হলে এখানে দেখা যাবে।</span>';return;}const flow=document.createElement('div');flow.className='trending-flow';[...sorted,...sorted].forEach((p,i)=>{const a=document.createElement('a');a.className='trending-item';a.href=p.url;a.innerHTML=`<span class="trending-dot">●</span><b>${esc(p.title)}</b><small>${esc(p.label)}</small>`;a.addEventListener('click',()=>rememberView(p));flow.appendChild(a);});box.appendChild(flow);if(sorted.length<8){const note=document.createElement('span');note.className='trending-note';note.textContent=`এখন ${sorted.length}টি বাস্তব পোস্ট পাওয়া গেছে; আরও পোস্ট যোগ হলে ৮টি বা তার বেশি দেখাবে।`;box.appendChild(note);}}
  function renderPersonalLists(){const bookmarks=safeRead('zrx_bookmarks',[]),recent=safeRead('zrx_recent',[]),views=safeRead('zrx_views',{});const popular=Object.entries(views).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([key])=>allPosts.find(p=>postKey(p)===key)).filter(Boolean);[['saved-posts','saved-gallery',bookmarks],['recent-posts','recent-gallery',recent],['popular-posts','popular-gallery',popular]].forEach(([section,id,list])=>{const sec=$('#'+section),box=$('#'+id);if(!sec||!box)return;sec.hidden=!list.length;box.innerHTML='';list.slice(0,4).forEach(x=>{const p=x.category?x:allPosts.find(q=>postKey(q)===x.key);if(p)box.appendChild(makePostCard(p));});});}
  function setupSearch(){const input=$('#site-search-input'),category=$('#search-category'),sort=$('#search-sort'),status=$('#site-search-status');if(!input)return;const apply=()=>{const q=input.value.trim().toLowerCase(),cat=category?.value||'all';let visible=0;document.querySelectorAll('.post-card').forEach(c=>{const ok=(!q||(c.dataset.search||'').includes(q))&&(cat==='all'||c.dataset.category===cat);c.hidden=!ok;if(ok)visible++;});if(status)status.textContent=q||cat!=='all'?`${visible}টি পোস্ট পাওয়া গেছে।`:'নাম বা বিভাগ দিয়ে খুঁজুন।';};input.addEventListener('input',apply);category?.addEventListener('change',apply);sort?.addEventListener('change',()=>{const grids=['home-prompts','home-codes','vn-gallery','capcut-gallery','tzone-gallery'];grids.forEach(id=>{const box=$('#'+id);if(!box)return;const cards=[...box.children];cards.sort((a,b)=>sort.value==='title'?(a.dataset.title||'').localeCompare(b.dataset.title||''):sort.value==='oldest'?(Number(a.dataset.createdAt)||0)-(Number(b.dataset.createdAt)||0):(Number(b.dataset.createdAt)||0)-(Number(a.dataset.createdAt)||0));cards.forEach(c=>box.appendChild(c));});});$('#site-search-clear')?.addEventListener('click',()=>{input.value='';if(category)category.value='all';apply();input.focus();});}
  function setupHeader(){const toggle=$('#header-search-toggle'),section=$('.site-search-section');toggle?.addEventListener('click',()=>{const open=section.classList.toggle('search-panel-open');toggle.setAttribute('aria-expanded',String(open));if(open)$('#site-search-input')?.focus();});const theme=$('#theme-toggle');const setTheme=t=>{document.documentElement.dataset.theme=t;safeWrite('zrx_theme',t);if(theme)theme.textContent=t==='light'?'☾ Dark Mode':'☼ Light Mode';};setTheme(localStorage.getItem('zrx_theme')||'dark');theme?.addEventListener('click',()=>setTheme(document.documentElement.dataset.theme==='light'?'dark':'light'));}
  function setupBackToTop(){let b=document.getElementById('back-to-top');if(!b){b=document.createElement('button');b.id='back-to-top';b.type='button';b.textContent='↑';b.setAttribute('aria-label','Back to top');document.body.appendChild(b);b.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));}const update=()=>b.classList.toggle('visible',window.scrollY>450);window.addEventListener('scroll',update,{passive:true});update();}
  function setupBrokenLinkReport(){const check=()=>{document.querySelectorAll('a[href],img[src]').forEach(el=>{const raw=el.getAttribute(el.tagName==='IMG'?'src':'href');if(!raw||/^(https?:|mailto:|tel:|#|data:|javascript:)/i.test(raw))return;const url=new URL(raw,location.href);if(url.origin!==location.origin)return; if(el.tagName==='IMG')el.addEventListener('error',()=>el.classList.add('asset-broken'),{once:true});});};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',check);else check();}
  async function init(){setupHeader();setupBackToTop();setupBrokenLinkReport();allPosts=byNewest(await getPosts());
    renderTrending(allPosts);
    renderGrid('home-prompts',allPosts.filter(p=>p.category==='prompts').slice(0,4));
    renderGrid('home-codes',allPosts.filter(p=>p.category==='codes').slice(0,2));
    renderGrid('vn-gallery',allPosts.filter(p=>p.category==='vn').slice(0,4));
    renderGrid('capcut-gallery',allPosts.filter(p=>p.category==='capcut').slice(0,2));
    renderGrid('tzone-gallery',allPosts.filter(p=>p.category==='tzone').slice(0,3));
    // Keep the homepage sections in sync with the latest-post limits.
    renderPersonalLists();setupSearch();$('#clear-saved')?.addEventListener('click',()=>{safeWrite('zrx_bookmarks',[]);renderPersonalLists();notify('Saved posts cleared');});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
