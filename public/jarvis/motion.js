/* Progressive enhancement for the Jarvis homepage. Defer after afterglow.js. */
(() => {
  'use strict';
  const find = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const demo = find('#example');
  if (!demo || demo.classList.contains('jm-ready') || !window.matchMedia) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ease = 'cubic-bezier(.2,.77,.2,1)';
  const running = new Set();

  function animate(el, frames, duration, delay = 0, easing = ease) {
    if (!el?.animate || reduced.matches || document.hidden) return;
    const animation = el.animate(frames, {duration, delay, easing, fill: 'backwards'});
    running.add(animation);
    const release = () => running.delete(animation);
    animation.onfinish = animation.oncancel = release;
    return animation;
  }
  reduced.addEventListener('change', () => {
    if (reduced.matches) for (const animation of running) animation.cancel();
  });
  function rise(el, delay = 0, y = 18, duration = 580) {
    return animate(el, [{opacity:0,translate:'0 '+y+'px'},{opacity:1,translate:'0 0'}],duration,delay);
  }
  function onceVisible(el, run, threshold = .24) {
    if (!el || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= threshold)) return;
      observer.disconnect();
      if (!reduced.matches) run();
    }, {threshold});
    observer.observe(el);
  }
  const tick = '<svg aria-hidden="true" class="jm-tick" viewBox="0 0 24 24"><path pathLength="1" d="M4 12l5 5L20 6"/></svg>';
  const clock = '<svg aria-hidden="true" class="icon"><use href="#clock"/></svg>';

  // Direct link to the demo when the extra scroll scene is disabled.
  const hero = find('#afterglow'), glass = find('.glass');
  if (hero && glass) {
    const jump = document.createElement('a');
    jump.className = 'jm-scroll';
    jump.href = '#jobs';
    jump.innerHTML = '<svg class="icon" viewBox="0 0 20 24" aria-hidden="true"><path d="M10 2v19m-6-6 6 6 6-6"/></svg>See Jarvis in action';
    hero.append(jump);
    jump.addEventListener('click', e => {
      if (!matchMedia('(max-width:820px)').matches || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      find('.jm-action')?.focus({preventScroll:true});
      demo.scrollIntoView({block:'end',behavior:reduced.matches?'instant':'smooth'});
    });

  }

  // Keep each transition local to the example. No calendar, form or network access.
  const pages = all('.example-page',demo);
  const calendar = pages[0];
  if (pages.length !== 3 || !find('.entry',calendar)) return;
  demo.classList.add('jm-ready');
  const times = ['7:30','8:00','8:30','9:00','9:30','10:00'];
  calendar.innerHTML = `
    <div class="jm-slot-heading"><h3>Thursday morning</h3><span>Sample<span class="jm-extra"> calendar</span></span></div>
    <div class="jm-plan">
      ${times.map((time,i)=>'<div aria-hidden="true" class="jm-rule" style="--n:'+i+'"><span>'+time+'</span></div>').join('')}
      <div class="jm-slot" aria-hidden="true">${clock}Free at 9:00</div>
      <div class="jm-event jm-school">School drop-off<time>7:30 – 8:30</time></div>
      <div class="jm-event jm-visit" id="jm-visit">Mia’s site visit<time>7:45 – 8:45</time></div>
    </div>
    <div class="jm-decision">
      <span class="jm-confirm">${clock}45 min overlap</span>
      <button type="button" class="jm-action" aria-controls="jm-visit">Move to 9:00</button>
    </div>`;
  const visit = find('.jm-visit',calendar), school = find('.jm-school',calendar);
  const change = find('.jm-action',calendar), status = find('.jm-confirm',calendar);
  const free = find('.jm-slot',calendar);
  const scheduled = () => calendar.classList.contains('jm-approved');
  change.onclick = () => {
    const moved = calendar.classList.toggle('jm-approved');
    find('time',visit).textContent = moved ? '9:00 – 10:00' : '7:45 – 8:45';
    status.innerHTML = moved ? tick+'Moved to 9:00' : clock+'45 min overlap';
    change.textContent = moved ? 'Undo' : 'Move to 9:00';
    // Move the event down in its lane, then expand the two unopposed events.
    const half = 'calc(50% - var(--gap) / 2)';
    const path = [
      {top:'calc(10% + 2px)', width:half, backgroundColor:'#583746'},
      {top:'calc(60% + 2px)', width:half, backgroundColor:'#233f45', offset:.58},
      {top:'calc(60% + 2px)', width:'100%', backgroundColor:'#233f45'}
    ];
    if (!moved) { path.reverse(); path[1].offset=.42; }
    animate(visit, path, 670,0,'cubic-bezier(.55,0,.25,1)');
    animate(school, moved ? {width:[half,'100%']} : {width:['100%',half]},330,moved?325:0);
    animate(free,{opacity:moved?[1,0]:[0,1]},180,moved?0:360);
    rise(status,0,5,280);
  };
  function showRole() {
    const index = pages.findIndex(el => !el.hidden);
    const page = pages[index];
    if (!page || reduced.matches) return;
    rise(find('h3',page),0,8,360);
    if (index === 0) {
      rise(school,35,10,410);
      rise(visit,120,12,460);
      if (!scheduled()) rise(free,330,8,380);
      rise(find('.jm-decision',page),250,6,370);
    } else if (index === 1) {
      const entries = all('.entry',page);
      const h = entries[0].offsetHeight;
      // The crew decision moves up as the other two items make room.
      entries.forEach((item,i) => {
        animate(item,[
          {opacity:0,translate:'0 '+(i ? -h : 2*h)+'px'},
          {opacity:i ? .24 : 1,backgroundColor:i?'transparent':'#222541',offset:.33,translate:'0 '+(i ? -h : 2*h)+'px'},
          {opacity:1,translate:'0 0'}
        ],740,0,'cubic-bezier(.28,.05,.18,1)');
      });
    } else {
      all('.jobtabs button',page).forEach((el,i)=>rise(el,i*32,6,325));
      rise(find('.jobpanel:not([hidden])',page),110,10,380);
    }
  }
  // Site code owns the selected role, including deep links and keyboard actions.
  let lastPage = pages.find(p=>!p.hidden);
  const switched = new MutationObserver(() => {
    const next = pages.find(p=>!p.hidden);
    if (next && next !== lastPage) {
      lastPage = next;
      rise(find('.roles [aria-pressed=true] small'),0,6,300);
      showRole();
    }
  });
  pages.forEach(page => switched.observe(page,{attributes:true, attributeFilter:['hidden']}));
  find('.jobtabs',demo)?.addEventListener('click', e => {
    if (e.target.closest('button')) rise(find('.jobpanel:not([hidden])',demo),0,9,340);
  });
  onceVisible(demo, showRole,.35);

  // Move the selection highlight from the old item without moving any hit targets.
  function selectionEffect(group) {
    const root = find(group);
    if (!root) return;
    let selected = find('[aria-pressed=true]',root);
    const observer = new MutationObserver(() => {
      const next = find('[aria-pressed=true]',root);
      if (!next || next === selected) return;
      const from = selected;
      selected = next;
      if (!from || reduced.matches || !next.offsetWidth || !from.offsetWidth) return;
      if (group !== '#queue') {
        animate(next,{scale:[.95,1.03,1]},320);
        return;
      }
      const a = from.getBoundingClientRect(), b = next.getBoundingClientRect();
      if (b.top > innerHeight || b.bottom < 0) return;
      const marker = document.createElement('i');
      marker.setAttribute('aria-hidden','true');
      const bg = getComputedStyle(next).backgroundColor;
      Object.assign(marker.style,{position:'absolute',pointerEvents:'none',inset:'0',
        background:bg,borderRadius:"inherit",zIndex:'-1'});
      next.append(marker);
      const transition = animate(marker, [
        {transform:'translate('+(a.left-b.left)+'px,'+(a.top-b.top)+'px) scale('+(a.width/b.width)+','+(a.height/b.height)+')',opacity:.48},
        {transform:'none',opacity:1}
      ],320);
      if (!transition) return marker.remove();
      const clean = () => marker.remove();
      transition.finished.then(clean,clean);
      animate(next,{backgroundColor:['transparent', 'transparent']},320);
    });
    observer.observe(root,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
  }
  selectionEffect('#queue');
  selectionEffect('#industries');
  selectionEffect('.jobtabs');

  const desk = find('.desk'), pending = find('#pending'), state = find('#status');
  const drawCheck = () => {
    if (state?.textContent.includes('Approved') && !find('svg',state)) state.insertAdjacentHTML('afterbegin',tick);
  };
  if (desk && pending && state) {
    let count = pending.textContent;
    const effects = new MutationObserver(() => {
      drawCheck();
      if (count !== pending.textContent) {
        count = pending.textContent;
        rise(pending,0,6,320);
      }
    });
    effects.observe(pending,{childList:true});
    desk.addEventListener('click',e=>{
      const button=e.target.closest('button');
      if (!button || reduced.matches) return;
      if (['approve','save','reopen'].includes(button.id)) {
        rise(state,0,6,330);
        const icon=find('#queue [aria-pressed="true"] .icon');
        animate(icon,{scale:[.48,1.14,1],opacity:[0,1,1]},460);
        animate(find('#message'),{boxShadow:[
          button.id==='approve'?'0 0 0 2px #a5eaca85':'0 0 0 2px #ffc1a480',
          '0 0 0 6px #ffffff00'
        ]},560);
      } else {
        if (button.id==='reset') animate(find('svg',button),{rotate:['-245deg','0deg']},560);
        rise(find('#draft'),0,8,320);
      }
    });
    find('#industries')?.addEventListener('click', e => {
      if (!e.target.closest('button')) return;
      rise(find('#draft'),70,8,320);
      all('#queue button').forEach((el,i)=>rise(el,40*i,8,340));
    });
  }
  // Scroll cues run once. Content remains present if the observer is unavailable.
  onceVisible(find('.logos'),()=>all('.logos button').forEach((el,i)=>rise(el,i*52,13,490)));
  onceVisible(desk,()=>{
    all('#queue button').forEach((el,i)=>rise(el,i*70,12,440));
    rise(find('#draft'),150,14,510);
  },.22);
  onceVisible(find('.audio-samples'),()=>{
    all('.player').forEach((el,i)=>rise(el,i*100,12,500));
  });
  all('.steps li').forEach((el,i) => onceVisible(el,()=>{
    const delay=matchMedia('(min-width:1081px)').matches ? 110*i : 0;
    rise(el,delay,12,440);
    el.style.setProperty('--jm-delay',delay+'ms');
    el.classList.add('jm-lit');
  },.33));
  onceVisible(find('.closing'),()=> {
    rise(find('.closing h2'),0,22,650);
    rise(find('.closing .btn'),160,10,500);
  });
})();

