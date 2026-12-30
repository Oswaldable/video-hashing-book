'use strict';
// The three queries and four candidates use illustrative codes, not measured model outputs.
const samples = [
  {name:'雪山',scene:'mountain',code:'10110010'},
  {name:'帆船',scene:'sailboat',code:'01010101'},
  {name:'都市',scene:'city',code:'01101000'}
];
const library = [
  {name:'雪峰',scene:'peak',code:'10110011'},
  {name:'山林',scene:'forest',code:'10010110'},
  {name:'海湾',scene:'bay',code:'01010100'},
  {name:'夜景',scene:'night',code:'01101001'}
];
const distance = (a,b) => [...a].reduce((total,bit,i)=> total + (bit !== b[i]), 0);
const ranked = code => library.map(item => ({...item,distance:distance(item.code,code)})).sort((a,b) => a.distance-b.distance);

// The same photos appear in the experiment, ranking and four-step explanation.
function frame(scene, alt='') {
  return `<img class="scene" src="assets/lab/${scene}.webp" alt="${alt}" loading="lazy">`;
}
$('#show-photos').onclick = () => modal('#photo-sources');
const renderBits = (code,query) => [...code].map((bit,i) =>
  `<span style="--pos:${i}" class="${query && bit !== query[i]?'different':''}">${bit}</span>`
).join('');
const queryButtons = $('#queries');
const codeButtons = $('#query-code');
let choice = 0;
let code = samples[choice].code;
queryButtons.innerHTML = samples.map((q,i)=>
  `<button data-sample="${i}" aria-pressed="${i===0}">${frame(q.scene)}<span>${q.name}</span></button>`
).join('');
codeButtons.innerHTML = [...code].map((_,i)=>`<button type="button" data-bit="${i}"></button>`).join('');
function renderLab(animate = false) {
  $$('#queries button').forEach((btn,i)=>btn.setAttribute('aria-pressed', String(i===choice)));
  $$('#query-code button').forEach((btn,i)=>{
    btn.textContent=code[i];
    btn.setAttribute('aria-label',`第 ${i+1} 位，当前为 ${code[i]}，点击翻转`);
    btn.setAttribute('aria-pressed',String(code[i]==='1'));
    btn.classList.toggle('edited',samples[choice].code[i]!==code[i]);
  });
  $('#reset-bits').disabled = code === samples[choice].code;
  const results = ranked(code);
  const previous = new Map($$('.rank').map(row=>[row.dataset.code,row.offsetTop]));
  $('#rankings').innerHTML = results.map((r,i)=>`
    <div class="rank" data-code="${r.code}">
      <div class="rank-frame">${frame(r.scene)}<span>${r.name}</span></div>
      <span class="bit-row" aria-label="编码 ${r.code}">${renderBits(r.code,code)}</span>
      <strong class="score" aria-label="汉明距离 ${r.distance}">${r.distance}</strong>
    </div>`).join('');
  const nearest = results.filter(r => r.distance === results[0].distance);
  const closest = nearest.map(r=>r.name).join('、');
  $('#difference').innerHTML = `<span class="diff-dot"></span>橙色标出不同的位。<strong>${closest}</strong>${nearest.length>1?'并列':''}最近，汉明距离为 ${results[0].distance}。`;
  if (animate && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    $$('.rank').forEach(row=>{
      const dy = previous.get(row.dataset.code) - row.offsetTop;
      if (dy) row.animate([{transform:'translateY('+dy+'px)'},{transform:'none'}],{duration:310,easing:'ease-out'});
    });
  }
}
queryButtons.addEventListener('click',e=>{
  const button=e.target.closest('[data-sample]');
  if (button) {
    choice = Number(button.dataset.sample);
    code = samples[choice].code;
    renderLab(true);
  }
});
codeButtons.addEventListener('click',e=>{
  const bit = e.target.closest('[data-bit]');
  if (!bit) return;
  const i=Number(bit.dataset.bit);
  code=code.slice(0,i)+(code[i]==='0'?'1':'0')+code.slice(i+1);
  renderLab(true);
});
$('#reset-bits').onclick = () => { code=samples[choice].code; renderLab(true); };
renderLab();

// Animated primer. Each step is also available independently with motion turned off.
const movie=$('#movie');
const source = samples[0].code;
const steps=[
  {
    title:'提取关键帧', description:'用三张河口湖实拍照片模拟关键帧。前景在变，雪峰的轮廓始终可见，模型可以借此识别同一场景。',
    figure:`<div class="strip">${[frame('fuji-meadow','草地后的富士山'),frame('mountain','河口湖对岸的富士山'),frame('fuji-shore','山林和富士山倒影')].join('')}</div>`
  },
  {
    title:'生成哈希码', description:'模型把视频特征转成一串二进制数。这里用预设的 8 位编码举例。',
    figure:`<div class="encode">${frame(samples[0].scene,'湖畔的雪山')}${icon('arrow')}<div class="bit-row">${renderBits(source)}</div></div>`
  },
  {
    title:'计算汉明距离', description:'逐位比较两个编码。只有最后一位不同，所以汉明距离为 1。',
    figure:`<div class="compare"><div>查询<div class="bit-row">${renderBits(source)}</div></div>
       <div>雪峰<div class="bit-row">${renderBits(library[0].code,source)}</div></div></div>`
  },
  {
    title:'按距离排序',description:'把汉明距离小的片段排在前面。雪峰排在第一位，山林紧随其后。',
    figure:`<div class="strip ordered">${ranked(source).slice(0,3).map(r=>`<div>${frame(r.scene)}<span>${r.name}　距离 ${r.distance}</span></div>`).join('')}</div>`
  }
];
let step = 0, timer = 0, ended = false;
const control=$('#play-control');
$('.timeline').innerHTML=steps.map((s,i)=>`<button aria-label="第 ${i+1} 步，${s.title}"><b>${i+1}</b>${s.title}</button>`).join('');
function pause() {
  clearTimeout(timer);
  timer=0;
  control.innerHTML = ended?icon('reset')+'重播':icon('play')+'播放';
}
function play() {
  if (ended) showStep(0);
  control.innerHTML=icon('pause')+'暂停';
  timer=setTimeout(()=>{
    if (step===steps.length-1) {
      ended=true; pause(); return;
    }
    showStep(step+1);
    play();
  }, 4500);
}
function showStep(i) {
  step=i; ended=false;
  const s=steps[i];
  $('.stage').innerHTML=`<div class="diagram">${s.figure}</div><h3>${s.title}</h3><p>${s.description}</p>`;
  $$('.timeline button').forEach((btn,k) => {
    if (k===step) btn.setAttribute('aria-current','step');
    else btn.removeAttribute('aria-current');
  });
}
$$('.timeline button').forEach((btn,i)=>btn.onclick=()=>{showStep(i);pause();});
control.onclick=()=> timer?pause():play();
$$('[data-demo]').forEach(btn=>btn.onclick=()=>{
  modal('#movie');
  showStep(0); pause();
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) play();
});
movie.addEventListener('close',pause);
document.addEventListener('visibilitychange',()=>{ if(document.hidden && movie.open) pause(); });
