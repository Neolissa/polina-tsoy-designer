const quiet = matchMedia('(prefers-reduced-motion: reduce)');
for (const group of document.querySelectorAll('[role=group]')) {
  const buttons = group.querySelectorAll('button');
  for (const choice of buttons) choice.onclick = () => {
    if (choice.getAttribute('aria-pressed') === 'true') return;
    for (const button of buttons) {
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      const active = button === choice;
      button.setAttribute('aria-pressed', String(active));
      panel.hidden = !active;
      if (!active) panel.querySelector('video')?.pause();
      else if (!quiet.matches) panel.animate([{opacity:.3,transform:'translateY(6px)'},{opacity:1,transform:'none'}],280);
    }
  };
}
const observer = new IntersectionObserver(entries => {
  for (const item of entries) if (item.isIntersecting) {
    observer.unobserve(item.target);
    if (!quiet.matches) item.target.animate([{transform:'translateY(22px)',opacity:.5},{transform:'none',opacity:1}],{duration:560,easing:'ease-out'});
  }
});
document.querySelectorAll('article,.bio').forEach(el => observer.observe(el));
const show = document.querySelector('.show');
const stage = show.querySelector('.stage');
const image = stage.querySelector('img');
const options = show.querySelectorAll('.switch button');
const dialog = document.querySelector('dialog');
const locale = document.documentElement.lang;
const assets = new URL('assets/', document.currentScript.src);
const copy = {
  ru: ['Как изменился дашборд после внедрения дизайн-системы','Личные цели и рейтинг сотрудников','Создание профиля в двух темах','Цели','Рейтинг','Вписать'],
  en: ['The dashboard before and after the design system rollout','Personal goals and employee rankings','Profile setup in light and dark modes','Goals','Rankings','Fit'],
  es: ['El panel antes y después de implementar el sistema de diseño','Objetivos personales y clasificación del equipo','Creación de un perfil en modo claro y oscuro','Objetivos','Ranking','Ajustar']
}[locale];
const comparison = Array.from(options, el => el.textContent);
const themes = Array.from(document.querySelectorAll('.tv button'), el => el.textContent);
const projects = [
 ['DocsBird',show.querySelector('p').textContent,comparison,['kit-before.webp','kit-after.webp']],
 ['WUW',copy[0],comparison,['frames/wuw-before.webp','frames/wuw-after.webp']],
 ['Coin',copy[1],copy.slice(3,5),['coin-goal.webp','coin-rating.webp']],
 ['TVIP',copy[2],themes,[document.querySelector('#day').src,document.querySelector('#night').src]]
];
let current=0;
function render(state,dir=0){
  const [name,caption,labels,files]=projects[current];
  show.dataset.project=current;
  show.querySelector('small').textContent=`0${current+1} / 0${projects.length}`;
  show.querySelector('h2').textContent=name;
  show.querySelector('p').textContent=caption;
  show.querySelector('a').href='#'+name.toLowerCase();
  options.forEach((b,i)=>{b.textContent=labels[i];b.setAttribute('aria-pressed',String(i===state))});
  const file=files[state];
  const side=state?'after':'before';
  const preview=current===0 ? `frames/${file}` : file;
  image.dataset.full=new URL(current===1 ? `frames/board-${side}.webp` : file, assets).href;
  image.src=new URL(preview,assets).href;
  image.alt=`${name}: ${caption} — ${labels[state]}`;
  if(!quiet.matches) image.animate([{opacity:.55},{opacity:1}],220);
}
function move(dir){current=(current+dir+projects.length)%projects.length;render(current<2?1:0,dir)}
show.querySelectorAll('.dial button').forEach((b,i)=>b.onclick=()=>move(i?1:-1));
options.forEach((b,i)=>b.onclick=()=>render(i));
show.onkeydown=e=>{if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)};
let start;
stage.ontouchstart=e=>{start=e.touches[0].clientX};
stage.ontouchend=e=>{const d=start-e.changedTouches[0].clientX;if(Math.abs(d)>45){e.preventDefault();move(Math.sign(d))}};
const viewport=dialog.querySelector('.viewport');
const zoom=dialog.querySelector('.zoom');
function setZoom(actual){
  viewport.classList.toggle('actual',actual);
  zoom.textContent=actual?copy[5]:'1:1';
  viewport.scrollTo(0,0);
}
zoom.onclick=()=>setZoom(!viewport.classList.contains('actual'));
stage.onclick=()=>{
  const full=viewport.querySelector('img');
  dialog.dataset.project=current;
  dialog.querySelector('b').textContent=projects[current][0]+' · '+show.querySelector('[aria-pressed=true]').textContent;
  full.src=image.dataset.full;full.alt=image.alt;
  setZoom(false);dialog.showModal();
};
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
render(1);