// Optional enhancement for the two original voice samples in afterglow.js.
(() => {
  const glass = document.querySelector('.glass');
  if (!glass || !window.IntersectionObserver || !window.matchMedia) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // 25 precomputed RMS samples per second. No audio routing or extra downloads.
  const tracks = {
    jarvis: '6nutrtsuuutrplf955eqtrmgnrqqoljrtsompnkklnnjd853211000009sxvrldbieaetuttutspkltsrrlfgid8brutropppqrtrolhiorpmhaapsqolfcgdcnomjc7brrld88knlmsqkd8532110000018irsmhnlhhgirtrnkptsojdjsuvtolkfdlifpmdachppponlhipsrrnf99jrsrplinmijttqqleclpsrljjomfa6aqsohb74321100003guxxuqonnrrqqqommrrqnjkmmrvusqppomlqrqolgilkid9enrqqtttssrrpnqppnkdagqspib89964218qrnntojpppqqnkhklhemrrokfb74321100007orqttutrrsogdhiecmlhc743211',
    ava: '9qsptxzyxxuplihd85321100029jsuskfnuwyxspuwwwslkmjfihfigda87422110000000009swvsnmica68ea9dqvvtvwxxuqttrsnfchfa69oqrqnqqppqqqrqljgfjruvtnebkrrokhhfacc88lkhga79pspjb77chgehhfb975321100000000004enuqgemmlje95324elqwxxxwtruusomjirwyywofde98cc9hib889fhgggimnjb74329qxvstpf968lsuwwvsponlgfpsrpokf98fgilkhgikha66ckmiea7422110000000000008qxyywupid8533bksxyxurxyxttxxvromkjlrrqpquxxvsqomkmkhhgec87425gprqnqrttsruxwtrpliihfbbjoolf96676532110000007puqmqogequvvvsomkiihcdgfecba764321100000003eoomorvtpqplihkkjkjfc8544321'
  };
  const audio = Object.keys(tracks).map(id => document.getElementById(id));
  const levels = Object.values(tracks).map(s => Array.from(s, c => parseInt(c, 36) / 35));
  const targets = new Map();
  let frame = 0;

  function sync() {
    cancelAnimationFrame(frame);
    const index = audio.findIndex(a => a && !a.paused && !a.ended && !a.seeking &&
      a.readyState >= 3 && !a.muted && a.volume > 0);
    const enabled = index >= 0 && !document.hidden && !reduced.matches && !glass.classList.contains('still');
    const active = [];
    for (const {visible, track, light} of targets.values()) {
      if (enabled && visible && (track === index || track === -1)) active.push(light);
      else light.style.opacity = '0';
    }
    if (!active.length) return;

    const sample = levels[index];
    function paint() {
      const pos = audio[index].currentTime * 25;
      const i = Math.floor(pos), fraction = pos - i;
      const intensity = (sample[i] || 0) * (1 - fraction) + (sample[i + 1] || 0) * fraction;
      for (const light of active) light.style.opacity = intensity.toFixed(3);
      frame = requestAnimationFrame(paint);
    }
    paint();
  }

  const observer = new IntersectionObserver(entries => {
    for (const item of entries) targets.get(item.target).visible = item.isIntersecting;
    sync();
  });
  for (const node of [glass, ...document.querySelectorAll('.listen[data-track] .play')]) {
    const light = document.createElement('i');
    light.className = 'voice-light';
    light.setAttribute('aria-hidden', 'true');
    if (node === glass) glass.insertBefore(light, glass.querySelector('span'));
    else node.append(light);
    const track = node === glass ? -1 : Number(node.closest('[data-track]').dataset.track);
    targets.set(node, {light, track, visible: false});
    observer.observe(node);
  }
  for (const a of audio) {
    if (!a) continue;
    for (const type of ['playing', 'pause', 'ended', 'waiting', 'seeking', 'seeked', 'volumechange', 'error']) {
      a.addEventListener(type, sync);
    }
  }
  new MutationObserver(sync).observe(glass, {attributes: true, attributeFilter: ['class']});
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
})();

