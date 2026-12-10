const $ = (s) => document.querySelector(s),
  icons = {
    up: "M6 18L18 6M7 6h11v11",
    arrow: "M3 12h17m-7-7 7 7-7 7",
    menu: "M2 8h20M2 16h20",
    pause: "M9 5v14M15 5v14",
    play: "M7 4v16l13-8z",
    wave: "M2 10v4M6 6v12M10 2v20M14 7v10M18 5v14M22 10v4",
    calendar: "M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M7 14h2m3 0h1m3 0h1M7 17h2",
    focus:
      "M12 2l2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8zM20 2v4m-2-2h4",
    stack: "M12 2 2 7l10 5 10-5zM2 12l10 5 10-5M2 17l10 5 10-5",
  };
const icon = (k) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
  icons[k] +
  '"/></svg>';
for (let j = 0; j < 12; j++)
  $("#mark").innerHTML +=
    '<path stroke-width="2.8" transform="rotate(' +
    j * 30 +
    ' 20 20)" d="M20 2Q30 6 29 18"/>';
const roles = [
  [
    "calendar",
    "Personal assistant",
    "Your schedule, inbox, and reminders",
    "assistant",
    "“Your 9 a.m. estimate overlaps with school drop-off. I found an opening at 10 and drafted a text to the customer. Send it?”",
  ],
  [
    "focus",
    "Chief of staff",
    "Your priorities and daily briefing",
    "chief",
    "“Three things need you this morning. The crew needs a rain date, a customer wants to add path lights, and the supplier needs your order by noon.”",
  ],
  [
    "stack",
    "Management team",
    "Your leads, quotes, and invoices",
    "team",
    "“I used your price list to quote the six uplights and two path lights. The estimate and follow-up email are ready for your review.”",
  ],
];
const d = $("dialog");
roles.forEach(([ic, title, desc, id, example]) => {
  let b = document.createElement("button");
  b.className = "role";
  b.innerHTML =
    icon(ic) +
    "<span><b>" +
    title +
    "</b><em>" +
    desc +
    "</em></span>" +
    icon("up");
  b.onclick = () => {
    $("h2").textContent = title;
    $("dialog p").textContent = example;
    $("dialog a").href = "#" + id;
    d.showModal();
  };
  $("section").append(b);
});
document
  .querySelectorAll("[data-i]")
  .forEach((i) => (i.outerHTML = icon(i.dataset.i)));
$(".menu").onclick = () =>
  $(".menu").setAttribute("aria-expanded", $("nav").classList.toggle("open"));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    $("nav").classList.remove("open");
    $(".menu").setAttribute("aria-expanded", "false");
  }
});
const a = $("audio"),
  l = $("#listen"),
  m = $("#motion");
let moving = !matchMedia("(prefers-reduced-motion: reduce)").matches;
function render() {
  let on = !a.paused;
  document.body.classList.toggle("playing", on);
  l.innerHTML =
    icon(on ? "pause" : "wave") + (on ? "Pause voice" : "Hear Jarvis");
  $("#status").textContent = on ? "Speaking" : "Standby";
  $("#toggle").innerHTML = icon(moving ? "pause" : "play");
  m.setAttribute("aria-label", moving ? "Pause animation" : "Play animation");
  for (let el of document.querySelectorAll(".core,.pulse")) {
    el.style.animationPlayState = moving ? "running" : "paused";
    el.style.animationName = el.matches(".core")
      ? "turn"
      : on
        ? "beat"
        : "none";
  }
}
m.onclick = () => {
  moving = !moving;
  render();
};
l.onclick = async () => {
  if (a.paused) {
    try {
      await a.play();
    } catch {
      l.textContent = "Retry audio";
    }
  } else a.pause();
};
a.onplay = a.onpause = a.onended = render;
render();

