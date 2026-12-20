'use strict';
const $ = selector=>document.querySelector(selector);
const $$ = selector=>[...document.querySelectorAll(selector)];
const icon = id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const file = (id,small=false)=>'./images/'+(small?'s-':'')+'p'+id+'.webp';
const label = p=>p.name+(p.code?' (kode '+p.code+')':'');
const sub = p=>categories[p.category]+(p.code?' · Kode '+p.code:'');
const wa = message=>'https://wa.me/6285191204410?text='+encodeURIComponent(message);
const ext = ' target="_blank" rel="noopener noreferrer"';
const closeButton = '<button class="ic dialog-close" data-act="close" aria-label="Tutup">'+icon('x')+'</button>';
const detail = $('#detail'), side = $('#side'), light = $('#light');
const active = {room:0, more:false, photoType:0, all:false, viewer:[], index:0, drawer:'', selected:null, picture:0, count:1};
let favorites = new Set();
try {
  const values=JSON.parse(localStorage.getItem('jepara:favorites:v1')||'[]');
  if(Array.isArray(values))favorites=new Set(values.filter(byId));
} catch {}
const tell = message=>$('#notice').textContent=message;
const general='Halo Jepara Mebel Store, saya ingin bertanya tentang koleksi mebel jati. Bisa dibantu?';
$$('[data-wa]').forEach(a=>a.href=wa(general));
function source(item){
  return '<a class="source" href="'+item.post+'"'+ext+'>'+icon('tiktok')+(item.type===3?'Tonton di TikTok':'Lihat di TikTok')+'</a>';
}
function present(modal,content){
  modal.innerHTML=content;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function saveButton(p){
  const on=favorites.has(p.id);
  return '<button class="ic save" data-save="'+p.id+'" aria-pressed="'+on+'" aria-label="'+(on?'Hapus dari favorit, ':'Simpan ke favorit, ')+p.name+'">'+icon('love')+'</button>';
}
function syncSaved(){
  const count=$('#badge');
  count.hidden=!favorites.size;
  count.textContent=favorites.size;
  $$('[data-save]').forEach(b=>{
    const id=b.dataset.save, on=favorites.has(id);
    b.setAttribute('aria-pressed',on);
    b.setAttribute('aria-label',(on?'Hapus dari favorit, ':'Simpan ke favorit, ')+byId(id).name);
  });
}
function toggleSave(id){
  if(favorites.has(id))favorites.delete(id);
  else favorites.add(id);
  try{localStorage.setItem('jepara:favorites:v1',JSON.stringify([...favorites]));}catch{}
  tell(byId(id).name+(favorites.has(id)?' disimpan ke favorit.':' dihapus dari favorit.'));
  syncSaved();
  if(side.open&&active.drawer==='saved')drawerResults();
}
function frame(p){
  return '<span class="frame" style="--scale:'+p.scale+'%;--y:'+p.y+'%;--x:'+p.x+'%"><img src="'+file(p.photos[0],true)+'" alt="" loading="lazy" decoding="async"></span>';
}
function item(p,small=false){
  return '<div class="'+(small?'minirow':'card')+'"><button class="'+(small?'mini':'product')+'" data-product="'+p.id+'">'+frame(p)+
    '<span><span class="name">'+p.name+'</span><span class="sub">'+sub(p)+'</span></span></button>'+saveButton(p)+'</div>';
}
function filters(target, choices, change){
  const parent=$(target);
  parent.innerHTML=choices.map((name,i)=>'<button type="button" aria-pressed="'+(i===0)+'">'+name+'</button>').join('');
  const group=Array.from(parent.children);
  group.forEach((b,i)=>b.addEventListener('click',()=>{
    group.forEach(el=>el.setAttribute('aria-pressed',el===b));
    change(i);
    if(parent.scrollWidth>parent.clientWidth){
      const left=b.getBoundingClientRect().left-parent.getBoundingClientRect().left;
      parent.scrollLeft+=left-(parent.clientWidth-b.clientWidth)/2;
    }
  }));
}
function showProducts(){
  const list=catalogue.filter(p=>!active.room||p.category===active.room);
  const shown=active.more?list:list.slice(0,8);
  $('#products').innerHTML=shown.map(p=>item(p)).join('');
  const more=$('#showMore');
  more.textContent=active.more?'Tampilkan Lebih Sedikit':'Lihat Semua Produk ('+list.length+')';
  more.hidden=list.length<=8;
  tell(shown.length+' produk ditampilkan.');
}
function toggleMore(section,prop,render){
  const start=$(section);
  active[prop]=!active[prop];render();
  if(!active[prop])start.scrollIntoView({block:'start'});
}
filters('#rooms',categories,i=>{active.room=i;active.more=false;showProducts()});
$('#showMore').onclick=()=>{
  toggleMore('#koleksi','more',showProducts);
  if(active.more)$$('#products .product')[8]?.focus({preventScroll:true});
};
function filteredGallery(){
  return gallery.filter(photo=>!active.photoType||photo.type===active.photoType);
}
function showGallery(){
  const list=filteredGallery();
  const shown=active.all?list:list.slice(0,8);
  const region=$('#photos');
  region.classList.toggle('expanded',active.all);
  region.innerHTML=shown.map((photo,i)=>{
    const alt=types[photo.type]+' · '+photo.product.name;
    const modifier=photo.type===2?' poster':photo.type===3?' video':'';
    const alignment=({'29-3':44,'29-9':64,'25-14':58,'29-13':94,'25-10':85,'31-0':77,'31-4':62})[photo.id]||68;
    return '<button class="tile'+modifier+'" style="--fy:'+alignment+'%" data-photo="'+i+'" aria-label="Buka '+alt+', '+(i+1)+'"><img src="'+file(photo.id,true)+'" alt="'+alt+'" loading="lazy" decoding="async"><span class="mark">'+icon(photo.type===3?'play':'expand')+'</span></button>';
  }).join('');
  $('#morePhotos').hidden=list.length<=8;
  $('#morePhotos').textContent=active.all?'Tampilkan Lebih Sedikit':'Lihat Semua Gambar ('+list.length+')';
  tell(shown.length+' gambar ditampilkan.');
}
filters('#photoTypes',types,i=>{active.photoType=i;active.all=false;showGallery()});
$('#morePhotos').onclick=()=>{
  toggleMore('#galeri','all',showGallery);
  if(active.all)$$('#photos .tile')[8]?.focus({preventScroll:true});
};
function openSide(which){
  active.drawer=which;
  const searching=which==='search';
  present(side,closeButton+'<h2 id="sideTitle">'+(searching?'Cari Produk':'Favorit Saya')+'</h2>'+
    (searching?'<label class="find">'+icon('search')+'<input id="query" aria-label="Nama, kategori, atau kode produk" type="search" placeholder="Cari kursi, meja, atau kode produk" autocomplete="off" autofocus></label>':'')+
    '<div id="sideList"></div>');
  drawerResults();
  if(searching){
    $('#query').focus();
    $('#query').oninput=drawerResults;
  }
}
function search(query){
  const q=query.trim().toLowerCase().replace(/\blemari\b/g,'almari');
  if(!q)return catalogue;
  const code=q.replace(/^kode\s+/,'');
  const exact=catalogue.filter(p=>p.code&&p.code.toLowerCase()===code);
  if(exact.length)return exact;
  return catalogue.filter(p=>{
    const key=(label(p)+' '+categories[p.category]+' '+p.description+' jati').toLowerCase().replace(/\blemari\b/g,'almari').replaceAll('-',' ');
    return q.replaceAll('-',' ').split(/\s+/).every(word=>key.includes(word));
  });
}
function drawerResults(){
  const saved=active.drawer==='saved';
  const list=saved?[...favorites].map(byId):search($('#query').value);
  const container=$('#sideList');
  if(!list.length){
    container.innerHTML='<div class="empty">'+icon(saved?'love':'search')+'<h3>'+(saved?'Belum ada favorit':'Produk tidak ditemukan')+'</h3><p class="note">'+(saved?'Tekan ikon hati pada produk untuk menyimpan dan membandingkan pilihan Anda.':'Coba nama lain seperti “Madura” atau cari berdasarkan kode toko.')+'</p><button class="btn" data-act="'+(saved?'browse':'reset')+'">'+(saved?'Jelajahi Koleksi':'Hapus Pencarian')+'</button></div>';
    return;
  }
  const message='Halo Jepara Mebel Store, boleh minta informasi harga dan ketersediaan untuk produk berikut?\n\n'+list.map((p,i)=>(i+1)+'. '+label(p)).join('\n')+'\n\nTerima kasih.';
  container.innerHTML='<p class="sidehint" aria-live="polite">'+list.length+(saved?' produk tersimpan':' produk ditemukan')+'</p>'+list.map(p=>item(p,true)).join('')+
    (saved?'<a class="btn askall" href="'+wa(message)+'"'+ext+'>'+icon('wa')+'Tanyakan Pilihan Saya</a>':'');
}
function updateWa(){
  const p=active.selected, number=active.count;
  const city=$('#city').value.trim();
  $('#qty').textContent=number;
  $('#less').disabled=number<=1;
  $('#add').disabled=number>=99;
  const msg='Halo Jepara Mebel Store, saya tertarik dengan '+label(p)+'.\nSaya ingin menanyakan harga untuk '+number+' '+(p.category===4||p.id==='rahwono'?'unit':'set')+'.\nBoleh tahu ukuran dan stok terbarunya?'
    +(city?'\nMohon info ongkos kirim ke '+city+' juga.':'')+'\nTerima kasih.';
  $('#ask').href=wa(msg);
}
function selectPhoto(index){
  active.picture=index;
  const photo=photoById(active.selected.photos[index]);
  const alt=photo.product.name+' · '+types[photo.type];
  $('.mainpic').innerHTML='<img src="'+file(photo.id)+'" alt="'+alt+'" class="'+(photo.type===3?'cover-video':'')+'"><span class="ic">'+icon('expand')+'</span>';
  $$('#detail [data-thumb]').forEach((button,i)=>button.setAttribute('aria-pressed',i===index));
  $('#origin').innerHTML=source(photo);
}
function openProduct(id,preferred){
  const p=byId(id);
  if(!p)return;
  active.selected=p;
  active.count=1;
  const thumbs=p.photos.length<2?'':'<div class="thumbs">'+p.photos.map((id,i)=>
    '<button data-thumb="'+i+'" aria-label="'+types[photoById(id).type]+' '+(i+1)+'"><img src="'+file(id,true)+'" alt=""></button>').join('')+'</div>';
  present(detail,closeButton+'<div class="split"><div class="media"><button class="mainpic" aria-label="Perbesar gambar produk" data-act="zoom"></button>'+thumbs+'</div>'+
    '<div class="info"><p class="eyebrow">'+sub(p)+'</p><h2 id="productName">'+p.name+'</h2><p>'+p.description+'</p>'+
    '<div class="selection"><div class="row"><strong>Jumlah</strong><div class="number"><button id="less" aria-label="Kurangi jumlah" class="step">'+icon('minus')+'</button><output id="qty">1</output><button id="add" aria-label="Tambah jumlah" class="step">'+icon('plus')+'</button></div></div>'+
    '<label for="city">Kota atau kabupaten tujuan <span>(opsional)</span></label><div class="city"><input id="city" placeholder="Misalnya Surabaya" maxlength="85" autocomplete="address-level2"></div>'+
    '<div class="buyline"><a id="ask" class="btn"'+ext+'>'+icon('wa')+'Cek harga &amp; stok</a>'+saveButton(p)+'</div>'+
    '<p class="note">Pesan akan terbuka di WhatsApp. Anda bisa meninjaunya sebelum mengirim.</p><div id="origin"></div></div></div></div>');
  $('#less').onclick=()=>{if(active.count>1)active.count--;updateWa()};
  $('#add').onclick=()=>{if(active.count<99)active.count++;updateWa()};
  $('#city').oninput=updateWa;
  selectPhoto(Math.max(0,p.photos.indexOf(alternate.get(preferred)||preferred)));
  updateWa();
}
function openLight(items,index){
  active.viewer=items;
  present(light,'<div class="bar"><span id="photoCount" aria-live="polite"></span>'+closeButton+'</div>'+
    '<div class="stage"><button class="ic" data-delta="-1" aria-label="Sebelumnya">'+icon('prev')+'</button><img alt=""><button class="ic" data-delta="1" aria-label="Berikutnya">'+icon('next')+'</button></div>'+
    '<div class="light-foot"><div><h3></h3><div id="galleryPost"></div></div><button class="btn cream" id="seePiece" data-act="showpiece">Lihat Produk</button></div>');
  $$('[data-delta]').forEach(el=>el.hidden=items.length<2);
  $('#seePiece').textContent=detail.open?'Kembali ke Produk':'Lihat Produk';
  setLight(index);
}
function setLight(index){
  const n=active.viewer.length;
  active.index=(index+n)%n;
  const photo=active.viewer[active.index];
  $('#photoCount').textContent=(active.index+1)+' / '+n+'  ·  '+types[photo.type];
  const img=$('.stage img');
  img.src=file(photo.id);
  img.alt=photo.product.name+' · '+types[photo.type];
  img.className=photo.type===3?'cover-video':'';
  $('.light-foot h3').textContent=photo.product.name;
  $('#galleryPost').innerHTML=source(photo);
  if(detail.open)selectPhoto(active.index);
}
function menu(on){
  $('#navigation').classList.toggle('open',on);
  $('#mobileNav').setAttribute('aria-expanded',on);
  $('#mobileNav').innerHTML=icon(on?'x':'menu');
}
document.addEventListener('click',event=>{
  const target=event.target;
  if(target.closest('#mobileNav')){menu(!$('#navigation').classList.contains('open'));return}
  if($('#navigation').classList.contains('open'))menu(false);
  if(target.tagName==='DIALOG'){
    const rect=target.getBoundingClientRect();
    if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)target.close();
    return;
  }
  const b=target.closest('button');
  if(!b)return;
  const d=b.dataset;
  if(d.product)openProduct(d.product);
  if(d.save)toggleSave(d.save);
  if('photo' in d)openLight(filteredGallery(),Number(d.photo));
  if('thumb' in d)selectPhoto(Number(d.thumb));
  if(d.delta)setLight(active.index+Number(d.delta));
  switch(d.act){
    case 'search':case 'saved':openSide(d.act);break;
    case 'close':b.closest('dialog').close();break;
    case 'browse':side.close();location.hash='koleksi';$('#koleksi').scrollIntoView();break;
    case 'reset':$('#query').value='';drawerResults();$('#query').focus();break;
    case 'zoom':openLight(active.selected.photos.map(photoById),active.picture);break;
    case 'showpiece':{
      const photo=active.viewer[active.index];
      light.close();
      if(!detail.open)openProduct(photo.product.id,photo.id);
      break;
    }
  }
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&$('#navigation').classList.contains('open'))menu(false);
  if(event.target.matches('input'))return;
  const dir=event.key==='ArrowLeft'?-1:event.key==='ArrowRight'?1:0;
  if(dir&&light.open)setLight(active.index+dir);
  else if(dir&&detail.open){
    const n=active.selected.photos.length;
    selectPhoto((active.picture+dir+n)%n);
  }
});
let swipe=null;
light.addEventListener('touchstart',e=>{swipe=e.touches.length===1?e.touches[0]:null},{passive:true});
light.addEventListener('touchend',e=>{
  if(!swipe)return;
  const end=e.changedTouches[0];
  const dx=end.clientX-swipe.clientX,dy=end.clientY-swipe.clientY;
  if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.6)setLight(active.index+(dx<0?1:-1));
  swipe=null;
},{passive:true});
function trackNav(){
  const links=$$('nav a');
  let selected=links[0];
  for(const a of links)if($(a.hash).getBoundingClientRect().top<innerHeight*.32)selected=a;
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)selected=links.at(-1);
  links.forEach(a=>{if(a===selected)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
window.addEventListener('scroll',trackNav,{passive:true});
window.addEventListener('resize',()=>{if(innerWidth>790)menu(false);trackNav()});
showProducts();showGallery();syncSaved();trackNav();