/* The native scroll position drives the whole transition in either direction. */
(() => {
  const hero = document.querySelector('#afterglow'), glass=hero?.querySelector('.glass');
  const landscape = hero?.querySelector('#landscape'), copy=hero?.querySelector('.night-copy');
  const jump=hero?.querySelector('.jm-scroll'), title=hero?.querySelector('h1');
  if (!glass || !landscape || !copy || !jump || !title || !window.ResizeObserver || hero.closest('.jb-shell')) return;
  const shell = document.createElement('div');
  shell.className='jb-shell';
  hero.before(shell);
  shell.append(hero);
  const sky=document.createElement('div');
  sky.className='jb-sky';
  const scenery=landscape.parentElement, basin=document.createElement('div');
  basin.className='jb-basin';
  landscape.before(basin);
  basin.append(landscape);
  const surface=document.createElement('i');
  surface.className='jb-surface';
  surface.setAttribute('aria-hidden','true');
  surface.style.backgroundImage='url("'+landscape.src+'")';
  scenery.style.setProperty('--jb-landscape',surface.style.backgroundImage);
  glass.prepend(surface);
  const story=document.createElement('div');
  story.className='jb-story';
  story.inert=true;
  const stories=[
    ['assistant','date','Personal assistant','Your 7:45 visit overlaps school drop-off. Move it to 9:00?'],
    ['chief','target','Chief of staff','Rain starts at noon. Confirm an 8:00 start for the crew?'],
    ['team','layers','Management team','The patio estimate is ready. Review the $2,480 quote?']
  ];
  const icon = name=>'<svg aria-hidden="true" class="icon"><use href="#'+name+'"/></svg>';
  story.innerHTML='<h2 class="jb-phrase"><span>Jarvis plans.</span><span>You decide.</span></h2>'+
    '<svg class="jb-filaments" aria-hidden="true"></svg><div class="jb-deck">'+ stories.map(([id,symbol,role,example])=>
      '<div class="jb-role"><a href="#'+id+'">'+icon(symbol)+'<strong>'+role+'</strong><small>'+example+'</small>'+icon('up')+'</a></div>'
    ).join('')+'</div>';
  hero.prepend(sky);
  hero.append(story);
  const [first,second]=story.querySelectorAll('h2 span'),deck=story.querySelector('.jb-deck');
  const cards=Array.from(deck.children), wires=story.querySelector('.jb-filaments');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'), compact=matchMedia('(max-width:820px), (max-aspect-ratio:1/1)');
  const stackedJobs=matchMedia('(max-width:820px)');
  const lit=['#ffc48d','#ffa9d6','#c0acff'];
  const clamp=n=>Math.min(1,Math.max(0,n));
  function fraction(p,a,b) { const t=clamp((p-a)/(b-a)); return t*t*(3-2*t); }
  let metrics, active=false, prev=-1, raf=0, measuring=false;
  const introEffects=[];
  const snap=(k)=>k.toFixed(3);
  function geometry() {
    const centered=getComputedStyle(hero).getPropertyValue('--jb-centered').trim()==='1';
    // Use untransformed copy height so scroll and the entrance never change layout.
    if(centered) hero.style.setProperty('--jb-copy',Math.ceil(copy.offsetHeight)+'px');
    const width=hero.clientWidth,height=hero.clientHeight,narrow=compact.matches;
    const view=Math.min(height,Math.max(300,window.innerHeight));
    const top=view-height, run=reduced.matches?0:Math.round(view*1.04);
    shell.style.setProperty('--jb-frame',view+'px');
    shell.style.setProperty('--jb-top',top+'px');
    shell.style.setProperty('--jb-run',run+'px');
    glass.style.transform='';
    const base=glass.parentElement;
    base.style.setProperty('scale','1','important');
    const outer=hero.getBoundingClientRect(),box=glass.getBoundingClientRect();
    base.style.removeProperty('scale');
    const x0=box.left+box.width/2-outer.left,y0=box.top+box.height/2-outer.top;
    const widePhone=view<=515 && width>view;
    const x=width*.5, y=view*(widePhone ? .44 : narrow ? .245 : .34);
    const size=widePhone ? view*.308 : narrow?Math.min(width*.50,view*.258):Math.min(width*.222,view*.387);
    const start=scrollY+shell.getBoundingClientRect().top-top;
    metrics={width,height,narrow,centered,view,run,start,x,y,dx:x-x0,dy:y-top-y0,scale:size/box.width,size};
    if (!narrow && run) {
      const cy=deck.offsetTop, sy=y+size*.36;
      const targets=cards.map(el=>width/2-deck.offsetWidth/2+el.offsetLeft+el.offsetWidth/2);
      wires.setAttribute('viewBox','0 0 '+width+' '+view);
      wires.innerHTML=targets.map((tx,i)=>{
        const d='M'+(x+(i-1)*size*.32)+' '+(i===1?y+size*.49:sy)+' C'+(x+(i-1)*size*.68)+' '+(cy-17)+' '+tx+' '+(sy+8)+' '+tx+' '+cy;
        return '<g fill="none" stroke="'+lit[i]+'"><path pathLength="1" d="'+d+'" stroke-width="6" opacity=".21" style="filter:blur(4px)"/><path pathLength="1" d="'+d+'" stroke-width="1.25" opacity=".9"/><circle fill="'+lit[i]+'" stroke="#fff7" r="3.5" cx="'+tx+'" cy="'+(cy-1)+'"/></g>';
      }).join('');
    }
    prev=-1;
  }
  function render(){
    raf=0;
    if(measuring || !metrics) {measuring=false; geometry();}
    const {width,view,run,start,dx,dy,scale,narrow,centered}=metrics;
    const p=run?clamp((scrollY-start)/run):0;
    if(p===prev) return;
    prev=p;
    if(p>.055) introEffects.forEach(item=>item.cancel());
    const leave=fraction(p,.015,.252), glide=fraction(p,.035,.525);
    const surge=Math.sin(glide*Math.PI);
    const ready=fraction(p,.36,.599);
    const spin=glide*43+surge*15;
    const amplitude=1+(scale-1)*glide+surge*(centered ? .42 : .58);
    const x=dx*glide, y=dy*glide+surge*view*(centered?-.052:.068);
    glass.style.transform=p?'translate(-50%,-50%) translate3d('+snap(x)+'px,'+snap(y)+'px,0) scale('+snap(amplitude)+') rotate('+snap(spin)+'deg)':'';
    // Keep the original control upright and large enough to tap as the sphere recedes.
    const control=glass.querySelector('span');
    if(control)control.style.transform=p?'rotate('+(-spin)+'deg) scale('+snap(Math.min(2.8,1/amplitude))+')':'';
    glass.dataset.travel=snap(glide);
    const dissolve=fraction(p,0,.169);
    scenery.style.setProperty('--jb-light',snap(1-dissolve));
    sky.style.opacity=snap(fraction(p,.018,.45));
    sky.style.transform='scale('+snap(1+.25*(1-glide))+')';
    copy.style.opacity=snap(1-leave);
    copy.style.translate=p?(centered?'0 '+(-100*leave)+'px':(18*leave)+'vw '+(-5*leave)+'vh'):'';
    copy.style.scale=snap(1+leave*.13);
    jump.style.opacity=snap(1-fraction(p,.01,.19));
    const hidden=p>.32;
    if(copy.inert!==hidden){copy.inert=hidden;copy.classList.toggle('jb-still',hidden);}
    jump.inert=p>.18; jump.style.pointerEvents=jump.inert?'none':'';
    story.style.opacity=p>.31?'1':'0';
    const show=p>.64;
    if(show!==active){active=show;story.inert=!show;story.style.pointerEvents='none';}
    first.style.opacity=second.style.opacity=snap(ready);
    first.style.translate=snap((1-ready)*(narrow?-26:-130))+'px 0';
    second.style.translate=snap((1-ready)*(narrow?26:130))+'px 0';
    cards.forEach((card,i)=>{
      const enter=fraction(p,.397+i*.042,.765+i*.055);
      const v=1-enter, offset=narrow?0:(1-i)*width*.271;
      const ty=narrow?(-.22*view-i*card.offsetHeight):-.215*view;
      card.style.opacity=snap(fraction(enter,.16,.71));
      card.style.transform=enter===1?'none':'translate3d('+snap(offset*v*v)+'px,'+snap(ty*v)+'px,'+snap(-145*v)+'px) rotateX('+snap(46*v)+'deg) rotateZ('+snap((i-1)*27*v)+'deg) scale('+snap(.42+.58*enter)+')';
      const wire=wires.children[i];
      if(wire && !narrow) {
        const length=fraction(enter,.64,1);
        wire.style.strokeDasharray='1';wire.style.strokeDashoffset=snap(1-length);
        wire.style.opacity=snap(length);
        wire.lastElementChild.style.strokeDasharray='none';
      }
    });
  }
  function tick() { if(!raf) raf=requestAnimationFrame(render); }
  function measure(){measuring=true;tick();}
  const observer=new ResizeObserver(measure);
  observer.observe(hero);observer.observe(copy);observer.observe(glass);observer.observe(deck);
  window.addEventListener('scroll',tick,{passive:true});
  window.addEventListener('resize',measure);
  window.addEventListener('pageshow',measure);
  reduced.addEventListener('change',()=>{introEffects.forEach(e=>e.cancel());measure();});
  if (document.fonts) document.fonts.ready.then(measure);
  jump.addEventListener('click', e=>{
    if (reduced.matches||e.metaKey||e.ctrlKey||e.shiftKey) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    window.scrollTo({top:metrics.start+metrics.run*.98,behavior:'smooth'});
  },{capture:true});
  cards.forEach((card,i)=>{
    const link=card.querySelector('a');
    link.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      const role=document.getElementById(stories[i][0]);
      if (!role) return;
      e.preventDefault();
      role.click();role.focus({preventScroll:true});
      const target=document.getElementById(stackedJobs.matches?'example':'jobs');
      target.scrollIntoView({block:stackedJobs.matches?'end':'center',behavior:reduced.matches?'instant':'smooth'});
    });
  });
  if(title.firstChild.nodeType===3 && title.querySelector('span')){
    const headline=document.createElement('b');
    headline.textContent=title.firstChild.textContent;
    title.firstChild.replaceWith(headline);
  }
  render();
  if(!location.hash && scrollY<10 && !reduced.matches && title.animate){
    function cue(node,frames,duration,delay=0){
      if (node) introEffects.push(node.animate(frames,{duration,delay,easing:'cubic-bezier(.18,.77,.14,1)',fill:'backwards'}));
    }
    cue(copy.querySelector('.overline'),[{opacity:0,translate:'0 26px'},{opacity:1,translate:'0 0'}],630);
    [title.querySelector('b'),title.querySelector('span')].forEach((el,i)=>{
      cue(el,[{opacity:0,transform:'perspective(610px) translateY(75%) rotateX(-57deg) scale(.89)',clipPath:'inset(0 0 99% 0)'},
              {opacity:1,offset:.55},{opacity:1,transform:'perspective(610px) translateY(0) rotateX(0) scale(1)',clipPath:'inset(-15% -3%)'}],980,40+160*i);
    });
    [copy.querySelector('p'),copy.querySelector('.actions'),jump].forEach((el,i)=>{
      cue(el,[{opacity:0,translate:i===0?'0 32px':'0 0'},{opacity:1,translate:'0 0'}],700,320+i*108);
    });
    scenery.style.transformOrigin=metrics.centered?'0% 45.64%':'0% 0%';
    cue(scenery,[{scale:metrics.centered ? 1.21 : 1.48,filter:'brightness(1.5) saturate(1.32)'},{scale:1,filter:'brightness(1) saturate(1)'}],1540);
  }
})();

