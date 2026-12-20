const $=id=>document.getElementById(id),te=new TextEncoder(),td=new TextDecoder("utf-8",{fatal:true});
const hex=b=>[...b].map(x=>x.toString(16).padStart(2,"0")).join("");
const unhex=s=>{s=s.replace(/\s+/g,"");if(!s||s.length%2||/[^0-9a-f]/i.test(s))throw new Error("Enter valid hex (0-9, a-f) with an even number of characters.");return Uint8Array.from(s.match(/../g),h=>parseInt(h,16))};
const xor=(a,b)=>{if(a.length!==b.length)throw new Error("The key must be exactly as long as the message.");return a.map((v,i)=>v^b[i])};
const rand=n=>crypto.getRandomValues(new Uint8Array(n));
function tape(){
 const p=te.encode($("tapeIn").value), k=rand(p.length), c=xor(p,k);
 $("count").textContent=p.length+(p.length===1?" byte":" bytes");
 $("tape").innerHTML=["Plaintext","Random key","Ciphertext"].map((name,i)=>'<div class="line"><b>'+name+'</b><div class="bits">'+[...[p,k,c][i]].map((v,n)=>'<div class="byte" style="--n:'+n+'" aria-label="'+v.toString(2).padStart(8,"0")+'">'+v.toString(2).padStart(8,"0").split("").map(x=>'<i class="v'+x+'"></i>').join("")+'</div>').join("")+'</div></div>').join("");
 $("tapeHex").textContent=p.length?"Ciphertext (hex)  "+hex(c):"Enter a message above.";
}
$("newKey").onclick=tape;$("tapeIn").oninput=tape;tape();
const show=(id,t,bad)=>{const e=$(id);e.textContent=t;e.className=(e.dataset.base||"")+(bad?" err":"")};
$("encBtn").onclick=()=>{try{const m=te.encode($("encIn").value);if(!m.length)throw new Error("Message cannot be empty.");const k=rand(m.length);$("encC").value=hex(xor(m,k));$("encK").value=hex(k);$("decK").value=hex(k);$("decC").value=hex(xor(m,k));$("decOut").textContent="";show("encMsg","Keep the key secret and use it only once.")}catch(e){show("encMsg",e.message,1)}};
$("decBtn").onclick=()=>{try{show("decOut",td.decode(xor(unhex($("decC").value),unhex($("decK").value))))}catch(e){show("decOut",e instanceof TypeError?"Wrong key: the result is not readable text.":e.message,1)}};
(()=>{const C=0xFD;$("cand").innerHTML=["H","A","Z","7"].map(ch=>{const p=ch.charCodeAt(0),k=C^p,b=n=>n.toString(2).padStart(8,"0");return`<tr><td>${ch}</td><td class="hex">${b(p)}</td><td class="hex">${b(k)}</td></tr>`}).join("")})();
$("copyBtn").onclick=async()=>{try{await navigator.clipboard.writeText($("code").textContent);$("copyBtn").textContent="Copied"}catch{$("copyBtn").textContent="Select the code and copy it"}};

/* ===== Motion that carries meaning ===== */
(()=>{
  // scroll progress + which section you are in
  const bar=document.createElement("div");bar.id="prog";document.body.prepend(bar);
  const links = [...document.querySelectorAll("nav #links a, nav .primary")];
  const sections = [...document.querySelectorAll("section")];
  const onScroll = () => {
    const m = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = "scaleX(" + (m > 0 ? scrollY/m : 0) + ")";
    const current = sections.filter(el => el.getBoundingClientRect().top < Math.max(120, innerHeight*.35)).pop();
    const active = scrollY >= m-2 ? "#team" : current ? "#" + current.id : "";
    for (const link of links) {
      const here = link.hash === active;
      link.classList.toggle("on",here);
      if (here) link.setAttribute("aria-current","location");
      else link.removeAttribute("aria-current");
    }
  };
  addEventListener("scroll",onScroll,{passive:true});onScroll();
  // each section appears once, when you reach it
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.08});
  document.querySelectorAll("section>.wrap").forEach(el=>{el.classList.add("rv");io.observe(el)});
  // result feedback: green ring = worked, red shake = error
  document.addEventListener("click",e=>{
    const b=e.target.closest("button");if(!b)return;
    const t=b.closest(".tool");if(!t)return;
    setTimeout(()=>{t.classList.remove("ok","bad");void t.offsetWidth;t.classList.add(t.querySelector(".err")?"bad":"ok")},0);
  });
})();
const menu=$('menu');
function toggle(open){$('links').classList.toggle('open',open);menu.setAttribute('aria-expanded',open);menu.textContent=open?'×':'☰'}
menu.onclick=()=>toggle(!$('links').classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){toggle(false);menu.focus()}});
document.querySelector('.check').onchange=()=>document.querySelector('progress').value=document.querySelectorAll(':checked').length;
const sky=document.querySelector('.sky canvas'),ctx=sky.getContext('2d');
function waves(){
 sky.width=1800;sky.height=1000;
 for(let j=0;j<3;j++)for(let i=0;i<105;i++){
 let a=i/105;
 ctx.beginPath();ctx.moveTo(-30,510+210*j+120*a);
 ctx.bezierCurveTo(700,1180-600*a,1170,50+880*a-120*j,1850,390+250*j-300*a);
 ctx.strokeStyle=['rgba(255,255,255,.48)','rgba(103,131,255,.13)','rgba(255,255,255,.52)'][j];ctx.lineWidth=1.5;ctx.stroke()
 }
}
waves();

