/* Light inside the glass. The canvas only covers the sphere's interior.
   The rim, mountains and water stay in the still photograph underneath. */
(() => {
  const image = document.querySelector('#landscape'), glass = document.querySelector('.glass');
  const hero = document.querySelector('#afterglow'), quiet = document.querySelector('#quiet-orb');
  let canvas = document.querySelector('#liquid'), render, frame=0, t=0, previous=0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let moving=!reduced.matches, inView=true, resize=true, power=0;
  // Sample only the latest mouse event on the liquid's existing frame clock.
  // The rim stays fixed; a short-lived eddy follows the pointer inside it.
  let sample=null, targetX=0, targetY=0, cursorX=0, cursorY=0, wake=0, impulse=0;
  function release(){
    sample=null;
    impulse=0;
  }
  function reset(){
    release();
    cursorX=cursorY=wake=0;
    previous=0;
  }
  function stir(dt){
    if(sample){
      const box=glass.getBoundingClientRect();
      const a=Number(glass.dataset.spin || 0)*Math.PI/180;
      const c=Math.cos(a), s=Math.sin(a);
      // Undo scroll rotation and scale; the DOM rect encloses a rotated ellipse.
      const aspect=542/548;
      const radius=box.width/(2*(Math.abs(c)+aspect*Math.abs(s)));
      const x=(sample.clientX-box.left-box.width/2)/Math.max(1,radius);
      const y=(sample.clientY-box.top-box.height/2)/Math.max(1,radius);
      const r=Math.hypot(x,y);
      const gain=Math.max(0,Math.min(1,(1.42-r)/.58));
      if(gain>0){
        targetX=(c*x+s*y)/Math.max(1,r);
        targetY=(c*y-s*x)/(aspect*Math.max(1,r));
        if(wake<.01){cursorX=targetX;cursorY=targetY}
      }
      impulse=gain;
      sample=null;
    }
    const follow=1-Math.exp(-dt*13);
    cursorX+=(targetX-cursorX)*follow;
    cursorY+=(targetY-cursorY)*follow;
    wake+=(impulse-wake)*(1-Math.exp(-dt*(impulse>wake?16:5)));
    impulse*=Math.exp(-dt*2.5);
    if(wake<.001 && impulse<.001)cursorX=cursorY=wake=impulse=0;
  }
  hero.addEventListener('pointermove',event=>{
    if(event.pointerType==='mouse' && moving && inView && !document.hidden) sample=event;
  },{passive:true});
  hero.addEventListener('pointerleave',release);
  hero.addEventListener('pointercancel',release);
  window.addEventListener('blur',release);

  function makeGlass(){
    const gl=canvas.getContext('webgl',{alpha:true, antialias:false, premultipliedAlpha:false, depth:false, stencil:false, powerPreference:'low-power'});
    if (!gl) return null;
    const program=gl.createProgram();
    function attach(kind,code){
      const s=gl.createShader(kind);
      gl.shaderSource(s, code);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program,s);gl.deleteShader(s);
    }
    attach(gl.VERTEX_SHADER,`
      attribute vec2 point;
      varying vec2 xy;
      void main(){xy=point*vec2(1.,-1.);gl_Position=vec4(point,0.,1.);}
    `);
    attach(gl.FRAGMENT_SHADER,`
      precision highp float;
      varying vec2 xy;
      uniform sampler2D sky;
      uniform float time,voice;
      uniform vec3 cursor;
      mat2 rotate(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
      vec3 lightAt(vec2 p){
        return texture2D(sky,vec2(.2477,.4564)+p*vec2(.163,.163*1681./936.*542./548.)).rgb;
      }
      float curve(float a,float w){return exp(-a*a*w);}
      // The two eddies travel at different speeds on either side of the silk.
      vec3 current(vec3 p,float t){
        vec3 a=p*vec3(3.1,3.65,2.9);
        return vec3(
          .66*sin(a.y+t+.43*sin(2.6*p.x-t*.6))+.34*cos(a.z-a.x*.65-t*.87),
          .67*cos(a.x*.84-t*.78+.58*sin(a.y*.58+t*.49))+.33*sin(a.z+a.y+t*1.2),
          .68*sin(a.x+a.y*.64+t*.93)+.32*cos(a.z*2.-a.x-t*.72)
        );
      }
      // A curled, moving layer of light. Multiple filaments ride the folded edge.
      vec3 silk(vec3 pos, float t, float phase, vec3 color){
        float u=pos.x+.15*pos.z;
        float v=pos.y+.19*pos.z;
        float distanceAlong=u-.28*v+.05*sin(6.*u-1.3*t+phase);
        float wave=3.7*u-1.1*t+phase;
        float bend=.135*sin(wave)+.07*sin(5.5*u-1.57*t+phase+1.5*pos.z);
        float y=v-bend;
        float arc=.08+.16*(.5+.5*cos(wave-.6));
        float fold=y/arc;
        float stream=.5+.5*sin(6.7*distanceAlong-2.4*t+phase);
        float edge=curve(fold,27.)*.42+curve(fold,1650.)*.8;
        float density=curve(fold-.4,1.55)*(.24+.16*cos(fold*31.+4.*u-t)+.10*cos(fold*63.-9.*u+2.5*t));
        return color*(edge+density)*(.1+.9*stream*stream)*(.4+.6*abs(cos(phase-u*2.+t*.4)));
      }
      void main(){
        vec2 p=xy;
        float r2=dot(p,p);
        if(r2>.978)discard;
        float fade=1.-smoothstep(.78,.974,r2);
        float z=sqrt(max(.0,1.-r2));
        vec3 normal=vec3(p,z);
        vec3 ray=refract(vec3(0.,0.,-1.),normal,.742);
        float lengthInGlass=-2.*dot(ray,normal);
        vec3 front=normal+ray*(lengthInGlass*.24);
        vec3 core=normal+ray*(lengthInGlass*.55);
        float t=time;
        vec3 v=current(core,t);
        vec3 w=current(front+.21*v,t*1.36+1.7);
        // Refract the internal radiance through two moving density fields.
        float strength=(.94+.20*voice)*smoothstep(.0,.56,1.-r2);
        vec2 shear=(.146*v.xy+.055*w.xy)*strength;
        float twist=(.235*v.z+.15*sin(4.*z-t*.76)+.085*w.z)*strength;
        vec2 q=rotate(twist)*p+shear;
        vec2 side=vec2(-q.y,q.x);
        q+=side*(.04*sin(8.*q.x+5.*q.y-1.2*t)+.025*cos(12.*q.y-1.48*t))*strength;
        // Displace the texture and the filament field together. Fade before the rim.
        vec2 d=p-cursor.xy;
        float eddy=cursor.z*strength*exp(-4.5*dot(d,d));
        q+=eddy*(.68*vec2(-d.y,d.x)-.24*d);
        vec3 base=lightAt(q);
        // Light sweeps from the lower left to the upper right along the current.
        vec2 axis=rotate(.42)*q;
        float u=axis.x,vv=axis.y;
        float ray1=sin(5.6*u-2.05*t+2.8*vv+1.3*v.z);
        float ray2=sin(8.6*u-2.65*t-5.5*vv+.8*w.y);
        float stream=.5+.5*sin(5.*u-2.*t-1.1*cos(vv*8.+.8*t));
        float caustic=pow(stream,5.)*curve(vv,3.);
        vec3 filaments=silk(vec3(axis+.025*w.xy,front.z),t,1.3,vec3(1.,.47,.22));
        filaments+=silk(vec3(axis+vec2(.0,-.25),core.z),t*.86,3.9,vec3(.94,.24,.66));
        filaments+=silk(vec3(axis+vec2(.0,.31),-front.z),t*.72,5.5,vec3(.54,.23,.99));
        float mass=clamp(1.45*base.r+.52*base.b,.25,1.);
        vec3 color=base*(1.+(.127*ray1+.075*ray2+.13*caustic+.10*voice)*strength);
        color+=(filaments*.34+vec3(1.,.39,.14)*.105*caustic)*mass*strength;
        gl_FragColor=vec4(color,fade);
      }
    `);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const index=gl.getAttribLocation(program,'point');
    gl.enableVertexAttribArray(index);gl.vertexAttribPointer(index,2,gl.FLOAT,false,0,0);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    for (const side of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,side,gl.CLAMP_TO_EDGE);
    for (const filter of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D,filter,gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    const clock=gl.getUniformLocation(program,'time'),sound=gl.getUniformLocation(program,'voice');
    const cursor=gl.getUniformLocation(program,'cursor');
    return (time,strength)=>{
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(clock,time);gl.uniform1f(sound,strength);
      gl.uniform3f(cursor,cursorX,cursorY,wake);
      gl.drawArrays(gl.TRIANGLES,0,3);
    };
  }
  // Low-power fallback. Project strands of light from three separate
  // helixes inside the sphere, with moving crests in their illumination.
  function streamers(){
    let ctx=canvas.getContext('2d');
    if(!ctx){
      let next=canvas.cloneNode(false);canvas.replaceWith(next);canvas=next;
      ctx=canvas.getContext('2d');
    }
    if(!ctx)return null;
    canvas.style.mixBlendMode='screen';
    return (t,voice)=>{
      const a=canvas.width/2,b=canvas.height/2;
      ctx.setTransform(a,0,0,b,a,b);ctx.clearRect(-1,-1,2,2);
      // Project the cursor into the helix's tilted axes, once per frame.
      const c=Math.cos(.43), s=Math.sin(.43);
      const cx=c*cursorX-s*cursorY, cy=s*cursorX+c*cursorY;
      ctx.save();ctx.rotate(-.43);
      ctx.globalCompositeOperation='lighter';
      for(let k=0;k<3;k++){
        const color=['255,136,75','255,66,151','133,90,255'][k];
        for(let j=0;j<42;j++){
          const phase=2.1*k, f=j/42, u=.82*Math.sin(.67*t+phase);
          let light=ctx.createLinearGradient(-.96,0,.96,0);
          const alpha=.05+.035*voice+.12*Math.pow(1.-f,9);
          light.addColorStop(0,'rgba('+color+',0)');
          light.addColorStop(.51+u*.48,'rgba('+color+','+alpha+')');
          light.addColorStop(1,'rgba('+color+',0)');
          ctx.strokeStyle=light;ctx.lineWidth=.002+f*.003;
          ctx.beginPath();
          for(let i=0;i<=92;i++){
            const x=i/46-1, r=Math.sqrt(1.-x*x);
            const th=3*x+phase+f*.65-t+k*.33;
            const y=r*(.26*Math.sin(th)+.17*Math.cos(4*x+phase-1.3*t)+.13*f);
            const depth=.44*r*Math.cos(th);
            const scale=.92/(1.-depth*.2);
            const u=x*scale, v=y*scale;
            if(!wake){ctx.lineTo(u,v);continue}
            const dx=u-cx,dy=v-cy;
            const eddy=wake*(1-x*x)*Math.exp(-4.5*(dx*dx+dy*dy));
            ctx.lineTo(u+eddy*(.68*dy+.24*dx),v+eddy*(-.68*dx+.24*dy));
          }
          ctx.stroke();
        }
      }
      ctx.restore();
    };
  }
  function refresh(){
    if(!frame && render && inView && !document.hidden && (moving||resize))frame=requestAnimationFrame(draw);
  }
  function draw(now){
    frame=0;
    if(!render||!inView||document.hidden)return;
    if(!resize&&now-previous<1000/50){refresh();return}
    const dt=previous?Math.min(.085,(now-previous)/1000):0;
    previous=now;
    if(resize){
      const size=Math.max(1,Math.min(840,Math.round(glass.getBoundingClientRect().width*Math.min(2,devicePixelRatio))));
      canvas.width=size;canvas.height=Math.round(size*542/548);resize=false;
    }
    if(moving){
      stir(dt);
      power+=((document.body.classList.contains('speaking')?1:0)-power)*(1.-Math.exp(-dt*3.5));
      t+=dt*(.72+.20*power);
    }
    render(t,power);refresh();
  }
  function syncMotion(){
    quiet.parentElement.hidden=reduced.matches;
    moving=!reduced.matches && !quiet.checked;
    glass.classList.toggle('still',!moving);
    reset();
    if(!moving){
      cancelAnimationFrame(frame);
      frame=0;
      resize=true;
    }
    refresh();
  }
  function initialize(){
    try{render=makeGlass()}catch{render=null}
    if(!render)render=streamers();
    if(!render){canvas.hidden=true;return}
    resize=true;
    syncMotion();
  }
  new ResizeObserver(()=>{resize=true;refresh()}).observe(glass);
  new IntersectionObserver(([item])=>{
    inView=item.isIntersecting;
    reset();
    refresh();
  }).observe(glass);
  document.addEventListener('visibilitychange',()=>{reset();refresh()});
  quiet.addEventListener('change',syncMotion);
  reduced.addEventListener('change',syncMotion);
  syncMotion();
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();render=null;canvas.style.visibility='hidden'});
  canvas.addEventListener('webglcontextrestored',()=>{canvas.style.visibility='';initialize()});
  if(image.complete&&image.naturalWidth)initialize();else image.addEventListener('load',initialize,{once:true});
})();