/* Three illuminated orbits. Project foreground and background points separately
   so the back of the ring disappears behind the glass. */
(() => {
  const hero=document.querySelector('#afterglow'),glass=hero?.querySelector('.glass');
  if(!glass || !window.ResizeObserver || !window.IntersectionObserver || !glass.animate) return;
  const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d');
  if (!ctx) return;
  canvas.className='jb-orbits';canvas.setAttribute('aria-hidden','true');
  glass.appendChild(canvas);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const light=glass.querySelector('.voice-light');
  const pi=Math.PI,tau=pi*2;
  const {sin,cos,min,max}=Math;
  let seed=12418;
  function random(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296; }
  const dust=Array.from({length:550},(_,k)=>({
    angle:random()*tau,r:1.08+random()*.47,z:(random()-.5)*(k%4?.07:.26),
    bright:random(),speed:.19+random()*.22,size:.001+random()**3*.004,
    color:['#ffe1b4','#ffbccc','#ceb1ff','#d0c7ff'][k%4]
  }));
  const field=Array.from({length:180},()=>({x:random()*3.2-1.6,y:random()*2.65-1.325,size:.001+random()**5*.006}));
  const tracks=[
    {r:1.48,angle:-.075,tilt:.01,phase:2.54,speed:.68,color:'#ff9160'},
    {r:1.345,angle:.028,tilt:.03,phase:4.74,speed:.65,color:'#ff75b4'},
    {r:1.25,angle:.09,tilt:-.06,phase:.45,speed:.77,color:'#9c85ff'}
  ];
  // Small light sprites with a soft falloff are cached once.
  for (const ring of tracks) {
    const star=document.createElement('canvas');
    star.width=star.height=128;
    const c=star.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'white');g.addColorStop(.065,'#fff5eb');
    g.addColorStop(.12,ring.color);g.addColorStop(.32,ring.color+'66');
    g.addColorStop(1,ring.color+'00');
    c.fillStyle=g;c.fillRect(0,0,128,128);ring.star=star;
  }
  let visible=false,frame=0,time=0,last=0,px=0,py=0,tx=0,ty=0;
  function aim(e) {
    if(e.pointerType!=='mouse' || !frame)return;
    tx=(e.clientX/innerWidth-.5)*2; ty=(e.clientY/innerHeight-.5)*2;
  }
  hero.addEventListener('pointermove',aim,{passive:true});
  hero.addEventListener('pointerleave',()=>{tx=ty=0;});
  const on=()=>visible && !document.hidden && !reduced.matches && !glass.classList.contains('still');
  function refresh(){
    if(!on()) {cancelAnimationFrame(frame);frame=last=0;canvas.hidden=true;return;}
    canvas.hidden=false;
    if(!frame)frame=requestAnimationFrame(paint);
  }
  function paint(now) {
    frame=requestAnimationFrame(paint);
    if(last && now-last<24)return;
    const dt=last?min((now-last)*.001,.06):0; last=now;
    const voice=Number(light?.style.opacity)||0;
    time+=dt*(1+voice*.85);
    const progress=Number(glass.dataset.travel)||0;
    px+=(tx-px)*min(1,dt*5);py+=(ty-py)*min(1,dt*5);
    const enter=Math.exp(-time*1.7);
    const surge=sin(progress*pi);
    const slope=-.42+px*.10+.052*sin(time*.31)-progress*.64+surge*.245-enter*.51;
    const pitch=.355+py*.12+.053*sin(time*.43)+surge*.21+enter*.14;
    const rotation=progress*3.8-enter*1.85;
    const width=canvas.width, unit=width/3.48;
    ctx.setTransform(unit,0,0,unit,width/2,width/2);
    ctx.clearRect(-1.76,-1.76,3.52,3.52);
    ctx.globalCompositeOperation='lighter';
    ctx.fillStyle='#ffe4fd';
    for(const item of field) {
      const x=item.x+.025*px,y=item.y+.018*py,d=x*x+y*y;
      if(d<1.01)continue;
      ctx.globalAlpha=(.35+.19*sin(item.x*95+time*1.5))*max(0,min(1,(2.42-d)*1.25));
      ctx.fillRect(x,y,item.size,item.size);
    }
    ctx.rotate(slope);
    const gradient=ctx.createLinearGradient(-1.5,0,1.5,0);
    gradient.addColorStop(0,'#ff9364');gradient.addColorStop(.32,'#ffbb96');
    gradient.addColorStop(.55,'#ff85bd');gradient.addColorStop(1,'#927cff');
    ctx.lineCap='round';
    // Perspective projection, in units of sphere radii.
    let x=0,y=0,z=0;
    function project(angle,r,tilt,offset=0) {
      const s=sin(angle),lens=1/(1-s*r*.097);
      z=r*s;
      x=r*cos(angle)*lens;
      y=(z*tilt+offset)*lens;
      return z>0 || x*x+y*y>1.004;
    }
    function arc(radius,tilt,start,end,steps) {
      let breakLine=true;
      ctx.beginPath();
      for(let i=0;i<=steps;i++){
        if (!project(start+i*(end-start)/steps,radius,tilt)){breakLine=true; continue;}
        if(breakLine) ctx.moveTo(x,y);else ctx.lineTo(x,y);
        breakLine=false;
      }
    }
    function stroke(color,alpha,size) {
      ctx.strokeStyle=color;ctx.globalAlpha=min(1,alpha);ctx.lineWidth=size;ctx.stroke();
    }
    for (const item of dust) {
      const a=item.angle+item.speed*time+rotation;
      if(!project(a,item.r,pitch,item.z))continue;
      const strength=item.bright*(.54+.3*sin(a*31+time*.7)+voice*.28);
      ctx.globalAlpha=min(1,strength);
      ctx.fillStyle=item.color;
      const r=item.size*(1+voice*.3);
      ctx.fillRect(x-r,y-r,r*2,r*2);
    }
    tracks.forEach(({angle,tilt,r,phase,speed,color,star},i)=>{
      ctx.save();ctx.rotate(angle+.046*cos(time*.34+i*2));
      const a=time*speed+rotation+phase,b=pitch+tilt;
      arc(r,b,0,tau,156);
      stroke(gradient,.065+.055*voice,.045);
      stroke(gradient,.18+.13*voice,.012);
      stroke(gradient,.65,.0036);
      arc(r-.032,b,-.15,tau,140);
      stroke(gradient,.27,.002);
      for(let j=0;j<8;j++) {
        const weight=(j+1)/8;
        arc(r,b,a-(1-weight)*1.26-.17,a-(1-weight)*1.26,12);
        stroke(color,weight*.21,.036);
        stroke(color,weight*.44,.014);
        stroke('#fff9ea',weight*.92,.004);
      }
      if(project(a,r,b)) {
        const size=.26+.081*sin(2*a+1)+.19*voice+.15*surge;
        ctx.globalAlpha=1;
        ctx.translate(x,y);
        ctx.drawImage(star,-size/2,-size/2,size,size);
        ctx.rotate(-slope-angle);
        ctx.drawImage(star,-size*.78,-size*.04,size*1.56,size*.08);
        ctx.fillStyle='white';ctx.beginPath();ctx.arc(0,0,.012,0,tau);ctx.fill();
      }
      ctx.restore();
    });
    ctx.globalAlpha=1;
  }
  new ResizeObserver(()=>{
    canvas.width=canvas.height=Math.round(min(1490,canvas.clientWidth*min(devicePixelRatio,2)));
    refresh();
  }).observe(glass);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh();}).observe(glass);
  new MutationObserver(refresh).observe(glass,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',refresh);
  reduced.addEventListener('change',refresh);
})();