(() => {
  const stage = $(".stage"),
    img = $(".core"),
    c = document.createElement("canvas");
  c.setAttribute("aria-hidden", "true");
  img.after(c);
  function size() {
    let d = Math.min(stage.clientWidth, stage.clientHeight);
    stage.style.setProperty("--diam", d + "px");
    let n = Math.min(1440, Math.round(d * devicePixelRatio));
    if (c.width !== n) c.width = c.height = n;
  }
  new ResizeObserver(size).observe(stage);
  size();
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    hover = 0,
    active = 0,
    t = 0,
    last = 0,
    voice = 0,
    draw;
  let release;
  function track(e) {
    clearTimeout(release);
    let b = c.getBoundingClientRect();
    tx = (2 * (e.clientX - b.left)) / b.width - 1;
    ty = (2 * (e.clientY - b.top)) / b.height - 1;
    active = Math.hypot(tx, ty) < 1.06 ? 1 : 0;
  }
  stage.onpointermove = stage.onpointerdown = stage.onpointerenter = track;
  stage.onpointerleave = (e) => {
    if (e.pointerType === "mouse") active = 0;
  };
  stage.onpointercancel = () => (active = 0);
  stage.onpointerup = (e) => {
    if (e.pointerType !== "mouse")
      release = setTimeout(() => (active = 0), 450);
  };
  window.addEventListener("blur", () => (active = 0));
  function gpu() {
    const gl = c.getContext("webgl", {
      alpha: false,
      antialias: false,
      preserveDrawingBuffer: true,
    });
    if (!gl) return;
    const p = gl.createProgram();
    function shader(type, src) {
      let s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    shader(
      gl.VERTEX_SHADER,
      "attribute vec2 pos;varying vec2 uv;void main(){uv=pos*vec2(1.,-1.);gl_Position=vec4(pos,0.,1.);}",
    );
    shader(
      gl.FRAGMENT_SHADER,
      `
precision highp float;
varying vec2 uv;
uniform sampler2D art;
uniform float time,hover,voice;
uniform vec2 mouse;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec2 hash(vec2 p){return fract(sin(vec2(dot(p,vec2(12.9898,78.233)),dot(p,vec2(39.34,11.135))))*43758.54);}
float dust(vec2 p,float n,float t){
 vec2 q=p*n,id=floor(q),h=hash(id);
 vec2 f=fract(q)-.5-.28*sin(6.28*h+t);
 return exp(-dot(f,f)*110.)*pow(h.x,5.)*(.55+.45*sin(t*2.+h.y*30.));
}
void main(){
 float t=time;
 vec2 p=uv-mouse*hover*.026;
 vec2 delta=mouse-uv;
 float d=length(delta),pull=hover*exp(-8.*d*d);
 float r=length(p),a=atan(p.y,p.x+.00001);
 float band=smoothstep(.035,.28,r)*(1.-smoothstep(.61,.95,r));
 // Inverse sampling pulls nearby folds toward the pointer and twists their edges.
 vec2 q=p-band*pull*(.41*delta+.13*vec2(-delta.y,delta.x)+.09*mouse);
 float wave=sin(3.*a-1.18*t+2.3*r)+.52*sin(5.*a+1.43*t-5.*r);
 float swell=.085*wave+.028*sin(2.*a+t)+voice*.036*sin(t*7.-r*9.);
 q*=1.-band*swell;
 q=rot(-.095*t+band*(.14*sin(2.*a+.84*t+4.*r)+.09*sin(8.*r-1.45*t)))*q;
 vec3 color=texture2D(art,.5+.5*q).rgb;
 float stream=pow(.5+.5*cos(3.*a-1.95*t+8.*r+wave),5.);
 color*=1.+band*(.3*stream-.045)+pull*.62+voice*.13;
 color+=vec3(.34,.17,.62)*pull*(.23+color.b*.65);
 vec2 flow=rot(-.16*t+.25*sin(5.*r-t*.6))*p;
 float sparks=dust(flow,55.,t)+dust(rot(.09*t)*flow,81.,t*.7);
 color+=vec3(.74,.54,1.)*sparks*band*(.35+color.b+pull);
 color+=vec3(.28,.13,.55)*exp(-r*17.)*(.45+.35*sin(t*2.)+voice);
 gl_FragColor=vec4(color*(1.-smoothstep(.94,1.,length(uv))),1.);
}`,
    );
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    let i = gl.getAttribLocation(p, "pos");
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (let k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    let u = Object.fromEntries(
      ["time", "hover", "voice", "mouse"].map((k) => [
        k,
        gl.getUniformLocation(p, k),
      ]),
    );
    draw = () => {
      gl.viewport(0, 0, c.width, c.height);
      gl.uniform1f(u.time, t);
      gl.uniform1f(u.hover, hover);
      gl.uniform1f(u.voice, voice);
      gl.uniform2f(u.mouse, x, y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      img.style.visibility = "hidden";
      c.hidden = false;
    };
  }
  function init() {
    try {
      gpu();
    } catch (err) {
      console.warn(err);
    }
  }
  c.onwebglcontextlost = (e) => {
    e.preventDefault();
    draw = null;
    c.hidden = true;
    img.style.visibility = "visible";
  };
  c.onwebglcontextrestored = init;
  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(
    stage,
  );
  let dirty = true;
  new ResizeObserver(() => (dirty = true)).observe(stage);
  function frame(now) {
    requestAnimationFrame(frame);
    let dt = Math.min(0.055, (now - last) / 1000);
    last = now;
    if (!visible || (!moving && !dirty)) return;
    dirty = false;
    if (moving) {
      t += dt;
      let k = 1 - Math.exp(-dt * 8);
      x += (tx - x) * k;
      y += (ty - y) * k;
      hover += (active - hover) * k;
      voice += ((a.paused ? 0 : 1) - voice) * k;
    }
    if (draw) draw();
    else
      img.style.transform =
        "translate(" +
        x * hover * 5 +
        "%," +
        y * hover * 5 +
        "%) rotate(" +
        t * 5 +
        "deg) scale(" +
        (1 + 0.04 * Math.sin(t) + hover * 0.05) +
        "," +
        (1 + 0.04 * Math.cos(t)) +
        ")";
  }
  img.decode().then(() => {
    init();
    requestAnimationFrame(frame);
  });
})();

(() => {
  const all = (s) => [...document.querySelectorAll(s)],
    button = (parent, cls, html, fn) => {
      let b = document.createElement("button");
      b.className = cls;
      b.innerHTML = html;
      b.onclick = fn;
      $(parent).append(b);
      return b;
    },
    select = (s, i) =>
      all(s).forEach((b, j) => b.setAttribute("aria-pressed", i === j));
  document.body.id = "top";
  $("main").id = "main";
  $("nav").addEventListener("click", () => {
    $("nav").classList.remove("open");
    $(".menu").setAttribute("aria-expanded", "false");
  });
  for (let holder of [".hub", "#contact .brand"]) {
    let logo = $("#mark").cloneNode(true);
    logo.removeAttribute("id");
    logo.setAttribute("aria-hidden", "true");
    $(holder).prepend(logo);
  }
  const samples = [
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
  let industry = 0,
    item = 0;
  function initial(i) {
    let s = samples[i];
    return [2, 5, 8].map((k) => ({
      title: s[k],
      who: s[k + 1],
      text: s[k + 2],
      state: "Needs review",
    }));
  }
  const data = samples.map((_, i) => initial(i));
  samples.forEach(([name], i) =>
    button("#industries", "pill", name, () => {
      industry = i;
      item = 0;
      desk();
    }),
  );
  $("#reset").onclick = () => {
    data[industry] = initial(industry);
    item = 0;
    desk();
  };
  function desk() {
    select("#industries button", industry);
    let list = data[industry],
      task = list[item],
      done = task.state !== "Needs review";
    $("#business").textContent = samples[industry][1];
    $("#pending").textContent =
      list.filter((q) => q.state === "Needs review").length + " to review";
    $("#queue").replaceChildren();
    list.forEach((q, i) =>
      button(
        "#queue",
        "",
        q.title + '<span class="sub">' + q.who + " · " + q.state + "</span>",
        () => {
          item = i;
          desk();
          $("#queue button[aria-pressed=true]").focus({ preventScroll: true });
        },
      ),
    );
    select("#queue button", item);
    $("#draft").innerHTML =
      "<small>Sample draft · " +
      task.state +
      "</small><h3>" +
      task.title +
      '</h3><div class="sub">To ' +
      task.who +
      '</div><textarea aria-label="Sample draft" maxlength="1200"></textarea><div id="decide" class="row"></div>';
    let field = $("#draft textarea");
    field.value = task.text;
    field.rows = 5;
    field.readOnly = done;
    function set(state) {
      task.state = state;
      desk();
      $("#decide button").focus({ preventScroll: true });
    }
    if (done) {
      button("#decide", "minor", "Reopen", () => set("Needs review"));
      if (list.some((q) => q.state === "Needs review"))
        button("#decide", "btn gold compact", "Next draft →", () => {
          item = list.findIndex((q) => q.state === "Needs review");
          desk();
          $("#draft textarea").focus();
        });
    } else {
      let approve = button(
        "#decide",
        "btn gold compact",
        "Approve draft ✓",
        () => set("Approved in demo"),
      );
      button("#decide", "minor", "Keep for later", () =>
        set("Saved for later"),
      );
      field.oninput = () => {
        task.text = field.value;
        approve.disabled = !task.text.trim();
        approve.style.opacity = approve.disabled ? 0.45 : 1;
      };
      field.oninput();
    }
  }
  desk();
  const examples = [
    [
      "Your Thursday",
      "Jarvis checks your work and personal calendars together. He spots a conflict and finds another time before you call the customer.",
      ["7:30 AM", "School drop-off", "Personal calendar"],
      [
        "9:00 AM",
        "Walkthrough with Alex",
        "Moved from 7:45 with your approval",
      ],
      ["4:30 PM", "Soccer pickup", "Leave the job site by 4:05"],
    ],
    [
      "Your morning brief",
      "Jarvis brings the decisions that need you to the top of the list.",
      [
        "First",
        "Confirm tomorrow’s crew",
        "Rain is forecast after noon. Move the install to 8?",
      ],
      [
        "Next",
        "Review the patio estimate",
        "Jordan asked to add two path lights.",
      ],
      [
        "Later",
        "Check an overdue invoice",
        "A friendly reminder is ready for review.",
      ],
    ],
    [
      "Your back office",
      "Follow a job from the first inquiry through the final invoice. Select a task to see the work Jarvis prepares.",
    ],
  ];
  const work = [
    [
      "sales",
      "Quotes",
      "Patio lighting estimate",
      "Six uplights at $320 and two path lights at $280 come to $2,480 installed. Jarvis uses your prices and prepares the estimate for review.",
    ],
    [
      "customers",
      "Customers",
      "A reply in your voice",
      "“Hi Jordan, I added both path lights to the estimate. Would Tuesday work for the install?”",
    ],
    [
      "money",
      "Invoices",
      "Payment follow-up",
      "Invoice 2041 has a $640 balance. Jarvis checks its status and drafts a reminder for your approval.",
    ],
    [
      "paperwork",
      "Paperwork",
      "The job file",
      "Jarvis organizes the signed estimate, fixture receipts, and installation photos under the customer’s job.",
    ],
  ];
  const ids = ["assistant", "chief", "team"];
  roles.forEach(([ic, name], i) => {
    let b = button(".choices", "choice", icon(ic) + name + icon("arrow"), () =>
      show(i),
    );
    b.id = ids[i];
  });
  function show(i, k = 0) {
    select(".choice", i);
    let e = $(".example"),
      [title, desc, ...rows] = examples[i];
    e.innerHTML =
      "<small>Summit Lighting · Example</small><h3>" +
      title +
      "</h3><p>" +
      desc +
      "</p>";
    for (let [time, name, note] of rows)
      e.insertAdjacentHTML(
        "beforeend",
        '<div class="entry"><b>' +
          time +
          "</b><div>" +
          name +
          '<span class="sub">' +
          note +
          "</span></div></div>",
      );
    if (i === 2) {
      e.insertAdjacentHTML(
        "beforeend",
        '<div class="row" id="work" style="margin:24px 0"></div>',
      );
      work.forEach(([id, name], j) => {
        button("#work", "pill", name, () => {
          show(2, j);
          $("#" + id).focus({ preventScroll: true });
        }).id = id;
      });
      select("#work button", k);
      e.insertAdjacentHTML(
        "beforeend",
        "<h3>" + work[k][2] + "</h3><p>" + work[k][3] + "</p>",
      );
    }
  }
  function route(scroll) {
    let id = location.hash.slice(1),
      i = ids.indexOf(id),
      k = work.findIndex((q) => q[0] === id);
    if (i >= 0 || k >= 0) {
      show(k >= 0 ? 2 : i, Math.max(0, k));
      if (scroll) $("#jobs").scrollIntoView();
    }
  }
  show(0);
  route(true);
  window.addEventListener("hashchange", () => route(true));
  $("dialog a").onclick = () => {
    d.close();
    setTimeout(() => route(true), 20);
  };
  const apps = [
    [
      "Gmail",
      "M3 5h18v14H3zM3 6l9 7 9-7",
      "Jarvis reads a customer inquiry and drafts a reply in your voice.",
    ],
    [
      "QuickBooks",
      "M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M8 9h8M8 12h6M8 15h4",
      "Jarvis checks open invoices and flags overdue balances for follow-up.",
    ],
    [
      "Google Calendar",
      icons.calendar,
      "Jarvis finds an opening that fits your work appointments and personal commitments.",
    ],
    [
      "Stripe",
      "M12 2v20M17 6H9a3 3 0 0 0 0 6h6a3 3 0 0 1 0 6H6",
      "Jarvis checks whether a payment came in before preparing a reminder.",
    ],
    [
      "Slack",
      "M9 3v18M15 3v18M3 9h18M3 15h18",
      "Jarvis pulls team updates into your morning brief.",
    ],
    [
      "Jobber",
      icons.stack,
      "Jarvis uses job details to prepare customer updates and follow-ups.",
    ],
  ];
  apps.forEach(([name, path, desc], i) => {
    icons["app" + i] = path;
    button("#network", "", icon("app" + i) + name, () => {
      select("#network button", i);
      $("#integration").textContent = desc;
    });
  });
  $("#network button").click();
  for (let i = 0; i < 92; i++) {
    let f = i / 91,
      path = "";
    for (let x = 0; x <= 1440; x += 8) {
      let u = x / 1440,
        y =
          114 +
          47 * Math.sin(8 * u + f * 2.6) +
          32 * Math.sin(15 * u - f * 3) +
          45 * (f - 0.5);
      path += (x ? "L" : "M") + x + " " + y.toFixed(1);
    }
    $("#silk").insertAdjacentHTML(
      "beforeend",
      '<path d="' +
        path +
        '" stroke="hsl(' +
        (252 + 28 * f) +
        " 100% " +
        (60 + 25 * f) +
        '%)" opacity="' +
        (0.14 + 0.52 * Math.pow(Math.sin(10 * f), 4)) +
        '"/>',
    );
  }
  const tracks = [a, $("#ava")],
    levels = [
      [
        21, 22, 20, 8, 20, 18, 16, 19, 17, 15, 5, 2, 19, 18, 13, 23, 20, 20, 16,
        17, 20, 19, 17, 18, 14, 18, 11, 18, 19, 10, 19, 15, 3, 2, 9, 22, 9, 20,
        19, 17, 20, 16, 16, 15, 18, 18, 16, 19, 16, 19, 17, 19, 16, 12, 19, 5,
        2, 16, 24, 18, 19, 19, 13, 21, 18, 19, 14, 14, 18, 21, 19, 18, 11, 19,
        9, 12, 23, 18, 17, 11, 19, 9, 2, 2, 21, 21, 16, 13, 12, 3,
      ],
      [
        21, 24, 12, 2, 9, 18, 22, 21, 12, 12, 7, 2, 2, 21, 3, 13, 22, 21, 15,
        14, 18, 18, 14, 20, 16, 10, 13, 11, 17, 11, 11, 5, 2, 2, 19, 14, 2, 22,
        20, 14, 21, 11, 12, 12, 15, 7, 22, 12, 21, 13, 18, 11, 13, 12, 14, 5, 2,
        2, 21, 18, 8, 23, 23, 20, 16, 20, 19, 11, 9, 16, 19, 21, 15, 13, 11, 7,
        2, 18, 15, 21, 10, 11, 9, 3, 2, 16, 19, 13, 12, 4,
      ],
    ];
  tracks.forEach((audio, i) => {
    let name = ["Jarvis", "Ava"][i],
      b = button(
        "#players",
        "player",
        '<span class="play"></span><span class="name">' +
          name +
          '</span><svg class="bars" aria-hidden="true" viewBox="0 0 360 54" preserveAspectRatio="none">' +
          levels[i]
            .map(
              (v, j) =>
                '<path d="M' +
                (2 + j * 4) +
                " " +
                (27 - v) +
                "v" +
                2 * v +
                '" stroke-width="2"/>',
            )
            .join("") +
          '</svg><span class="duration"></span>',
        async () => {
          if (!audio.paused) return audio.pause();
          try {
            await audio.play();
          } catch {
            b.querySelector(".duration").textContent = "Retry";
          }
        },
      );
    function update() {
      let f = audio.currentTime / (audio.duration || 1);
      b.querySelector(".play").innerHTML = icon(
        audio.paused ? "play" : "pause",
      );
      b.setAttribute(
        "aria-label",
        (audio.paused ? "Play " : "Pause ") + name + " sample",
      );
      b.querySelector(".duration").textContent =
        "0:" +
        String(
          Math.floor(audio.currentTime || audio.duration || [16, 20][i]),
        ).padStart(2, "0");
      b.querySelectorAll('path[d^="M"]').forEach((p, j) => {
        if (p.closest(".bars"))
          p.style.stroke = (j - 1) / 90 < f ? "#f7eeff" : "#a575ec";
      });
    }
    audio.addEventListener("play", () => tracks[1 - i].pause());
    for (let ev of ["play", "pause", "ended", "timeupdate", "loadedmetadata"])
      audio.addEventListener(ev, update);
    update();
  });
  const form = $("#handoff"),
    phone = form.elements.phoneNumber;
  const submit = $("#handoff button"),
    result = $("#sent"),
    interest = form.elements.interest;
  const query = new URLSearchParams(location.search);
  const legacy = {
    assistant: "assistant",
    "back-office": "team",
    workflows: "chief",
  };
  const requested = query.get("hire") || legacy[query.get("pillar")];
  const labels = {
    assistant: "Assistant",
    chief: "Chief of staff",
    team: "Management team",
  };
  if (Object.hasOwn(labels, requested)) interest.value = labels[requested];
  else
    document.addEventListener("click", (event) => {
      const role = event.target.closest(".choice");
      if (role) interest.value = labels[role.id];
      const opener = event.target.closest(".role");
      if (opener) interest.value = opener.querySelector("b").textContent;
    });
  let sending = false;
  function sync() {
    const call = form.elements.reply.value === "call";
    $("#phone").hidden = !call;
    phone.required = call;
    phone.disabled = !call;
    submit.textContent = sending
      ? "Sending…"
      : call
        ? "Request a call →"
        : "Request an email →";
  }
  form.addEventListener("input", () => {
    if (!sending) result.textContent = "";
    sync();
  });
  window.addEventListener("pageshow", sync);
  sync();
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending || !form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form));
    if (data.reply === "email") data.phoneNumber = "";
    sending = true;
    submit.disabled = true;
    result.textContent = "";
    sync();
    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (response.status === 429) {
        result.textContent =
          "Please wait a few minutes before trying again, or email team@getoios.com.";
        return;
      }
      if (!response.ok || (await response.json()).success !== true)
        throw Error("Unconfirmed request");
      form.reset();
      result.textContent =
        data.reply === "email"
          ? "Your request is in. Omnia will email you."
          : "Your request is in. Omnia will call you.";
    } catch {
      result.textContent =
        "We couldn’t confirm your request. Please try again or email team@getoios.com.";
    } finally {
      sending = false;
      submit.disabled = false;
      sync();
      result.focus();
    }
  });
})();