(() => {
  'use strict';
  const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
  const mast=$('#mast'), menu=$('.menu'), product=$('#product-menu');
  function setMenu(btn,open){
    btn.setAttribute('aria-expanded',String(open));
    if(btn===menu){
      mast.classList.toggle('expanded',open);
      btn.setAttribute('aria-label',open?'Close menu':'Open menu');
      btn.querySelector('use').setAttribute('href',open?'#x':'#lines');
    }else $('#product-links').hidden=!open;
  }
  function closeMenus(){setMenu(menu,false);setMenu(product,false)}
  for(const btn of [menu,product]){
    btn.addEventListener('click',()=>setMenu(btn,btn.getAttribute('aria-expanded')!=='true'));
  }
  document.addEventListener('click',e=>{
    if(!e.target.closest('#nav,.menu')||e.target.closest('a'))closeMenus();
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      if(menu.getAttribute('aria-expanded')==='true')menu.focus();
      else if(product.getAttribute('aria-expanded')==='true')product.focus();
      closeMenus();
    }
  });
  mast.addEventListener('focusout',e=>{if(e.relatedTarget&&!mast.contains(e.relatedTarget))closeMenus()});
  matchMedia('(max-width:820px)').addEventListener('change',closeMenus);
  function scrollHeader(){mast.classList.toggle('scrolled',scrollY>25)}
  window.addEventListener('scroll',scrollHeader,{passive:true});scrollHeader();
  function notice(text){
    const el=$('#error');el.textContent=text;el.hidden=false;
    clearTimeout(notice.timer);notice.timer=setTimeout(()=>el.hidden=true,4800);
  }
  const audio=[$('#jarvis'),$('#ava')];
  const players=all('[data-track]').map(button=>({
    button, i:Number(button.dataset.track), clock:button.querySelector('.clock'),
    bars:[...button.querySelectorAll('.waveform i')], use:button.querySelector('.play use')
  }));
  function refreshAudio(){
    document.body.classList.toggle('speaking',audio.some(a=>!a.paused));
    players.forEach(({button,i,clock,bars,use})=>{
      const a=audio[i],on=!a.paused, time=a.ended?0:a.currentTime;
      const length=a.duration||[16,20][i];
      button.classList.toggle('playing',on);
      button.setAttribute('aria-label',(on?'Pause ':'Play ')+(i?'Ava':'Jarvis')+' voice sample');
      use.setAttribute('href',on?'#pause':'#play');
      clock.textContent='0:'+String(Math.floor(time||length)).padStart(2,'0');
      bars.forEach((bar,j)=>bar.classList.toggle('played',j/bars.length<time/length));
    });
  }
  for(const {button,i} of players)button.onclick=async()=>{
    const a=audio[i];if(!a.paused)return a.pause();
    audio[1-i].pause();
    try{await a.play()}catch(e){if(e.name!=='AbortError')notice('Couldn’t play this voice sample. Please try again.')}
  };
  for(const a of audio)for(const event of ['loadedmetadata','timeupdate','play','ended','pause'])a.addEventListener(event,refreshAudio);
  refreshAudio();
  const roles=all('.roles button'), tabs=all('.jobtabs button');
  function select(buttons,i,panels){
    buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
    if(panels)all(panels).forEach((p,k)=>p.hidden=i!==k);
  }
  roles.forEach((b,i)=>b.onclick=()=>select(roles,i,'.example-page'));
  tabs.forEach((b,i)=>b.onclick=()=>select(tabs,i,'.jobpanel'));
  function locate(){
    const id=location.hash.slice(1);
    const moved={day:'today',pm:'today',night:'chief',work:'assistant',install:'setup'};
    if(Object.hasOwn(moved,id)){
      location.replace('#'+moved[id]);
      return;
    }
    const role=roles.findIndex(b=>b.id===id), tab=tabs.findIndex(b=>b.id===id);
    if(role>=0||tab>=0){
      select(roles,tab>=0?2:role,'.example-page');
      if(tab>=0)select(tabs,tab,'.jobpanel');
      $('#jobs').scrollIntoView();
    }
  }
  locate();window.addEventListener('hashchange',locate);
  // Each business keeps an independent set of sample edits for this session.
  const samples=[
    [
      "Outdoor lighting",
      "Summit Lighting",
      "Confirm a walkthrough",
      "Alex",
      "Thursday at 5 works for the lighting walkthrough. Could you meet me by the front entrance so we can check the trees before sunset?",
      "Review a $2,480 estimate",
      "Jordan",
      "I’ve priced the six uplights and two path lights at $2,480 installed. Would you like me to hold Tuesday for the installation?",
      "Follow up on invoice 2041",
      "Sam",
      "Just checking on the $640 balance for the patio lights. It was due last Friday. Would you like another copy of the invoice?",
    ],
    [
      "Café",
      "Fig Street Café",
      "Confirm a tasting",
      "Sam",
      "We have a table open Thursday at 9 for your tasting. Does that still work?",
      "Review a catering quote",
      "Alex",
      "Dinner for 40 guests comes to $1,925 including service and setup. Would you like us to reserve the date?",
      "Check the delivery time",
      "Morgan",
      "Can you confirm the 8 a.m. delivery for tomorrow? We need the bread before the breakfast rush.",
    ],
    [
      "Dental office",
      "Oak Dental",
      "Offer an opening",
      "Casey",
      "We have an opening Thursday at 10. Would that time work for you?",
      "Confirm the team meeting",
      "Office team",
      "Let’s meet at 8 tomorrow to review the schedule before we open.",
      "Check a supply order",
      "Taylor",
      "Could you confirm the delivery date for order 481? We’re planning next week’s supply run.",
    ],
    [
      "Retail shop",
      "Willow Goods",
      "Arrange a pickup",
      "Alex",
      "Your order is ready. Would you like to pick it up before 5 today?",
      "Review a bulk quote",
      "Jamie",
      "The 20 gift sets come to $900 including wrapping. Would you like a sample photo?",
      "Follow up on a return",
      "Riley",
      "We received your return. Would you prefer an exchange or a refund?",
    ],
    [
      "Plumber",
      "River Plumbing",
      "Confirm a service call",
      "Sam",
      "We can check the leaking faucet tomorrow between 8 and 10. Will someone be home?",
      "Review a repair quote",
      "Jordan",
      "Replacing the shutoff valve comes to $285 including parts and labor. Shall I schedule it for Friday?",
      "Follow up on invoice 1018",
      "Lee",
      "I’m following up on the $320 balance for last week’s repair. Would it help if I resent the invoice?",
    ],
  ];
  const makeTasks=s=>[2,5,8].map(k=>({title:s[k],who:s[k+1],text:s[k+2],state:'Needs review'}));
  const records=samples.map(makeTasks);
  let business=0,active=0;
  const task=()=>records[business][active];
  const industries=samples.map((s,i)=>{
    const b=document.createElement('button');b.textContent=s[0];
    b.onclick=()=>{business=i;active=0;desk()};
    $('#industries').append(b);return b;
  });
  const queue=['date','bill','mail'].map((symbol,i)=>{
    const b=document.createElement('button');
    b.innerHTML='<svg class="icon" aria-hidden="true"><use href="#'+symbol+'"/></svg><span><span></span><small></small></span>';
    b.onclick=()=>{active=i;desk()};
    $('#queue').append(b);return b;
  });
  const field=$('#message'), approve=$('#approve'), save=$('#save'), next=$('#next'), reopen=$('#reopen');
  function desk(){
    const tasks=records[business], current=task(), done=current.state!=='Needs review';
    const total=tasks.filter(x=>x.state==='Needs review').length;
    select(industries,business);select(queue,active);
    $('#business').textContent=samples[business][1];
    $('#pending').textContent=total?total+' to review':'All reviewed';
    tasks.forEach((entry,i)=>{
      const q=queue[i];
      q.querySelector('span span').textContent=entry.title;
      q.querySelector('small').textContent=entry.who+' · '+entry.state;
      q.querySelector('use').setAttribute('href','#'+(entry.state==='Needs review'?['date','bill','mail'][i]:entry.state==='Saved for later'?'clock':'tick'));
    });
    $('#status').textContent=current.state;$('#status').classList.toggle('done',done);
    $('#recipient').textContent='To '+current.who;
    field.value=current.text;field.readOnly=done;
    approve.disabled=save.disabled=!current.text.trim();
    approve.hidden=save.hidden=done;reopen.hidden=!done;next.hidden=!done||!total;
  }
  field.oninput=()=>{task().text=field.value;approve.disabled=save.disabled=!field.value.trim()};
  function state(label){
    task().state=label;desk();
    (reopen.hidden?field:next.hidden?reopen:next).focus({preventScroll:true});
  }
  approve.onclick=()=>state('Approved in demo');
  save.onclick=()=>state('Saved for later');
  reopen.onclick=()=>state('Needs review');
  next.onclick=()=>{active=records[business].findIndex(t=>t.state==='Needs review');desk();field.focus({preventScroll:true})};
  $('#reset').onclick=()=>{records[business]=makeTasks(samples[business]);active=0;desk()};
  desk();

  const apps=[
    ['Gmail','Jarvis reads a customer inquiry and prepares a reply in your writing style.',0,0],
    ['Slack','Jarvis brings updates from your team into your morning brief and drafts a message about the day’s schedule.',2,1],
    ['QuickBooks','Jarvis finds overdue invoices, checks the amounts, and drafts payment reminders for you to review.',4,2],
    ['Google Calendar','Jarvis checks work and personal commitments for a free time before offering a customer an appointment.',2,0],
    ['Stripe','Jarvis checks for a recent payment before preparing a reminder about an open balance.',0,2],
    ['Jobber','Jarvis uses the details of a job to prepare the next estimate or customer update.',4,1]
  ];
  const integration=$('#integration'),contact=$('#contact');
  for(const d of [integration,contact]){
    d.querySelector('.close').onclick=()=>d.close();
    d.addEventListener('click',e=>{
      if(e.target!==d)return;
      const r=d.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
    });
  }
  all('[data-app]').forEach(b=>{
    b.setAttribute('aria-haspopup','dialog');
    b.onclick=()=>{
      const [name,example,i,j]=apps[b.dataset.app];
      $('#app-name').textContent=name;$('#app-desc').textContent=example;
      $('#demo-jump').onclick=()=>{integration.close();business=i;active=j;desk()};
      integration.showModal();
    };
  });
  // Use the existing site endpoint. Only the final Send button posts a request.
  const form=$('#handoff'), fields=form.elements, review=$('#review');
  const result=$('#sent'), send=$('#send'), edit=$('#edit');
  const params=new URLSearchParams(location.search);
  const legacy={assistant:'assistant','back-office':'team',workflows:'chief'};
  const topic=params.get('hire') || legacy[params.get('pillar')];
  const labels={assistant:'Assistant',chief:'Chief of staff',team:'Management team'};
  if(Object.hasOwn(labels,topic)){
    fields.interest.value=labels[topic];
  }else{
    for(const role of roles){
      role.addEventListener('click',()=>{fields.interest.value=labels[role.id]});
    }
  }

  let sending=false;
  function syncPhone(){
    const call=fields.reply.value==='call';
    $('#phone').hidden=!call;
    fields.phoneNumber.required=call;
    fields.phoneNumber.disabled=!call;
  }
  function showForm(){
    result.textContent='';
    form.hidden=false;
    review.hidden=true;
    syncPhone();
    contact.scrollTop=0;
  }
  function openContact(){
    closeMenus();
    if(!contact.open)contact.showModal();
  }
  function confirmRequest(message){
    form.hidden=review.hidden=true;
    $('#summary').textContent='';
    result.textContent=message;
    contact.scrollTop=0;
    result.focus({preventScroll:true});
  }
  form.querySelector('button span').textContent='Review request';
  form.addEventListener('change',syncPhone);
  window.addEventListener('pageshow',syncPhone);
  all('.contact-link').forEach(link=>{
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click',event=>{
      event.preventDefault();
      openContact();
    });
  });
  contact.addEventListener('close',()=>{
    if(!sending)showForm();
  });
  form.onsubmit=event=>{
    event.preventDefault();
    if(sending||!form.reportValidity())return;
    const call=fields.reply.value==='call';
    const summary=[fields.fullName.value.trim(),fields.industry.value.trim(),fields.email.value.trim()];
    if(call)summary.push(fields.phoneNumber.value.trim());
    summary.push(call?'Please call me.':'Please email me.');
    $('#summary').textContent=summary.join('\n');
    form.hidden=true;
    review.hidden=false;
    contact.scrollTop=0;
    edit.focus({preventScroll:true});
  };
  edit.onclick=()=>{showForm();fields.fullName.focus()};
  send.onclick=async()=>{
    if(sending||review.hidden)return;
    const data=Object.fromEntries(new FormData(form));
    if(data.reply==='email')data.phoneNumber='';
    sending=true;
    send.disabled=edit.disabled=true;
    result.textContent='Sending…';
    try{
      const response=await fetch(form.action,{
        method:'POST',
        headers:{Accept:'application/json','Content-Type':'application/json'},
        body:JSON.stringify(data)
      });
      if(response.status===429){
        result.textContent='Please wait a few minutes before trying again, or email team@getoios.com.';
      }else if(response.ok && (await response.json()).success===true){
        form.reset();
        confirmRequest(data.reply==='email'?'Your request is in. Omnia will email you.':'Your request is in. Omnia will call you.');
      }else{
        throw new Error('Request not confirmed');
      }
    }catch{
      result.textContent='We couldn’t confirm your request. Please try again or email team@getoios.com.';
    }finally{
      sending=false;
      send.disabled=edit.disabled=false;
      if(!contact.open){
        notice(result.textContent);
        showForm();
      }else result.focus();
    }
  };
  function followContact(){
    if(location.hash==='#start'||location.hash==='#sent'){
      openContact();
      if(location.hash==='#sent')confirmRequest('Your request is in. Omnia will be in touch.');
    }
  }
  syncPhone();
  followContact();
  window.addEventListener('hashchange',followContact);
  document.documentElement.dataset.ready='true';
})();
