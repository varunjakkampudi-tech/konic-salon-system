const $=s=>document.querySelector(s);
window.addEventListener('load',()=>setTimeout(()=>$('#loader').classList.add('done'),250));
$('#year').textContent=new Date().getFullYear();
const menu=$('#menuBtn'),mnav=$('#mobileNav');
menu.addEventListener('click',()=>{const o=mnav.classList.toggle('open');menu.setAttribute('aria-expanded',o)});
mnav.addEventListener('click',()=>{mnav.classList.remove('open');menu.setAttribute('aria-expanded','false')});
function openStatus(){const n=new Date(),mins=n.getHours()*60+n.getMinutes(),open=mins>=480&&mins<1260;
const t=open?'● Open now · Closes 9 PM':'○ Closed now · Opens 8 AM';
['#openStatus','#openStatus2'].forEach(s=>{const e=$(s);if(e)e.textContent=t});}
openStatus();setInterval(openStatus,60000);
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(e=>io.observe(e));
const box=$('#lightbox'),boxImg=$('#boxImg');
document.querySelectorAll('.gallery button').forEach(b=>b.addEventListener('click',()=>{boxImg.src=b.dataset.full;box.showModal()}));
$('#closeBox').addEventListener('click',()=>box.close());
box.addEventListener('click',e=>{if(e.target===box)box.close()});
$('#loadMap').addEventListener('click',()=>{$('#mapSlot').innerHTML='<iframe title="KONIC Unisex Saloon map" loading="lazy" src="https://www.google.com/maps?q=KONIC+UNISEX+SALOON+Adarsh+Nagar+Bhimavaram+534202&output=embed"></iframe>';$('#loadMap').remove()});
$('#bookForm').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);
const name=(f.get('name')||'').trim(),service=f.get('service');
if(!name||!service){$('#formError').textContent='Please add your name and choose a service.';return}
$('#formError').textContent='';
const lines=[`Hello KONIC, I am ${name}.`,`I would like to book: ${service}.`];
if(f.get('date'))lines.push(`Preferred date: ${f.get('date')}`);
if(f.get('time'))lines.push(`Preferred time: ${f.get('time')}`);
if((f.get('message')||'').trim())lines.push(f.get('message').trim());
window.open('https://wa.me/919030221444?text='+encodeURIComponent(lines.join('\n')),'_blank','noopener');});