const spark = $(".wire path").cloneNode();
spark.setAttribute("class", "spark");
$(".wire").append(spark);
function motionState() {
  document.body.classList.toggle("still", !moving);
}
motionState();
m.addEventListener("click", motionState);

(() => {
  const net = $("#network"),
    wire = $(".wire"),
    hub = $(".hub"),
    buttons = [...net.querySelectorAll("button")];
  let orb = new Image();
  orb.alt = "";
  orb.src = $("img.core").src;
  hub.prepend(orb);
  hub.setAttribute("aria-hidden", "true");
  const logos = [
    '<path d="M2 4h2l8 6 8-6h2a2 2 0 012 2v13a1 1 0 01-1 1h-4V10l-7 5.3L5 10v10H1a1 1 0 01-1-1V6a2 2 0 012-2"/>',
    '<circle cx="12" cy="12" r="11.6"/><path fill="none" stroke="#16121e" stroke-width="1.55" d="M10 18V9H8a3 3 0 000 6h.4M14 6v9h2a3 3 0 000-6h-.4"/>',
    '<path fill-rule="evenodd" d="M2 2h20v15l-5 5H2zm4 4v12h12V6z"/><text x="12" y="15.3" text-anchor="middle" font-size="10" font-weight="bold">31</text>',
    '<path d="M18 2.5v4.9c-1.8-1-3.8-1.5-5.6-1.5-1.5 0-2.3.5-2.3 1.4 0 2.5 8.8 1.5 8.8 8 0 4.4-3.5 6.8-8.2 6.8-2.3 0-4.5-.5-6.2-1.3v-5.1c1.9 1.2 4.4 1.9 6.2 1.9 1.6 0 2.6-.5 2.6-1.5 0-2.8-8.7-1.7-8.7-8C4.6 4 7.8 1.6 12.5 1.6c2 0 3.8.3 5.5.9"/>',
    [0, 90, 180, 270]
      .map(
        (r) =>
          '<g transform="rotate(' +
          r +
          ' 12 12)"><rect x="1" y="7" width="10" height="4.5" rx="2.25"/><path d="M11 6H8.75A2.25 2.25 0 1111 3.75Z"/></g>',
      )
      .join(""),
    '<path d="M14 2h6l-3.6 13.5c-1.1 4.2-3.7 6.4-8.1 6.4-2.6 0-4.7-1-6.1-3.1l4-3.4c.7 1 1.4 1.5 2.4 1.5 1.2 0 1.9-.8 2.3-2.4zM3 6h7L9 9H2z"/>',
  ];
  wire.innerHTML = buttons
    .map((b, i) => {
      b.querySelector("svg").innerHTML = logos[i];
      let y = 34 + 88 * Math.floor(i / 2),
        path =
          "M200 " +
          y +
          " C302 " +
          y +
          " 285 " +
          (122 + (y - 122) * 0.32) +
          " 400 " +
          (122 + (y - 122) * 0.32);
      return (
        "<g " +
        (i % 2 ? 'transform="translate(800 0) scale(-1 1)"' : "") +
        ">" +
        ["rail", "", "beam", "beam pin"]
          .map(
            (cls, j) =>
              '<path class="' +
              cls +
              '" pathLength="100" d="' +
              path +
              '" transform="translate(0 ' +
              (j ? 0 : y > 122 ? 5 : -5) +
              ')" style="animation-delay:-' +
              i * 0.47 +
              's"/>',
          )
          .join("") +
        "</g>"
      );
    })
    .join("");
  function light() {
    buttons.forEach((b, i) =>
      wire.children[i].classList.toggle(
        "on",
        b.getAttribute("aria-pressed") === "true",
      ),
    );
  }
  net.addEventListener("click", light);
  light();
  function pause() {
    net
      .querySelectorAll(".hub,.hub img,.beam")
      .forEach((e) => e.classList.toggle("paused", !moving));
  }
  m.addEventListener("click", pause);
  pause();
})();

