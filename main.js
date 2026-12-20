const $=id=>document.getElementById(id),te=new TextEncoder(),td=new TextDecoder("utf-8",{fatal:true});
const hex=b=>[...b].map(x=>x.toString(16).padStart(2,"0")).join("");
const unhex=s=>{s=s.replace(/\s+/g,"");if(!s||s.length%2||/[^0-9a-f]/i.test(s))throw new Error("Enter valid hex (0-9, a-f) with an even number of characters.");return Uint8Array.from(s.match(/../g),h=>parseInt(h,16))};
const xor=(a,b)=>{if(a.length!==b.length)throw new Error("The key must be exactly as long as the message.");return a.map((v,i)=>v^b[i])};
const rand=n=>crypto.getRandomValues(new Uint8Array(n));
function tape(){
 const p=te.encode($("tapeIn").value), k=rand(p.length), c=xor(p,k);
 $("count").textContent=p.length+" bytes";
 $("tape").innerHTML=["Plaintext","Random key","Ciphertext"].map((name,i)=>'<div class="line"><b>'+name+'</b><div class="bits">'+[...[p,k,c][i]].map((v,n)=>'<div class="byte" style="--n:'+n+'" aria-label="'+v.toString(2).padStart(8,"0")+'">'+v.toString(2).padStart(8,"0").split("").map(x=>'<i class="v'+x+'"></i>').join("")+'</div>').join("")+'</div></div>').join("");
 $("tapeHex").textContent=p.length?"Ciphertext (hex)  "+hex(c):"Enter a message above.";
}
$("newKey").onclick=tape;$("tapeIn").oninput=tape;tape();
const show=(id,t,bad)=>{const e=$(id);e.textContent=t;e.className=(e.dataset.base||"")+(bad?" err":"")};
$("encBtn").onclick=()=>{try{const m=te.encode($("encIn").value);if(!m.length)throw new Error("Message cannot be empty.");const k=rand(m.length);$("encC").value=hex(xor(m,k));$("encK").value=hex(k);$("decK").value=hex(k);$("decC").value=hex(xor(m,k));$("decOut").textContent="";show("encMsg","Keep the key secret and use it only once.")}catch(e){show("encMsg",e.message,1)}};
$("decBtn").onclick=()=>{try{show("decOut","Decrypted message: "+td.decode(xor(unhex($("decC").value),unhex($("decK").value))))}catch(e){show("decOut",e instanceof TypeError?"Wrong key: the result is not readable text.":e.message,1)}};
(()=>{const C=0xFD;$("cand").innerHTML=["H","A","Z","7"].map(ch=>{const p=ch.charCodeAt(0),k=C^p,b=n=>n.toString(2).padStart(8,"0");return`<tr><td>${ch}</td><td class="hex">${b(p)}</td><td class="hex">${b(k)}</td></tr>`}).join("")})();
$("copyBtn").onclick=async()=>{try{await navigator.clipboard.writeText($("code").textContent);$("copyBtn").textContent="Copied"}catch{$("copyBtn").textContent="Select the code and copy it"}};

/* ===== Motion that carries meaning ===== */
(()=>{
  // scroll progress + which section you are in
  const bar=document.createElement("div");bar.id="prog";document.body.prepend(bar);
  const links=[...document.querySelectorAll("nav #links a[href^='#']")],secs=links.map(a=>document.querySelector(a.getAttribute("href")));
  const onScroll=()=>{
    const m=document.documentElement.scrollHeight-innerHeight;bar.style.transform=`scaleX(${m>0?scrollY/m:0})`;
    let cur=-1;secs.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<innerHeight*.4)cur=i});
    links.forEach((a,i)=>a.classList.toggle("on",i===cur));
  };
  addEventListener("scroll",onScroll,{passive:true});onScroll();
  // each section appears once, when you reach it
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.08});
  document.querySelectorAll("section>.wrap").forEach(el=>{el.classList.add("rv");io.observe(el)});
  // result feedback: green ring = worked, red shake = error
  document.addEventListener("click",e=>{
    const b=e.target.closest("button");if(!b)return;
    const r=b.getBoundingClientRect(),s=document.createElement("span");
    s.className="rip";s.style.left=e.clientX-r.left+"px";s.style.top=e.clientY-r.top+"px";b.appendChild(s);setTimeout(()=>s.remove(),650);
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
const sky=document.querySelector('canvas'),ctx=sky.getContext('2d');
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
if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){
 document.onpointermove=e=>document.querySelector('.lock').style.transform='rotate(-10deg) rotateY('+(e.clientX/innerWidth-.5)*26+'deg) rotateX('+(e.clientY/innerHeight-.5)*-16+'deg)';
}