/* Reflected light on the two lakes in the scroll scene. Only shade the water. */
(() => {
  const photo=document.getElementById('landscape'), basin=photo?.closest('.jb-basin');
  const sky=document.querySelector('.jb-sky'), orb=document.querySelector('#afterglow .glass');
  if (!basin || !sky || !orb || basin.querySelector('.jb-water') || !window.IntersectionObserver) return;
  const voice=orb.querySelector('.voice-light');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const vertex=`
    attribute vec2 point;
    varying vec2 uv;
    void main(){
      uv=vec2(.5+.5*point.x,.5-.5*point.y);
      gl_Position=vec4(point,0.,1.);
    }`;
  const fragment=`
    precision highp float;
    varying vec2 uv;
    uniform sampler2D lake;
    uniform float t, sound, span, dusk;
    float bell(float v) { return exp(-v*v); }
    void main(){
      float y=uv.y;
      float u=mix(uv.x*span, .5+(uv.x-.5)*span, dusk);
      // Trace the rock shelf on the left. Leave the skyline and banks untouched.
      float coast=.044+.18*min(.56,y)-.10*smoothstep(.60,1.,y);
      float mask=smoothstep(coast,coast+.03,u)*(1.-smoothstep(.445,.56,u));
      if(dusk>.5) mask=1.-smoothstep(.33-.17*y,.38-.15*y,abs(u-.5));
      mask*=smoothstep(.018,.083,y);
      if(mask<.001) discard;
      float center=mix(.2477,.5,dusk), band=mix(.125,.164,dusk);
      // Project short cross-waves and a longer swell. Spacing grows toward the viewer.
      float depth=log(1.+4.*y)*.621335;
      float x=(u-center)/(band*(.62+.65*y));
      float swell=sin(3.3*x+depth*13.-1.72*t)+.5*sin(6.3*x-depth*17.+1.91*t);
      vec4 phase=depth*vec4(41.2,79.5,126.6,215.)
                +x*vec4(4.1,-7.3,11.7,-14.1)
                -t*vec4(2.82,3.93,4.99,6.45)+swell*vec4(.77,1.23,.81,1.6);
      vec4 waves=sin(phase);
      float crest=dot(waves,vec4(.49,.33,.23,.14));
      float slope=dot(cos(phase),vec4(.46,.38,.30,.20));
      float side=dot(waves,vec4(.67,-.49,.32,-.19));
      float envelope=smoothstep(.01,.24,y)*(.5+.5*y);
      vec2 bend=vec2(.011*side+.006*swell,.025*crest+.016*swell)*envelope;
      float horizon=mix(.81,.775,dusk);
      vec2 sampleAt=vec2(u+bend.x,mix(horizon,1.,y+bend.y));
      vec3 base=texture2D(lake,sampleAt).rgb;
      // The orange, rose and violet filaments travel in the same order as the glass.
      float path=x+.31*side+.14*swell;
      float a=1.94*t-5.6*depth-2.75*path+.29*sin(t+.7*path);
      float heat=.5+.5*sin(a);
      vec3 gold=vec3(1.,.47,.22), rose=vec3(.99,.18,.53), violet=vec3(.49,.24,1.);
      vec3 hue=mix(violet,rose,smoothstep(.04,.64,heat));
      hue=mix(hue,gold,smoothstep(.52,1.,heat));
      float ribbon=bell(path*1.25);
      float broad=bell(.83*x);
      float filament=bell((slope-.36-.21*sin(a*.74))*4.7);
      float strength=max(max(base.r,base.b),base.g);
      vec3 color=base;
      if(dusk<.5){
        // Retain the white-hot glints and deep shadows of the photographed lake.
        vec3 pigment=hue*strength+vec3(.24,.37,.31)*pow(strength,5.);
        color=mix(base,pigment,.70*broad+.10);
        color*=.93+.14*crest+.08*slope;
      } else {
        color*=.98+.13*crest;
      }
      vec3 glow=mix(hue,vec3(1.,.86,.75),.36*filament);
      float glitter=(.13+.13*max(0.,slope)+.45*filament)*ribbon;
      glitter+=.085*broad*max(0.,crest);
      color+=glow*glitter*(.88+.47*sound)*(.74+.26*sin(2.*t-depth*8.+1.2*x))*mix(.80,1.12,dusk);
      gl_FragColor=vec4(color,mask);
    }`;
  function program(canvas,image,far){
    const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false,
      depth:false,stencil:false,powerPreference:'low-power'});
    if(!gl)return null;
    const p=gl.createProgram();
    for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const s=gl.createShader(kind);
      gl.shaderSource(s,src); gl.compileShader(s);
      gl.attachShader(p,s); gl.deleteShader(s);
    }
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))return null;
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const pt=gl.getAttribLocation(p,'point');
    gl.enableVertexAttribArray(pt); gl.vertexAttribPointer(pt,2,gl.FLOAT,false,0,0);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    for(const side of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,side,gl.CLAMP_TO_EDGE);
    for(const filter of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,filter,gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    const loc=k=>gl.getUniformLocation(p,k);
    const [clock,level,width]=['t','sound','span'].map(loc);
    gl.uniform1f(loc('dusk'),far?1:0);
    return (time,sound,span)=>{
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(clock,time); gl.uniform1f(level,sound); gl.uniform1f(width,span);
      gl.drawArrays(gl.TRIANGLES,0,3);
    };
  }

  // With WebGL unavailable, break the reflection into thin overlapping wave fronts.
  function ripples(canvas,image,far){
    const ctx=canvas.getContext('2d');
    if(!ctx)return null;
    const W=image.naturalWidth,H=image.naturalHeight,waterH=H*(far ? .225 : .19);
    const colors=Array.from({length:256},(_,i)=>{
      const c=i/255,red=125+130*Math.min(1,1.9*c),green=54+78*Math.max(0,2*c-1);
      return '#'+[red,green,255-192*c].map(k=>Math.round(k).toString(16).padStart(2,'0')).join('');
    });
    const hue=a=>colors[Math.round(127.5*(1+Math.sin(a)))];
    return (t,sound,span)=>{
      const w=canvas.width,h=canvas.height;
      ctx.clearRect(0,0,w,h);
      const left=far ? .5-span/2 : 0, origin=far ? .5 : .2477;
      const strip=Math.max(1,Math.ceil(h/185));
      for(let j=0;j<h;j+=strip){
        const v=j/h, depth=Math.log(1+4*v)*.621335;
        if(v<.02)continue;
        const coast=far ? .149+.155*v : .05+.18*Math.min(.56,v)-.10*Math.max(0,(v-.60)/.4);
        const start=Math.max(left,coast),end=Math.min(left+span,far?1-coast:.51);
        const dx=(start-left)*w/span, dw=(end-start)*w/span;
        const a=Math.sin(depth*41.2-2.82*t),b=Math.sin(depth*79.5-3.93*t);
        const tilt=.61*a-.42*b+.19*Math.sin(126.6*depth-4.99*t);
        const height=(.015*a+.01*b+.021*Math.sin(13*depth-1.72*t))*Math.sqrt(v);
        const sy=Math.min(H-strip*waterH/h,H-waterH+waterH*(v+height));
        ctx.globalCompositeOperation='source-over';
        ctx.globalAlpha=Math.min(1,(v-.02)*18);
        ctx.drawImage(image,(start+.011*tilt)*W,sy,(end-start)*W,strip*waterH/h,dx,j,dw,strip);
        const radius=(.057+.069*v)*w/span;
        const x=w*(origin-left+.028*tilt)/span;
        const phase=1.94*t-5.6*depth-.74*tilt;
        const color=hue(phase+.66), next=hue(phase-.74);
        const g=ctx.createLinearGradient(x-radius,0,x+radius,0);
        g.addColorStop(0,color+'00');g.addColorStop(.42,color);g.addColorStop(.67,next);g.addColorStop(1,next+'00');
        ctx.fillStyle=g;
        ctx.globalCompositeOperation='screen';
        ctx.globalAlpha*=Math.min(.84,(.26+.44*Math.pow((tilt+1.25)/2.5,4)+.1*sound)*(.82+.18*b));
        ctx.fillRect(dx,j,dw,strip);
      }
      ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    };
  }

  const layers=[];
  let frame=0, previous=0, time=0, power=0;
  function moving(){return !document.hidden && !reduced.matches && !orb.classList.contains('still');}
  function tick(now){
    frame=0;
    if(!moving() || !layers.some(l=>l.visible))return;
    frame=requestAnimationFrame(tick);
    if(previous && now-previous<30)return;
    const dt=previous?Math.min(.10,(now-previous)*.001):0;
    previous=now;
    power+=((document.body.classList.contains('speaking')?1:0)-power)*(1-Math.exp(-dt*3.5));
    time+=dt*(.72+.20*power);
    const sound=Number(voice?.style.opacity)||0;
    for(const layer of layers){
      if(!layer.visible || !layer.canvas.width)continue;
      const alpha=layer.far?sky.style.opacity:basin.parentElement.style.getPropertyValue('--jb-light');
      if(Number(alpha)<=0)continue;
      layer.draw(time,sound,layer.span);
    }
  }
  function refresh(){
    if(!moving() || !layers.some(l=>l.visible)){
      cancelAnimationFrame(frame); frame=previous=0;
    } else if(!frame)frame=requestAnimationFrame(tick);
  }
  function add(host,image,far){
    if(!image.naturalWidth)return;
    let canvas=document.createElement('canvas'),draw;
    try{draw=program(canvas,image,far);}catch{draw=null;}
    if(!draw){
      canvas=document.createElement('canvas');
      draw=ripples(canvas,image,far);
    }
    if(!draw)return;
    canvas.className='jb-water';canvas.setAttribute('aria-hidden','true');
    const layer={draw,canvas,far,visible:false,span:.56};
    layers.push(layer);
    host.append(canvas);
    const resize=()=>{
      const w=host.clientWidth,h=host.clientHeight;
      if(!w || !h)return;
      const cover=Math.max(w,h*image.naturalWidth/image.naturalHeight);
      if(far){
        canvas.style.height=(cover*image.naturalHeight/image.naturalWidth*.225)+'px';
        layer.span=w/cover;
      }
      const cssW=far?w:w*.56, cssH=far?cover*.225*image.naturalHeight/image.naturalWidth:h*.19;
      const ratio=Math.min(devicePixelRatio,1.6,1440/cssW,320/cssH);
      canvas.width=Math.max(1,Math.round(cssW*ratio));
      canvas.height=Math.max(1,Math.round(cssH*ratio));
      if(!reduced.matches)layer.draw(time,0,layer.span);
    };
    new ResizeObserver(resize).observe(host);
    new IntersectionObserver(([entry])=>{layer.visible=entry.isIntersecting;refresh();}).observe(canvas);
    canvas.addEventListener('webglcontextlost',event=>{
      event.preventDefault();layer.draw=()=>{};canvas.style.visibility='hidden';
    });
    canvas.addEventListener('webglcontextrestored',()=>{
      const paint=program(canvas,image,far);
      if(paint){layer.draw=paint;canvas.style.visibility='';resize();}
    });
  }
  function prepare(host,image,far){
    if(image.complete)add(host,image,far);
    else image.addEventListener('load',()=>add(host,image,far),{once:true});
  }
  prepare(basin,photo,false);
  const url=getComputedStyle(sky).getPropertyValue('--horizon').trim().match(/^url\(["']?(.+?)["']?\)$/);
  if(url){
    const image=new Image();
    image.src=url[1];
    prepare(sky,image,true);
  }
  new MutationObserver(refresh).observe(orb,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',refresh);
  reduced.addEventListener('change',refresh);
})();

// Each syllable travels out from the playhead. Reuse the level in voice.js.
(() => {
  if (!window.IntersectionObserver || !window.ResizeObserver) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const glass = document.querySelector('.glass');

  for (const button of document.querySelectorAll('#voice .player[data-track]')) {
    const ava = button.dataset.track === '1';
    const audio = document.getElementById(ava ? 'ava' : 'jarvis');
    const light = button.querySelector('.voice-light');
    const wave = button.querySelector('.waveform');
    if (!audio || !light || !wave) continue;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;
    canvas.className = 'voice-wave';
    canvas.setAttribute('aria-hidden', 'true');
    wave.append(canvas);
    let frame = 0, visible = false, width = 0, height = 0, last = -1;
    const levels = new Float32Array(40);
    const tint = ava ? '#be9aff' : '#ffa778';

    function draw() {
      const t = audio.currentTime;
      const volume = Number(light.style.opacity) || 0;
      const now = Math.floor(t * 60);
      if (last < 0 || now < last) levels.fill(volume);
      else if (now > last) {
        const n = Math.min(levels.length, now - last);
        levels.copyWithin(n, 0);
        levels.fill(volume, 0, n);
      }
      last = now;

      const x = width * Math.min(1, t / audio.duration), y = height / 2;
      ctx.clearRect(0, 0, width, height);
      const glow = ctx.createRadialGradient(x, y, 0, x, y, height);
      glow.addColorStop(0, tint + '63');
      glow.addColorStop(1, tint + '00');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Played bars carry the voice color. Muted bars mark time remaining.
      const range = Math.min(52, width * .24);
      const color = ctx.createLinearGradient(x - range, 0, x + range, 0);
      color.addColorStop(0, tint);
      color.addColorStop(.5, '#fff8f3');
      color.addColorStop(.501, ava ? '#b597e1' : '#db9d8b');
      color.addColorStop(1, '#81819d');
      const count = Math.max(12, Math.min(120, Math.round(width / 3.9)));
      const spacing = width / count;
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.min(3, spacing * .58);
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const px = (i + .5) * spacing;
        const d = Math.abs(px - x) / width;
        const lag = d * 36;
        const k = Math.floor(lag);
        const level = levels[k] + (levels[k + 1] - levels[k]) * (lag - k);
        const crest = .58 + .24 * Math.cos(41*d - 14*t) + .16 * Math.sin(89*d - 27*t);
        const h = 1 + y * (.08 + level * .82) * crest;
        ctx.moveTo(px, y - h);
        ctx.lineTo(px, y + h);
      }
      ctx.stroke();
      ctx.fillStyle = '#fffaf7';
      ctx.fillRect(x - .8, 1, 1.6, height - 2);
      frame = requestAnimationFrame(draw);
    }

    function sync() {
      const active = visible && width > 0 && height > 0 && !document.hidden && !reduced.matches &&
        !glass?.classList.contains('still') && !audio.paused && !audio.ended && !audio.seeking &&
        !audio.muted && audio.volume > 0 && audio.readyState >= 3 && audio.duration > 0;
      button.classList.toggle('resonating', active);
      if (active && !frame) draw();
      if (!active && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
        last = -1;
      }
    }
    new ResizeObserver(([entry]) => {
      width = entry.contentRect.width;
      height = entry.contentRect.height * 1.5;
      const scale = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      sync();
    }).observe(wave);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(wave);
    for (const event of ['playing','pause','ended','waiting','seeking','seeked','volumechange','error']) {
      audio.addEventListener(event, sync);
    }
    if (glass) new MutationObserver(sync).observe(glass, {attributes:true, attributeFilter:['class']});
    reduced.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
  }
})();

/* Demo feedback only. The site's existing handlers own all draft and focus state. */
;(() => {
  'use strict';
  const today = document.querySelector('#today');
  const wrap = today?.querySelector('.wrap');
  if (!wrap || !Element.prototype.animate || !window.matchMedia) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let stop = () => {};
  let launch;
  const center = el => {
    const r = el.getBoundingClientRect();
    return {x: r.left + r.width / 2, y: r.top + r.height / 2};
  };
  function fly(from, icon, saved) {
    const to = center(icon);
    const top = Math.max(0, document.querySelector('#mast')?.getBoundingClientRect().bottom || 0);
    if (![from, to].every(p => p.y > top && p.y < innerHeight && p.x > 0 && p.x < innerWidth)) return;
    const layer = document.createElement('div');
    layer.className = 'jm-flight' + (saved ? ' is-saved' : '');
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<svg></svg><div class="jm-traveler"><div class="jm-token">' +
      '<svg class="icon" viewBox="0 0 24 24"><use href="' + (saved ? '#clock' : '#tick') +
      '"/></svg></div></div><div class="jm-impact"></div>';
    wrap.append(layer);
    const box = layer.getBoundingClientRect();
    const sx = from.x - box.left, sy = from.y - box.top;
    const x = to.x - box.left, y = to.y - box.top;
    const dx = sx - x, dy = sy - y;
    // Sweep under the queue on desktop, or curve up its left edge on phones.
    const controls = dx > dy
      ? [sx - dx * .28, sy + 34, x - dx * .095, sy + 48]
      : [8, sy + 12, 12, y + dy * .28];
    const curve = 'M' + sx + ' ' + sy + ' C' + controls.join(' ') + ' ' + x + ' ' + y;
    const duration = saved ? 480 : 560;
    const easing = 'cubic-bezier(.36,.01,.33,1)';
    const animations = [];
    const run = (el, frames, time, delay = 0, ease = 'ease-out') => {
      const animation = el.animate(frames, { duration: time, delay, easing: ease, fill: 'both' });
      animations.push(animation);
      return animation;
    };
    const clean = () => {
      if (stop !== clean) return;
      stop = () => {};
      animations.forEach(a => a.cancel());
      layer.remove();
    };
    stop = clean;
    const svg = layer.firstElementChild;
    // Shorter, brighter strokes run directly under the bead. All share one clock.
    for (const [tail, width, alpha] of [[35, 2, .2], [24, 5, .2], [16, 8, .19], [21, 2, .87]]) {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', curve);
      path.setAttribute('pathLength', '100');
      path.setAttribute('stroke-width', width);
      path.setAttribute('stroke-dasharray', tail + ' 150');
      svg.append(path);
      run(path, [
        { strokeDashoffset: String(tail), opacity: 0 },
        { strokeDashoffset: String(tail - 18), opacity: alpha, offset: .18 },
        { strokeDashoffset: String(tail - 80), opacity: alpha, offset: .80 },
        { strokeDashoffset: String(tail - 100), opacity: 0 }
      ], duration, 0, easing);
    }
    const path = svg.firstElementChild, length = path.getTotalLength();
    const travel = layer.querySelector('.jm-traveler');
    run(travel, Array.from({ length: 41 }, (_, i) => {
      const p = path.getPointAtLength(i * length / 40);
      return { transform: 'translate(' + p.x + 'px,' + p.y + 'px)' };
    }), duration, 0, easing);
    run(travel.firstElementChild, [
      { transform: 'scale(.35)', opacity: 0 },
      { transform: 'scale(1.12)', opacity: 1, offset: .2 },
      { transform: 'scale(1)', opacity: 1, offset: .75 },
      { transform: 'scale(.55)', opacity: 0 }
    ], duration + 65, 0, 'linear');
    const impact = layer.querySelector('.jm-impact');
    impact.style.left = x + 'px';
    impact.style.top = y + 'px';
    run(icon, [
      { opacity: 0, transform: 'scale(.75)' },
      { opacity: 1, transform: 'scale(1.25)', offset: .42 },
      { opacity: 1, transform: 'scale(1)' }
    ], 245, duration - 45);
    const ring = run(impact, [
      { opacity: 0, transform: 'scale(.52)' },
      { opacity: .92, transform: 'scale(.88)', offset: .21 },
      { opacity: 0, transform: saved ? 'scale(1.35)' : 'scale(1.8)' }
    ], 350, duration - 55);
    ring.onfinish = ring.oncancel = clean;
  }
  // Read the source before the clicked button disappears and the destination
  // only after the site has committed the corresponding change to the queue.
  today.addEventListener('click', event => {
    stop();
    launch = null;
    const button = event.target.closest('#approve, #save');
    if (!button || button.disabled || button.hidden || reduce.matches || document.hidden) return;
    launch = { event, from: center(button), saved: button.id === 'save' };
  }, true);
  today.addEventListener('click', event => {
    if (launch?.event !== event) return;
    const { from, saved } = launch;
    launch = null;
    const icon = today.querySelector('#queue button[aria-pressed="true"] .icon');
    if (icon?.querySelector('use')?.getAttribute('href') === (saved ? '#clock' : '#tick')) {
      fly(from, icon, saved);
    }
  });
  const cancel = () => stop();
  window.addEventListener('resize', cancel);
  window.addEventListener('pagehide', cancel);
  document.addEventListener('visibilitychange', cancel);
  reduce.addEventListener('change', cancel);
})();
