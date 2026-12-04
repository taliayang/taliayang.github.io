'use strict';
const $=id=>document.getElementById(id), en=new URLSearchParams(location.search).get('lang')==='en';
const t=(zh,eng)=>en?eng:zh;
const total=63,ratio=1065.83/839.055;
let current=1,zoom=1,request=0,loaded=false;
const chapters=[
 [1,'封面','Cover',0],[2,'扉页','Title page',0],[3,'序言','Preface',0],[4,'原书目录','Original contents',0],
 ['壹 · 日用 · 造器','I · Everyday objects'],[5,'彝族漆器','Yi lacquerware',2],[10,'周公山竹编','Zhougong Mountain bamboo weaving',12],
 ['贰 · 饮食 · 风味','II · Food & flavors'],[15,'钵钵鸡','Bobo chicken',22],[21,'甜皮鸭','Sweet-skin duck',34],[27,'黑茶','Dark tea',46],
 ['叁 · 工巧 · 纹饰','III · Crafts & patterns'],[32,'蜀绣','Shu embroidery',56],[37,'彝绣','Yi embroidery',66],[41,'木版年画','Woodblock New Year prints',74],[46,'峨眉扎染','Emei tie-dye',84],
 ['肆 · 身影 · 技艺','IV · Performance & movement'],[52,'成都皮影','Chengdu shadow puppetry',96],[57,'峨眉武术','Emei martial arts',106],
 [62,'致谢','Acknowledgments',0],[63,'编制信息','Colophon',0]
];
if(en){document.documentElement.lang='en';document.title='Intangible Cultural Heritage Lives on in Society · Read Online';$('exit').textContent='← Back to book';$('exit').href='../?lang=en#our-publication';$('contents-title').textContent='Contents';$('contents-note').textContent='From fieldwork to the everyday life of living heritage.';$('toc').textContent='☰ Contents';$('page-label').textContent='Spread';$('page').setAttribute('aria-label','Spread number');$('contents').setAttribute('aria-label','Contents');$('frame').setAttribute('aria-label','Book spread');$('close-contents').setAttribute('aria-label','Close contents');$('previous').setAttribute('aria-label','Previous spread');$('next').setAttribute('aria-label','Next spread');$('zoom-in').setAttribute('aria-label','Zoom in');$('zoom-out').setAttribute('aria-label','Zoom out');$('fit').title='Fit to window';$('go').textContent='Go';$('fullscreen').textContent='Fullscreen ⛶';$('failure-message').textContent='This spread could not be loaded. Please retry.';$('retry').textContent='Retry';$('hint').textContent='← → Turn pages · Click percentage to fit · Scroll or drag when zoomed';}
$('chapters').innerHTML=chapters.map(c=>typeof c[0]==='string'?`<div class="chapter-group">${en?c[1]:c[0]}</div>`:`<button type="button" data-page="${c[0]}"><span>${en?c[2]:c[1]}</span><small>${c[3]?'p. '+c[3]:''}</small></button>`).join('');
function source(n){return `pages/spread-${String(n).padStart(2,'0')}.webp`;}
function printed(n){if(n===1)return t('封面','Cover');if(n===2)return t('扉页','Title page');if(n===3)return t('序言','Preface');if(n===4)return t('目录','Contents');if(n===62)return t('致谢','Acknowledgments');if(n===63)return t('编制信息','Colophon');return t('原书 ','Original pp. ')+(2*(n-4)-1)+'–'+(2*(n-4));}
function sizing(){const frame=$('frame'),pad=innerWidth<=700?20:40;const base=Math.max(1,Math.min(frame.clientWidth-pad,(frame.clientHeight-pad)*ratio));const width=Math.round(base*zoom);$('sheet').style.width=width+'px';$('stage').style.width=Math.max(frame.clientWidth,width+pad)+'px';$('fit').textContent=Math.round(zoom*100)+'%';$('zoom-out').disabled=zoom<=1;$('zoom-in').disabled=zoom>=4;}
async function show(n){
 n=Number(n);if(!Number.isInteger(n)||n<1||n>total){$('page').value=current;return;}
 current=n;const token=++request;loaded=false;$('sheet').style.visibility='hidden';$('loading').hidden=false;$('loading').textContent=t('正在加载原书跨页…','Loading original spread…');$('failure').hidden=true;
 $('page').value=n;$('previous').disabled=n===1;$('next').disabled=n===total;$('printed').textContent=printed(n);
 const eligible=chapters.filter(c=>typeof c[0]==='number'&&c[0]<=n);const active=eligible.at(-1)[0];
 document.querySelectorAll('[data-page]').forEach(b=>b.setAttribute('aria-current',Number(b.dataset.page)===active?'true':'false'));
 const url=new URL(location.href);url.hash='spread='+n;history.replaceState(null,'',url);
 const img=new Image();img.src=source(n);
 try{await img.decode();if(token!==request)return;$('sheet').src=img.src;$('sheet').alt=t('《非遗在社会中活着》第 ','Intangible Cultural Heritage Lives on in Society, spread ')+n+' / '+total+' · '+printed(n);loaded=true;sizing();$('sheet').style.visibility='visible';$('loading').hidden=true;$('frame').scrollTo(0,0);$('announcement').textContent=t('第 ','Spread ')+n+' / '+total+' · '+printed(n);for(const near of [n-1,n+1])if(near>=1&&near<=total){const preload=new Image();preload.src=source(near);}}
 catch(error){if(token!==request)return;$('loading').hidden=true;$('failure').hidden=false;}
}
function contents(open){$('contents').hidden=!open;$('toc').setAttribute('aria-expanded',String(open));sizing();if(open)$('close-contents').focus();else $('toc').focus();}
$('toc').onclick=()=>contents($('contents').hidden);$('close-contents').onclick=()=>contents(false);
$('chapters').onclick=event=>{const b=event.target.closest('[data-page]');if(!b)return;show(Number(b.dataset.page));if(innerWidth<=700)contents(false);};
$('previous').onclick=()=>show(current-1);$('next').onclick=()=>show(current+1);
$('jump').onsubmit=event=>{event.preventDefault();show(Number($('page').value));$('page').blur();};
$('retry').onclick=()=>show(current);
function setZoom(z){zoom=Math.max(1,Math.min(4,z));sizing();if(zoom===1)$('frame').scrollTo(0,0);}
$('zoom-in').onclick=()=>setZoom(zoom+.5);$('zoom-out').onclick=()=>setZoom(zoom-.5);$('fit').onclick=()=>setZoom(1);
function fullLabel(){const full=Boolean(document.fullscreenElement)||document.body.classList.contains('immersive');$('fullscreen').textContent=full?t('退出全屏 ⛶','Exit fullscreen ⛶'):t('全屏阅读 ⛶','Fullscreen ⛶');$('fullscreen').setAttribute('aria-pressed',String(full));sizing();}
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.body.classList.contains('immersive'))document.body.classList.remove('immersive');else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else document.body.classList.add('immersive');}catch{document.body.classList.toggle('immersive');}fullLabel();};
document.addEventListener('fullscreenchange',fullLabel);
document.addEventListener('keydown',event=>{
 if(event.target.matches('input,textarea,select')||event.ctrlKey||event.metaKey||event.altKey)return;
 if(event.key==='ArrowLeft'){event.preventDefault();show(current-1);}else if(event.key==='ArrowRight'){event.preventDefault();show(current+1);}else if(event.key==='Home'){event.preventDefault();show(1);}else if(event.key==='End'){event.preventDefault();show(total);}else if(event.key==='Escape'){if(!$('contents').hidden)contents(false);else if(document.body.classList.contains('immersive')){document.body.classList.remove('immersive');fullLabel();}else if(!document.fullscreenElement)location.href=$('exit').href;}
});
let touch=null,drag=null;
$('frame').addEventListener('touchstart',e=>{touch=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null;},{passive:true});
$('frame').addEventListener('touchend',e=>{if(!touch||zoom!==1)return;const dx=e.changedTouches[0].clientX-touch[0],dy=e.changedTouches[0].clientY-touch[1];touch=null;if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.5)show(current+(dx<0?1:-1));},{passive:true});
$('frame').addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||zoom===1||e.target!==$('sheet'))return;drag=[e.clientX,e.clientY,$('frame').scrollLeft,$('frame').scrollTop];$('frame').setPointerCapture(e.pointerId);});
$('frame').addEventListener('pointermove',e=>{if(drag){$('frame').scrollLeft=drag[2]-(e.clientX-drag[0]);$('frame').scrollTop=drag[3]-(e.clientY-drag[1]);}});
$('frame').addEventListener('pointerup',()=>drag=null);$('frame').addEventListener('pointercancel',()=>drag=null);
new ResizeObserver(sizing).observe($('frame'));
const initial=Number(new URLSearchParams(location.hash.slice(1)).get('spread'));
show(initial>=1&&initial<=total?initial:1);
