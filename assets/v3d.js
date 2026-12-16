/* Visual 3D (item 7). Leve, sem biblioteca. Respeita prefers-reduced-motion. */
(function(){
var still=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(hover: hover) and (pointer: fine)').matches;
var hero=document.querySelector('.feed-hero');
function addBlobs(){if(!hero)return;['b1','b2','b3'].forEach(function(c){var b=document.createElement('i');b.className='blob '+c;b.setAttribute('aria-hidden','true');hero.prepend(b)});requestAnimationFrame(function(){hero.classList.add('blobs-on')})}
// ordem da cascata
document.querySelectorAll('.strip,.deals,.lead-prods,.grid,.cards').forEach(function(g){Array.prototype.forEach.call(g.children,function(c,i){c.style.setProperty('--i',i%8)})});
// contadores
function count(el){var n=+el.getAttribute('data-count');if(!n)return;if(still){el.textContent=n;return}var t0=performance.now();(function f(t){var k=Math.min(1,(t-t0)/1100);el.textContent=Math.round(n*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)})(t0)}
var cs=document.querySelectorAll('[data-count]');
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){count(e.target);io.unobserve(e.target)}})});cs.forEach(function(c){io.observe(c)})}
// produto da semana: gira só depois que a página carregou
function startSpin(){addBlobs();var s=document.querySelector('.spin-card');if(s&&!still)s.classList.add('spin-on')}
if(document.readyState==="complete")startSpin();else addEventListener('load',function(){setTimeout(startSpin,300)});
if(still||!fine)return;
// inclinação 3D (máx 8 graus) com brilho que segue o cursor
var MAX=8;
document.querySelectorAll('.strip-item,.deal').forEach(function(c){
var g=document.createElement('span');g.className='glare';g.setAttribute('aria-hidden','true');c.appendChild(g);
var raf=0,px=0,py=0;
c.addEventListener('pointerenter',function(){c.classList.add('hov')});
c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();px=(e.clientX-r.left)/r.width-.5;py=(e.clientY-r.top)/r.height-.5;if(!raf)raf=requestAnimationFrame(function(){raf=0;c.style.transform='perspective(900px) rotateX('+(-py*2*MAX).toFixed(2)+'deg) rotateY('+(px*2*MAX).toFixed(2)+'deg) translateY(-4px)';g.style.setProperty('--gx',(px*50).toFixed(1)+'%');g.style.setProperty('--gy',(py*50).toFixed(1)+'%')})});
c.addEventListener('pointerleave',function(){c.classList.remove('hov');c.style.transform=''});
});
// paralaxe leve (só desktop)
var ticking=false;
addEventListener('scroll',function(){if(ticking)return;ticking=true;requestAnimationFrame(function(){var y=scrollY;if(y<900)document.querySelectorAll('.blob').forEach(function(b,i){b.style.translate='0 '+(y*(i+1)*.08).toFixed(1)+'px'});ticking=false})},{passive:true});
})();