// Clear previous results when their source text changes.
$("encIn").addEventListener("input", () => {
  if ($("decC").value === $("encC").value && $("decK").value === $("encK").value) {
    $("decC").value = $("decK").value = "";
    show("decOut", "");
  }
  $("encC").value = $("encK").value = "";
  show("encMsg", "");
});
for (const field of [$("decC"), $("decK")]) {
  field.addEventListener("input", () => show("decOut", ""));
}

// Give corresponding bytes a shared highlight without changing the demo.
(() => {
  const tapeBox = $("tape");
  let lit = [];
  function highlight(byte) {
    if (lit.includes(byte)) return;
    lit.forEach(el => el.classList.remove("lit"));
    lit = [];
    if (!byte) return;
    const pos = Array.prototype.indexOf.call(byte.parentElement.children, byte);
    lit = [...tapeBox.querySelectorAll(".bits")].map(row => row.children[pos]).filter(Boolean);
    lit.forEach(el => el.classList.add("lit"));
  }
  tapeBox.addEventListener("pointerover", e => highlight(e.target.closest(".byte")));
  tapeBox.addEventListener("pointerleave", () => highlight(null));
})();

// Decorative pointer effects, rendered locally and suspended while idle.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const art = document.querySelector(".art");
  const canvas = $("light-trail"), brush = canvas.getContext("2d");
  const layer = $("ripples");
  const points = [], stars = [];
  let frame = 0, lastSpark = 0, pending = null, popTimer, resetTimer;
  let lastUpdate = 0;
  const duration = 320;
  function fit() {
    const scale = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(innerWidth*scale);
    canvas.height = Math.round(innerHeight*scale);
    brush.setTransform(scale,0,0,scale,0,0);
  }
  function neutral() {
    art.style.removeProperty("--tx");
    art.style.removeProperty("--ty");
  }
  function stop() {
    finger=null;touchStream=false;touchMode=false;
    cancelAnimationFrame(frame);
    frame = 0;
    points.length = stars.length = 0;
    pending = null;
    brush.clearRect(0,0,innerWidth,innerHeight);
    layer.replaceChildren();
    neutral();
  }
  function star(x,y,size,color) {
    brush.fillStyle = color;
    brush.beginPath();
    brush.moveTo(x,y-size);
    brush.quadraticCurveTo(x,y,x+size,y);
    brush.quadraticCurveTo(x,y,x,y+size);
    brush.quadraticCurveTo(x,y,x-size,y);
    brush.quadraticCurveTo(x,y,x,y-size);
    brush.fill();
  }
  function draw(now) {
    frame = 0;
    brush.clearRect(0,0,innerWidth,innerHeight);
    if(touchMode) return drawFinger(now);
    if (pending) {
      const {x,y} = pending;
      pending = null;
      if (now-lastUpdate > 95) points.length = 0;
      const last = points.at(-1);
      const distance = last ? Math.hypot(x-last.x,y-last.y) : 0;
      if (distance > 175) points.length = 0;
      if (!last || distance > 1) {
        points.push({x,y,t:now});
        if (now-lastSpark > 42 && distance > 4) {
          stars.push({x,y,t:now,dx:Math.random()*34-17,dy:Math.random()*24-20,r:4+Math.random()*5});
          lastSpark = now;
        }
      }
      lastUpdate = now;
      if (art.getBoundingClientRect().bottom > 0) {
        art.style.setProperty("--tx", (2*x/innerWidth-1).toFixed(3));
        art.style.setProperty("--ty", (2*y/innerHeight-1).toFixed(3));
      }
    }
    while (points.length && now-points[0].t > duration) points.shift();
    while (stars.length && now-stars[0].t > 490) stars.shift();
    // Draw a soft halo, then taper the coloured ribbon and its white highlight.
    if (points.length) {
      const tip = points.at(-1);
      const glow = brush.createRadialGradient(tip.x,tip.y,0,tip.x,tip.y,65);
      glow.addColorStop(0,"#fff9");glow.addColorStop(.28,"#7eabff44");glow.addColorStop(1,"#9674fb00");
      brush.globalAlpha = Math.max(0,1-(now-tip.t)/duration);
      brush.fillStyle = glow;
      brush.fillRect(tip.x-65,tip.y-65,130,130);
      brush.lineCap = "round";
      for (const width of [13,4.4,1.5]) {
        for(let i=1;i<points.length;i++) {
          const a=points[i-1], b=points[i];
          const life = 1-(now-b.t)/duration;
          brush.globalAlpha = life*(width>5 ? .17 : .84);
          brush.lineWidth = Math.max(.25,width*life);
          brush.strokeStyle = width<2 ? "white" : "hsl("+(314-105*life)+",94%,69%)";
          brush.beginPath();
          brush.moveTo(a.x,a.y);
          brush.lineTo(b.x,b.y);
          brush.stroke();
        }
      }
    }
    for (const s of stars) {
      const u=(now-s.t)/490;
      const x=s.x+u*s.dx, y=s.y+u*s.dy, r=s.r*(1-u);
      brush.globalAlpha=Math.min(1,(1-u)*1.6);
      star(x,y,r*1.35,"#6f5bf5bb");
      star(x,y,r,"white");
    }
    brush.globalAlpha=1;
    if (points.length || stars.length) frame=requestAnimationFrame(draw);
  }
  function move(e) {
    if (reduce.matches || !e.isPrimary || e.pointerType==="touch" || e.buttons) return;
    if(finger)return;
    if(touchMode){touchMode=false;points.length=stars.length=0}
    pending={x:e.clientX,y:e.clientY};
    if (!frame) frame=requestAnimationFrame(draw);
  }
  function ripple(e) {
    if (reduce.matches || e.button !== 0 || !e.isPrimary || e.target.closest("textarea,input,output,pre")) return;
    const ring=document.createElement("div");
    ring.className="pulse";
    ring.style.left=e.clientX+"px";
    ring.style.top=e.clientY+"px";
    for(let n=0;n<8;n++) {
      const spark=document.createElement("i");
      spark.className="glint";
      const angle=Math.PI*n/4+.24;
      const distance=52+Math.random()*35;
      spark.style.setProperty("--x",Math.cos(angle)*distance+"px");
      spark.style.setProperty("--y",Math.sin(angle)*distance+"px");
      ring.appendChild(spark);
    }
    if(layer.childElementCount>=5) layer.firstChild.remove();
    layer.appendChild(ring);
    setTimeout(()=>ring.remove(),900);
    if (art.contains(e.target)) {
      art.classList.remove("pop");
      void art.offsetWidth;
      art.classList.add("pop");
      clearTimeout(popTimer);
      popTimer=setTimeout(()=>art.classList.remove("pop"),900);
      if (e.pointerType==="touch") {
        const rect=art.getBoundingClientRect();
        art.style.setProperty("--tx",2*(e.clientX-rect.left)/rect.width-1);
        art.style.setProperty("--ty",2*(e.clientY-rect.top)/rect.height-1);
        clearTimeout(resetTimer);
        resetTimer=setTimeout(neutral,580);
      }
    }
  }
  // Pointer events give low latency. Touch events continue through native page pans.
  const passive = {capture:true, passive:true};
  let finger=null, touchStream=false, lastScroll=0, lastDirect=0, touchMode=false;
  const touchLife=490;
  function beginContact(e,p) {
    if (reduce.matches || e.target.closest?.("input,textarea,output,pre,[contenteditable]")) return;
    if (!finger) {
      points.length=stars.length=0;
      pending=null;
      touchMode=true;
      lastSpark=0;
    }
    contact(p.clientX,p.clientY);
  }
  function contact(x,y,estimated=false) {
    const now=performance.now();
    if (!estimated) {lastScroll=scrollY;lastDirect=now}
    const prev=finger;
    finger={x,y,t:now};
    const d=prev?Math.hypot(x-prev.x,y-prev.y):0;
    if (!prev) points.push({...finger});
    else if(d>.25){
      const count=Math.min(32,Math.ceil(d/5));
      const dt=Math.min(140,now-prev.t);
      if(!points.length || now-prev.t>touchLife) points.push({...prev,t:now-dt});
      for(let i=1;i<=count;i++){
        const f=i/count;
        points.push({x:prev.x+(x-prev.x)*f,y:prev.y+(y-prev.y)*f,t:now-dt*(1-f)});
      }
      if(points.length>150)points.splice(0,points.length-150);
      if(now-lastSpark>30){
        const side=Math.random()<.5?-1:1;
        stars.push({x,y,t:now,dx:side*(14+Math.random()*21),dy:Math.random()*32-25,r:4+Math.random()*4});
        lastSpark=now;
      }
    }
    if (!frame) frame=requestAnimationFrame(draw);
  }
  function endContact(){
    if(finger){
      const now=performance.now();
      points.push({...finger,t:now});
      finger=null;
      if(!frame) frame=requestAnimationFrame(draw);
    }
    touchStream=false;
    clearTimeout(resetTimer);
    resetTimer=setTimeout(neutral,260);
  }
  addEventListener("pointerdown",e=>{
    if(e.pointerType==="touch" && e.isPrimary)beginContact(e,e);
  },passive);
  addEventListener("pointermove",e=>{
    if(finger && e.pointerType==="touch" && e.isPrimary)contact(e.clientX,e.clientY);
  },passive);
  for(const name of ["pointercancel","pointerup"])addEventListener(name,e=>{
    if(e.pointerType==="touch" && !touchStream)endContact();
  },passive);
  addEventListener("touchstart",e=>{
    if(e.touches.length!==1){endContact();return}
    touchStream=true;
    beginContact(e,e.touches[0]);
  },passive);
  addEventListener("touchmove",e=>{
    if(!finger || e.touches.length!==1)return;
    const p=e.touches[0];
    contact(p.clientX,p.clientY);
  },passive);
  for(const name of ["touchend","touchcancel","blur"])addEventListener(name,endContact,passive);
  // Bridge sparse samples only while the finger remains on screen.
  addEventListener("scroll",()=>{
    const dy=scrollY-lastScroll;
    lastScroll=scrollY;
    if(finger && performance.now()-lastDirect>38 && Math.abs(dy)<100)
      contact(finger.x,Math.max(0,Math.min(innerHeight,finger.y-dy)),true);
  },{passive:true});
  function drawFinger(now){
    while(points.length && now-points[0].t>touchLife)points.shift();
    while(stars.length && now-stars[0].t>600)stars.shift();
    const tip=finger || points[points.length-1];
    if(tip){
      const alpha=finger?1:Math.max(0,1-(now-tip.t)/touchLife);
      const radius=54+3*Math.sin(now/165);
      const g=brush.createRadialGradient(tip.x,tip.y,0,tip.x,tip.y,radius);
      g.addColorStop(0,"#ffffff");g.addColorStop(.33,"#7fecff99");
      g.addColorStop(.62,"#845bff55");g.addColorStop(1,"#945ffa00");
      brush.globalAlpha=Math.min(1,alpha);brush.fillStyle=g;
      brush.fillRect(tip.x-radius,tip.y-radius,2*radius,2*radius);
      brush.lineCap="round";
      for(const w of [19,7,2.4]){
        for(let i=1;i<points.length;i++){
          const a=points[i-1],b=points[i];
          const life=Math.min(1,1-(now-b.t)/touchLife);
          brush.globalAlpha=life*(w>10?.14:.95);
          brush.lineWidth=Math.max(.2,w*life);
          brush.strokeStyle=w<3?"#fff":'hsl('+(326-119*life)+',92%,61%)';
          brush.beginPath();brush.moveTo(a.x,a.y);brush.lineTo(b.x,b.y);brush.stroke();
        }
      }
      brush.globalAlpha=Math.min(1,alpha)*.85;
      brush.lineWidth=1.6;brush.strokeStyle="#fff";
      brush.beginPath();brush.arc(tip.x,tip.y,radius*.49,0,Math.PI*2);brush.stroke();
    }
    for(const s of stars){
      const u=Math.max(0,(now-s.t)/600);
      const x=s.x+s.dx*u,y=s.y+s.dy*u-12*u*u,r=s.r*(1-u);
      brush.globalAlpha=1-u*u;
      star(x,y,r*1.5,s.dx>0?"#ff73be":"#6555fa");star(x,y,r*.86,"white");
    }
    brush.globalAlpha=1;
    if(finger || points.length || stars.length)frame=requestAnimationFrame(draw);
    else touchMode=false;
  }
  fit();
  addEventListener("resize",fit,{passive:true});
  addEventListener("pointermove",move,{passive:true});
  addEventListener("pointerdown",ripple,{passive:true});
  document.documentElement.addEventListener("pointerleave",neutral);
  document.addEventListener("visibilitychange",stop);
  reduce.addEventListener("change",stop);
})();
