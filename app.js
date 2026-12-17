(() => {
"use strict";
const app = document.getElementById('app');
const sheet = document.getElementById('sheet');
const questions = window.OCTAVE_BANK;
const find = new Map(questions.map(q => [q.id,q]));
const topics = [...new Set(questions.map(q => q.theme))];
const labels = ['Все темы','Ввод и файлы','Строки и векторы','Графики и статистика'];
const scripts = ['', 'task1_dialog.m','task2_strings.m','task3_read_plot.m'];
const modes = {ticket:'Билет', cards:'Карточки', review:'Повторение', exam:'Экзамен'};
const storage = 'octave-lab5:practice:v1';
const esc = x => String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const count = n => `${n} ${n%10===1 && n%100!==11?'вопрос':n%10>=2 && n%10<=4 && !(n%100>=12 && n%100<=14)?'вопроса':'вопросов'}`;
const unique = (arr) => [...new Set(arr)];
const init = () => ({scope:'0',grades:{},run:null});
let data=init(), blocked=false;
try {
  const saved=JSON.parse(localStorage.getItem(storage));
  if (saved?.grades && typeof saved.scope==='string') {
    data=saved;
    if (data.run && !data.run.ids.every(k=>find.has(k))) data.run=null;
  }
} catch { blocked=true; }
function save(){
  try { localStorage.setItem(storage,JSON.stringify(data)); blocked=false; }
  catch { blocked=true; }
}
const pool = (scope=data.scope) => questions.filter(q=>scope==='0' || scope===String(q.part) || scope==='t'+topics.indexOf(q.theme));
const selected = scope => scope.startsWith('t') ? topics[Number(scope.slice(1))] : labels[+scope];
const passed = list => list.filter(q=>data.grades[q.id]===1).length;
const missed = list => list.filter(q=>data.grades[q.id]===-1);
const ratio = (x,total) => Math.round(100*x/total);
const note = () => blocked ? '<p class="notice">Браузер не разрешил сохранить прогресс. Он доступен до закрытия страницы.</p>':'';
const icons={
 forward:'M4 12h16m-7-7 7 7-7 7',
 back:'M20 12H4m7-7-7 7 7 7',
 down:'m6 9 6 6 6-6',
 next:'m9 6 6 6-6 6',
 close:'m6 6 12 12M6 18 18 6',
 check:'m4 12 5 5L20 6',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v5m0-9v.3',
 cards:'M8 7h12v14H8zM4 17 2 4l12-2 .4 2M11.5 12h5m-5 4h3',
 review:'M3 11a9 9 0 1 1 2.4 7.3M3 4v7h7',
 exam:'M7 5H5a1 1 0 0 0-1 1v15h16V6a1 1 0 0 0-1-1h-2M8 3h8v4H8zM8 14l3 3 5-6',
 list:'M4 6h.2M9 6h11M4 12h.2M9 12h11M4 18h.2M9 18h11',
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14'
};
function icon(key){
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}"/></svg>`;
}
function brand(){
  return `<div class="brand"><svg aria-hidden="true" viewBox="0 0 75 42"><path d="M3 23C10 24 10 9 15 16S21 45 26 26 34-10 39 15 47 43 51 24 59 12 63 18 68 21 72 19" fill="none" stroke="currentColor" stroke-width="5.2" stroke-linecap="round"/></svg>Octave</div>`;
}
function diagram(n){
  const paths=[];
  if(n===1) paths.push('<path d="M17 25Q17 18 24 18H48L57 28H103Q110 28 110 35V79Q110 85 104 85H23Q17 85 17 79ZM35 43l12 11-12 11m18-22 12 11-12 11m20 3h17" stroke-width="3.7"/>');
  if(n===2) paths.push('<path d="M18 29H9v48h9M95 29h9v48h-9" stroke-width="3.5"/><g stroke="none" fill="currentColor" font-weight="550" font-size="29"><text x="21" y="64">1 2 3</text><text x="106" y="28" font-size="21">T</text></g>');
  if(n===3){
    for(let i=-9;i<=9;i++) for(const swap of [false,true]){
      let d='';
      for(let j=-18;j<=18;j++){
        const [u,v]=swap?[j/2,i]:[i,j/2];
        const x=64+(u-v)*3.35, y=65+(u+v)*1.46-52*Math.exp(-(u*u+v*v)/30);
        d+=(j===-18?'M':'L')+x.toFixed(1)+' '+y.toFixed(1);
      }
      paths.push(`<path d="${d}"/>`);
    }
  }
  return `<svg class="illustration" aria-hidden="true" viewBox="0 0 128 100" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round">${paths.join('')}</svg>`;
}
const art=[null,diagram(1),diagram(2),diagram(3)];
function notebook(n){
  const list=pool(String(n));
  const active=data.scope!=='0' && pool()[0].part===n;
  const title=['','Ввод<br>и файлы','Строки<br>и векторы','Графики<br>и статистика'][n];
  return `<button class="notebook tone${n}" data-do="section" data-id="${n}" aria-pressed="${active}" aria-label="${labels[n]}, освоено ${passed(list)} из ${list.length}">
    <span class="cover"><span class="staples"></span><span class="covertext"><strong>${title}</strong>
    <small>${active?icon('check')+' ':''}${passed(list)} из ${list.length}</small></span>${art[n]}</span></button>`;
}
function meter(x,total){
  return `<div class="track" aria-hidden="true"><div style="width:${100*x/total}%"></div></div>`;
}
function home(){
  const list=pool(), done=passed(questions), errors=missed(list).length;
  const r=data.run, unfinished=r&&!r.finished;
  const resume=unfinished?`<button class="resume" data-do="resume"><span>Продолжить · ${modes[r.mode].toLowerCase()}<small>${esc(selected(r.scope))} · ${r.index+1} из ${r.ids.length}</small></span>${icon('forward')}</button>`:'';
  return `<div class="landing">
    <header>${brand()}<div class="utility"><button class="text-btn" data-do="browse">${icon('book')}Вопросы</button><button class="round" data-do="help" aria-label="Как заниматься">${icon('info')}</button></div></header>
    ${note()}
    <div class="layout">
      <div class="heading"><h1>Подготовка<br>к защите</h1>
        <div class="total" aria-label="Освоено ${done} из ${questions.length}"><b>${done} <span>из</span> ${questions.length}</b>${meter(done,questions.length)}</div>
      </div>
      <div class="stack" role="group" aria-label="Выбор раздела">${[1,2,3].map(notebook).join('')}</div>
      <div class="actions">
        ${resume}
        <button class="selector" data-do="topics"><span>${esc(selected(data.scope))}</span>${icon('down')}</button>
        <button class="primary start" data-do="ticket"><span>${unfinished?'Новый билет':'Начать билет'}</span><small>${count(Math.min(20,list.length))}</small>${icon('forward')}</button>
        <div class="modes">
          <button data-do="cards">${icon('cards')}Карточки</button>
          <button data-do="review">${icon('review')}Повторить${errors?`<b>${errors}</b>`:''}</button>
          <button data-do="exam">${icon('exam')}Экзамен</button>
        </div>
        ${r?.finished?'<button class="selector" data-do="result">Последний результат '+icon('next')+'</button>':''}
      </div>
    </div>
  </div>`;
}
function top(title,extra=''){
  return `<header class="subheader"><button class="round" data-do="home" aria-label="На главную">${icon('back')}</button><strong>${esc(title)}</strong>${extra||'<span></span>'}</header>`;
}
function context(q){
  return `<div class="kicker"><span class="tag tone${q.part}">${scripts[q.part]}</span><span>№ ${q.id}</span></div>`;
}
function block(s){
  if(!s)return '';
  const token=/('[^'\n]*'|\b(?:while|if|end|break|else|for|return|true)\b|\b\w+(?=\()|%\.?\d*[fds]|\\n)/g;
  return '<pre><code>'+s.split(token).map((part,i)=>i%2===0?esc(part):`<span class="${part.startsWith("'")?'str':part.match(/^(while|if|end|break|else|for|return|true)$/)?'kw':'fn'}">${esc(part)}</span>`).join('')+'</code></pre>';
}
function solution(q){
  const note=q.part===3&&((+q.id.split('.')[1]>=21&&+q.id.split('.')[1]<=30)||(+q.id.split('.')[1]>=73&&+q.id.split('.')[1]<=85))?
    '<small class="source">Требования к функциям приведены по разделу 5.6.3 методички. Конкретное поведение зависит от кода функций.</small>':'';
  return `<p class="explain">${esc(q.a)}</p>${block(q.example)}${note}`;
}
function question(q){
  return `${context(q)}<h1 class="question">${esc(q.q)}</h1>${q.src?`<details class="snippet" ${q.src.length<=165?'open':''}><summary>Фрагмент кода ${icon('down')}</summary>${block(q.src)}</details>`:''}`;
}
function answerOptions(r,q,a){
  const exam=r.mode==='exam';
  return `<div class="answers">${r.orders[r.index].map((id,i)=>{
    const chosen=a?.pick===id, show=a&&!exam;
    const cls=show&&id===0?'right':chosen?(exam?'chosen':'wrong'):'';
    const mark=show&&id===0?'check':show&&chosen?'close':'';
    return `<button class="option ${cls}" data-do="pick" data-id="${id}" ${a&&!exam?'disabled':''} ${exam?`aria-pressed="${chosen}"`:''}><b>${mark?icon(mark):i+1}</b><span>${esc(q.options[id])}</span></button>`;
  }).join('')}</div>`;
}
function quiz(){
  const r=data.run,q=find.get(r.ids[r.index]),a=r.answers[q.id];
  const oral=r.mode==='cards',exam=r.mode==='exam',end=r.index===r.ids.length-1;
  const unanswered=Object.keys(r.answers).length<r.ids.length;
  const button=(act,txt,cls='primary')=>`<button class="${cls}" data-do="${act}">${txt}${icon('forward')}</button>`;
  let action='', feedback='';
  if (oral&&!a){
    if (!r.open) action=button('show','Показать ответ');
    else {
      action=`<div class="pair"><button data-do="again" class="secondary">${icon('review')}Повторить</button><button data-do="known" class="primary">${icon('check')}Знаю</button></div>`;
      feedback=`<div class="feedback" aria-live="polite"><strong>Ответ</strong>${solution(q)}</div>`;
    }
  } else if(a) {
    if(!exam) feedback=`<div class="feedback ${a.good?'ok':'bad'}" aria-live="polite"><strong>${a.good?'Верно':'Стоит повторить'}</strong>${solution(q)}</div>`;
    action=button('next',end?(unanswered?'К пропущенному вопросу':exam?'Завершить экзамен':'Показать итог'):'Дальше');
  }
  return `<div class="study practice ${oral?'oral':''}">${top(modes[r.mode],`<button class="round" data-do="jump" aria-label="Номера вопросов">${icon('list')}</button>`)}
    ${note()}<div class="step"><span>${esc(q.theme)}</span><b>${r.index+1} / ${r.ids.length}</b></div>${meter(Object.keys(r.answers).length,r.ids.length)}
    <article>${question(q)}${oral?'':answerOptions(r,q,a)}${feedback}</article>
    ${!action&&oral===false?'<div class="quiet">Выбери один ответ</div>':''}
    ${action?`<div class="bottom">${action}</div>`:''}</div>`;
}
function reviewRow(q,a){
  return `<details class="reviewrow">
    <summary><span class="rowmeta">${a?`<b class="${a.good?'yes':'no'}">${a.good?'Верно':'Повторить'}</b> · `:''}${scripts[q.part]} · № ${q.id}</span>${esc(q.q)}${icon('down')}</summary>
    ${block(q.src)}${a?.pick>0?`<p class="picked">Твой ответ — ${esc(q.options[a.pick])}</p>`:''}
    ${a&&a.pick!=null?`<p class="key">Верный ответ — ${esc(q.options[0])}</p>`:''}${solution(q)}
    </details>`;
}
function result(){
  const r=data.run, done=r.ids.filter(id=>r.answers[id]), correct=done.filter(id=>r.answers[id].good).length;
  const part=done.length<r.ids.length;
  return `<div class="study">${top('Результат')}<section class="summary">
    <p>${esc(selected(r.scope))} · ${modes[r.mode]}</p><h1>${correct} из ${done.length}</h1>
    <p>${r.mode==='cards'?'Отмечено как знакомые':'Правильных ответов'} · ${ratio(correct,done.length)}%</p>
    ${part?`<p>Без ответа — ${r.ids.length-done.length}. Они не повлияли на результат.</p>`:''}
    ${done.length>correct?`<button data-do="retry" class="primary">Повторить ошибки (${done.length-correct})${icon('review')}</button>`:''}
    <button data-do="home" class="secondary">На главную</button>
    </section><h2>Разбор ответов</h2>${done.sort((a,b)=>Number(r.answers[a].good)-Number(r.answers[b].good)).map(id=>reviewRow(find.get(id),r.answers[id])).join('')}</div>`;
}
function browse(){
  return `<div class="study">${top('Вопросы и ответы')}<div class="filters"><button class="selector" data-do="topics">${esc(selected(data.scope))}${icon('down')}</button>
  <input id="query" type="search" aria-label="Поиск по вопросам и ответам" placeholder="Поиск по вопросам и ответам" autocomplete="off"></div><div id="matches">${matches('')}</div></div>`;
}
function matches(query){
  const words=query.toLowerCase().trim().split(/\s+/);
  const hits=pool().filter(q=>words.every(w=>[q.q,q.a,q.theme,q.src,scripts[q.part],q.id].join(' ').toLowerCase().includes(w)));
  return `<p class="quiet">${hits.length?count(hits.length):'Совпадений нет. Измени запрос или выбери все темы.'}</p>`+hits.map(q=>reviewRow(q)).join('');
}
let screen='home';
const pages={home,quiz,result,browse};
function render(next=screen,focus=false){
  screen=next;
  app.innerHTML=pages[screen]();
  if (focus) {
    window.scrollTo(0,0);
    const el=app.querySelector('h1')||app;
    el.setAttribute('tabindex','-1');
    el.focus({preventScroll:true});
  }
}
function go(next,replace=false){
  if(sheet.open)sheet.close();
  if(screen!==next || !history.state){
    history[replace||screen!=='home'?'replaceState':'pushState']({screen:next},'',next==='home'?location.pathname:'#'+next);
  }
  render(next,true);
}
function modal(title,content){
  sheet.innerHTML=`<div class="sheethead"><h2 id="modal-heading">${title}</h2><button class="round" data-do="dismiss" aria-label="Закрыть">${icon('close')}</button></div><div class="sheetbody">${content}</div>`;
  if(!sheet.open)sheet.showModal();
  sheet.querySelector('.sheetbody').scrollTop=0;
}
function topicsMenu(){
  const row=s=>{
    const list=pool(s);
    return `<button class="scope" data-do="scope" data-id="${s}" aria-pressed="${s===data.scope}">${esc(selected(s))}<span>${passed(list)} / ${list.length}</span></button>`;
  };
  modal('Выбери тему',row('0')+[1,2,3].map(n=>`<div class="group tone${n}">${row(String(n))}</div>${unique(pool(String(n)).map(q=>q.theme)).map(t=>row('t'+topics.indexOf(t))).join('')}`).join(''));
}
function numbers(){
  const r=data.run;
  modal(modes[r.mode],`<p>${esc(selected(r.scope))}. Ответов ${Object.keys(r.answers).length} из ${r.ids.length}.</p>
    <button class="secondary" data-do="end" ${Object.keys(r.answers).length?'':'disabled'}>Завершить сейчас</button>
    <div class="numbers">${r.ids.map((id,i)=>`<button data-do="number" data-id="${i}" class="${r.answers[id]?'answered':''} ${r.index===i?'current':''}" aria-label="Вопрос ${i+1}${r.answers[id]?', есть ответ':''}">${i+1}</button>`).join('')}</div>`);
}
function help(){
  modal('Как заниматься',`<p>В лабораторной № 5 три скрипта. Нажми на тетрадь, чтобы выбрать скрипт. Повторное нажатие вернет все разделы. Узкую тему можно выбрать над кнопкой билета.</p>
    <p><b>Билет.</b> До 20 вопросов. Сначала идут ошибки и новые вопросы. После ответа появится объяснение.</p>
    <p><b>Карточки.</b> Ответь вслух, открой разбор и оцени себя. В разделе «Вопросы» можно найти любую карточку по слову или номеру.</p>
    <p><b>Повторить.</b> Здесь собраны ошибки и карточки, которые ты отложил. Верный ответ или отметка «Знаю» засчитывает вопрос. Ошибка возвращает его на повторение.</p>
    <p><b>Экзамен.</b> Все вопросы выбранной темы без подсказок. Можно изменить ответ, перейти к любому номеру или закончить раньше через меню справа вверху.</p>
    <p>Прогресс сохраняется в этом браузере на этом устройстве. После очистки данных сайта он исчезнет.</p>
    <p>Примеры относятся к GNU Octave 11.3.0. Требования к read_signal и save_stats взяты из раздела 5.6.3 методички.</p>
    <button class="secondary" data-do="reset">Сбросить прогресс</button>`);
}
function shuffle(input){
  const copy=input.slice();
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}
function start(mode,confirmed=false){
  const old=data.run, scope=mode==='retry'?old.scope:data.scope;
  const list=pool(scope);
  const items=mode==='retry'?old.ids.filter(id=>old.answers[id]?.good===false).map(id=>find.get(id)):
    mode==='review'?missed(list):list;
  if(!items.length){
    modal('Нет вопросов для повтора',`<p>В выбранной теме пока нет ошибок или отложенных карточек.</p><button class="primary" data-do="dismiss">Понятно</button>`);
    return;
  }
  if(!confirmed && (mode==='exam'||old&&!old.finished)){
    modal(mode==='exam'?'Начать экзамен?':'Начать заново?',
    (mode==='exam'?`<p>${esc(selected(scope))} · ${count(list.length)}. Ответы можно менять до завершения. Разбор откроется в конце.</p>`:'')+
    (old&&!old.finished?`<p>Новый подход заменит незавершенный. ${old.mode==='exam'?'Ответы текущего экзамена будут потеряны.':'Уже выставленные оценки сохранятся.'}</p>`:'')+
    `<button class="primary" data-do="confirm" data-id="${mode}">Начать</button><button class="secondary" data-do="dismiss">Отмена</button>`);
    return;
  }
  const rank=q=>data.grades[q.id]??0;
  let batch=mode==='cards'?items.slice():shuffle(items);
  if(mode==='cards'||mode==='ticket')batch.sort((x,y)=>rank(x)-rank(y));
  if(mode!=='exam'&&mode!=='retry')batch=batch.slice(0,20);
  data.run={mode:mode==='retry'?'review':mode,scope,ids:batch.map(q=>q.id),orders:batch.map(()=>shuffle([0,1,2])),index:0,answers:{},open:false,finished:false};
  save();
  go('quiz');
}
function grade(id,good){
  data.grades[id]=good?1:-1;
}
function finish(){
  const r=data.run;
  if(!Object.keys(r.answers).length)return;
  if(r.mode==='exam')for(const [id,a] of Object.entries(r.answers))grade(id,a.good);
  r.finished=true;
  save();
  go('result');
}
function advance(){
  const r=data.run;
  if(r.index+1<r.ids.length)r.index++;
  else {
    const gap=r.ids.findIndex(id=>!r.answers[id]);
    if(gap<0)return finish();
    r.index=gap;
  }
  r.open=false;
  save();
  render('quiz',true);
}
function preserveSnippet(){
  const open=app.querySelector('.snippet')?.open;
  render('quiz');
  if(open!==undefined)app.querySelector('.snippet').open=open;
}
function reveal(){
  preserveSnippet();
  requestAnimationFrame(()=>{
    const target=app.querySelector('.feedback');
    if(target&&target.getBoundingClientRect().top>window.innerHeight-195){
      const offset=target.getBoundingClientRect().top-Math.max(88,window.innerHeight*.28);
      window.scrollBy({top:offset,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    }
  });
}
function answer(pick,good){
  const r=data.run,id=r.ids[r.index];
  if(r.finished||(r.mode!=='exam'&&r.answers[id]))return;
  r.answers[id]={pick,good};
  if(r.mode!=='exam')grade(id,good);
  save();
  if(r.mode==='cards')return advance();
  if(r.mode==='exam')preserveSnippet();
  else reveal();
}
document.addEventListener('click',e=>{
  if(e.target===sheet) {
    const b=sheet.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)sheet.close();
    return;
  }
  const el=e.target.closest('button[data-do]');
  if(!el || el.disabled)return;
  const {do:act,id}=el.dataset,r=data.run;
  if(['cards','ticket','exam','review','retry'].includes(act))return start(act);
  switch(act){
    case 'confirm':start(id,true);break;
    case 'dismiss':sheet.close();break;
    case 'home':go('home',true);break;
    case 'help':help();break;
    case 'browse':go('browse');break;
    case 'topics':topicsMenu();break;
    case 'jump':numbers();break;
    case 'number':sheet.close();r.index=Number(id);r.open=false;save();render('quiz',true);break;
    case 'section':
    case 'scope':{
      const search=document.getElementById('query')?.value;
      data.scope=act==='section'&&data.scope!=='0'&&pool()[0].part===+id?'0':id;
      save();sheet.close();render();
      if(search){document.getElementById('query').value=search;document.getElementById('matches').innerHTML=matches(search);}
      break;
    }
    case 'resume':go('quiz');break;
    case 'result':go('result');break;
    case 'pick':answer(+id,+id===0);break;
    case 'show':r.open=true;save();reveal();break;
    case 'known':case 'again':answer(null,act==='known');break;
    case 'next':advance();break;
    case 'end':{
      const left=r.ids.length-Object.keys(r.answers).length;
      if(!left)return finish();
      modal('Завершить досрочно?',`<p>Осталось без ответа — ${left}. В результат войдут только отмеченные вопросы.</p><button class="primary" data-do="finish">Завершить</button><button class="secondary" data-do="dismiss">Продолжить</button>`);
      break;
    }
    case 'finish':finish();break;
    case 'reset':modal('Сбросить прогресс?',`<p>Все оценки и текущий подход исчезнут из этого браузера.</p><button class="primary" data-do="dismiss">Оставить</button><button class="secondary" data-do="clear">Удалить прогресс</button>`);break;
    case 'clear':data=init();save();sheet.close();go('home',true);break;
  }
});
app.addEventListener('input',e=>{if(e.target.id==='query')document.getElementById('matches').innerHTML=matches(e.target.value);});
function route(){
  sheet.close();
  const next=location.hash.slice(1);
  const canShow=next==='browse'||(data.run && (data.run.finished?next==='result':next==='quiz'));
  go(canShow?next:'home',true);
}
window.addEventListener('popstate',route);
route();
})();