(() => {
  const rule = $("#rule"),
    frame = document.createElement("div"),
    art = document.createElement("canvas");
  frame.className = "approvalFrame";
  art.setAttribute("aria-hidden", "true");
  frame.append($("#rule .wrap"), art);
  rule.prepend(frame);
  const ctx = art.getContext("2d"),
    net = $("#network"),
    nodes = [...net.querySelectorAll("button")],
    wires = [...net.querySelectorAll(".wire g")],
    steps = [...document.querySelectorAll("#steps li")];
  steps
    .slice(0, -1)
    .forEach((e) =>
      e.insertAdjacentHTML(
        "beforeend",
        '<span class="track" aria-hidden="true"><i></i></span>',
      ),
    );
  const clamp = (v) => Math.max(0, Math.min(1, v)),
    ease = (v) => {
      v = clamp(v);
      return v * v * (3 - 2 * v);
    },
    mix = (a, b, t) => a + (b - a) * t,
    pi = Math.PI;
  let prev = "",
    queued = false;
  function draw(progress) {
    const w = art.clientWidth,
      h = art.clientHeight,
      dpr = Math.min(2, devicePixelRatio),
      key = [w, h, dpr, progress.toFixed(4)].join("/");
    if (key === prev) return;
    prev = key;
    if (
      art.width !== Math.round(w * dpr) ||
      art.height !== Math.round(h * dpr)
    ) {
      art.width = Math.round(w * dpr);
      art.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, (w * dpr) / 2, h * dpr * 0.513);
    ctx.clearRect(-w, -h, w * 2, h * 2);
    const r = Math.min(h * 0.345, w * 0.22),
      p = progress;
    const light = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 1.55);
    light.addColorStop(0, "rgba(99,39,195," + (0.06 + 0.15 * p) + ")");
    light.addColorStop(1, "rgba(75,30,145,0)");
    ctx.fillStyle = light;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.globalCompositeOperation = "lighter";
    // Each strand keeps its identity as the outer threads close and the inner threads sign the check.
    for (let j = 0; j < 120; j++) {
      const f = j / 119,
        mid = j >= 48 && j < 72,
        side = j < 48 ? -1 : 1,
        k = mid ? (j - 48) / 23 : j < 48 ? j / 47 : (j - 72) / 47;
      const t = ease((p - 0.12 * Math.sin(pi * f) ** 2) / 0.88),
        bend = Math.sin(pi * t);
      const rad = r * (0.92 + 0.13 * k + 0.023 * Math.sin(k * 12)),
        alpha = 0.15 + 0.38 * Math.pow(Math.cos(f * 17), 6);
      ctx.beginPath();
      for (let n = 0; n <= 180; n++) {
        let u = n / 180,
          v = u * 2 - 1,
          ang = u * pi;
        let x0 = v * w * 0.54,
          y0 =
            r *
            (0.38 * Math.sin(10 * u + 3 * f + 1.6 * p) +
              0.33 * Math.sin(16 * u - 5 * f - 2 * p) +
              0.55 * (f - 0.5));
        let x1 = -Math.cos(ang) * rad,
          y1 = side * Math.sin(ang) * rad;
        if (mid) {
          let corner = 0.39;
          x1 = r * (v * 0.45 + 0.012 * (k - 0.5));
          y1 =
            r *
            ((u < corner
              ? mix(-0.015, 0.32, u / corner)
              : mix(0.32, -0.34, (u - corner) / (1 - corner))) +
              0.105 * (k - 0.5));
        }
        let x = mix(x0, x1, t),
          y = mix(y0, y1, t) + bend * r * 0.28 * Math.sin(ang * 2 + f * 4);
        if (n === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle =
        "hsla(" +
        (252 + 29 * f) +
        ",100%," +
        (mid ? 75 + 9 * t : 67) +
        "%," +
        alpha +
        ")";
      ctx.lineWidth = mid ? 1.05 : 0.68;
      ctx.stroke();
    }
    // Faint instrument markings resolve around the completed seal.
    ctx.globalAlpha = ease((p - 0.58) / 0.36);
    for (let i = 0; i < 120; i++) {
      let a = (i * pi) / 60 + p * 0.23;
      ctx.rotate(a);
      ctx.fillStyle = i % 10 ? "#694197" : "#dfc6ff";
      ctx.fillRect(r * 1.16, 0, r * (i % 10 ? 0.023 : 0.073), 1);
      ctx.rotate(-a);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }
  const replay = document.createElement("button");
  replay.type = "button";
  replay.className = "minor";
  replay.textContent = "↻  Replay animation";
  replay.style.cssText = "display:block;margin:0 auto;color:#d7bdff";
  frame.append(replay);
  const timelines = new Map();
  let lastY = scrollY,
    lastTime = 0;
  replay.onclick = () => {
    timelines.delete(art);
    schedule();
  };
  function play(key, raw, visible, duration, dt, dy) {
    if (!moving) {
      timelines.delete(key);
      return 1;
    }
    if (!visible) {
      timelines.delete(key);
      return raw >= 0.99 ? 1 : 0;
    }
    let state = timelines.get(key);
    if (!state) {
      state = { p: 0, raw, wait: 0 };
      timelines.set(key, state);
    }
    const delta = raw - state.raw;
    state.raw = raw;
    if (dy !== 0 && Math.abs(delta) > 0.00001) {
      state.p = clamp(state.p + delta);
      state.wait = dy < 0 ? 650 : 90;
    }
    state.wait = Math.max(0, state.wait - dt);
    if (!state.wait) state.p = Math.min(1, state.p + dt / duration);
    if (state.p < 1) schedule();
    return state.p;
  }
  function update() {
    queued = false;
    const now = performance.now(),
      dt = Math.min(65, now - lastTime),
      dy = scrollY - lastY,
      H = innerHeight;
    lastY = scrollY;
    lastTime = now;
    replay.hidden = !moving;
    replay.style.display = moving ? "block" : "none";
    const b = net.getBoundingClientRect();
    let enter = play(
      net,
      clamp((H - b.top) / (b.height + 0.06 * H)),
      b.top < H - 0.12 * b.height && b.bottom > 0,
      1750,
      dt,
      dy,
    );
    net.style.setProperty("--scale", 0.76 + 0.24 * ease(enter * 1.55));
    nodes.forEach((el, i) => {
      let row = Math.floor(i / 2),
        v = ease((enter - row * 0.19) / 0.55);
      el.style.setProperty(
        "--slide",
        (i % 2 ? 1 : -1) * (1 - v) * Math.min(42, innerWidth * 0.035) + "px",
      );
      el.style.setProperty("--alpha", 0.48 + 0.52 * v);
      wires[i].style.setProperty(
        "--cut",
        50 * (1 - ease((v - 0.13) / 0.86)) + "%",
      );
    });
    const box = rule.getBoundingClientRect(),
      hold = box.height - frame.offsetHeight > 50,
      ar = art.getBoundingClientRect();
    const raw = hold
      ? clamp((H * 0.32 - box.top) / (H * 0.6))
      : clamp((H * 0.78 - ar.top) / (H * 0.35));
    const p = play(
      art,
      raw,
      ar.top < H - 0.28 * ar.height && ar.bottom > 0,
      3350,
      dt,
      dy,
    );
    rule.style.setProperty("--sc-p", p);
    draw(p);
    const sr = $("#steps").getBoundingClientRect();
    const q = play(
      steps,
      clamp((H * 0.72 - sr.top) / sr.height),
      sr.top < H - 70 && sr.bottom > 0,
      3200,
      dt,
      dy,
    );
    steps.forEach((el, i) => {
      let progress = q * steps.length - i;
      el.classList.toggle("lit", progress >= 0);
      el.style.setProperty("--fill", clamp(progress));
      el.style.setProperty("--offset", (1 - ease(progress + 0.4)) * 14 + "px");
    });
  }
  function schedule() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  }
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  addEventListener("pageshow", schedule);
  m.addEventListener("click", schedule);
  new ResizeObserver(schedule).observe(document.body);
  update();
})();

(() => {
  const moved = {
    day: "today",
    pm: "today",
    night: "chief",
    work: "assistant",
    install: "setup",
  };
  function follow() {
    const key = location.hash.slice(1);
    if (Object.hasOwn(moved, key)) {
      location.replace("#" + moved[key]);
      return;
    }
    if (key === "sent") {
      $("#sent").textContent = "Your request is in. Omnia will be in touch.";
    }
  }
  follow();
  addEventListener("hashchange", follow);
  document.documentElement.dataset.ready = "true";
})();
