const $=id=>document.getElementById(id),te=new TextEncoder(),td=new TextDecoder("utf-8",{fatal:true});
const hex=b=>[...b].map(x=>x.toString(16).padStart(2,"0")).join("");
const unhex=s=>{s=s.replace(/\s+/g,"");if(!s||s.length%2||/[^0-9a-f]/i.test(s))throw new Error("Enter valid hex (0-9, a-f) with an even number of characters.");return Uint8Array.from(s.match(/../g),h=>parseInt(h,16))};
const xor=(a,b)=>{if(a.length!==b.length)throw new Error("The key must be exactly as long as the message.");return a.map((v,i)=>v^b[i])};
const rand=n=>crypto.getRandomValues(new Uint8Array(n));
const row=(cls,label,bytes)=>`<div class="trow ${cls}"><span class="lab">${label}</span><div class="strip">${[...bytes].map(b=>`<div class="byte">${b.toString(2).padStart(8,"0").split("").map(x=>`<i class="hole ${x==="1"?"on":""}"></i>`).join("")}</div>`).join("")}</div></div>`;
let tk=null;
function tape(newKey){
  const p=te.encode($("tapeIn").value||" ").slice(0,8);
  if(newKey||!tk||tk.length!==p.length)tk=rand(p.length);
  const c=xor(p,tk);
  $("tape").innerHTML=row("rp","Plaintext P",p)+row("rk","Key K (random)",tk)+row("rc","Ciphertext C = P XOR K",c);
  $("tapeHex").textContent="Ciphertext (hex): "+hex(c);
}
$("tapeIn").addEventListener("input",()=>tape(false));$("newKey").addEventListener("click",()=>tape(true));tape(true);
const show=(id,t,bad)=>{const e=$(id);e.textContent=t;e.className=(e.dataset.base||"")+(bad?" err":"")};
$("encBtn").onclick=()=>{try{const m=te.encode($("encIn").value);if(!m.length)throw new Error("Message cannot be empty.");const k=rand(m.length);$("encC").value=hex(xor(m,k));$("encK").value=hex(k);show("encMsg","Keep the key secret and use it only once.")}catch(e){show("encMsg",e.message,1)}};
$("decBtn").onclick=()=>{try{show("decOut","Decrypted message: "+td.decode(xor(unhex($("decC").value),unhex($("decK").value))))}catch(e){show("decOut",e instanceof TypeError?"Wrong key: the result is not readable text.":e.message,1)}};
$("reuseBtn").onclick=()=>{try{const a=te.encode($("m1").value),b=te.encode($("m2").value);if(!a.length||a.length!==b.length)throw new Error("Use two messages with the same length.");const k=rand(a.length),c1=xor(a,k),c2=xor(b,k),l=xor(c1,c2),r=xor(a,b);
 show("reuseOut",`C1 XOR C2 = ${hex(l)}\nP1 XOR P2 = ${hex(r)}\nEqual: ${hex(l)===hex(r)}. The key cancelled out, so the attacker learns how the two messages relate.`)}catch(e){show("reuseOut",e.message,1)}};
(()=>{const C=0xFD;$("cand").innerHTML=["H","A","Z","7"].map(ch=>{const p=ch.charCodeAt(0),k=C^p,b=n=>n.toString(2).padStart(8,"0");return`<tr><td>${ch}</td><td class="hex">${b(p)}</td><td class="hex">${b(k)}</td></tr>`}).join("")})();
$("copyBtn").onclick=async()=>{try{await navigator.clipboard.writeText($("code").textContent);$("copyBtn").textContent="Copied"}catch{$("copyBtn").textContent="Select the code and copy it"}};

/* ===== Motion that carries meaning ===== */
(()=>{
  // scroll progress + which section you are in
  const bar=document.createElement("div");bar.id="prog";document.body.prepend(bar);
  const links=[...document.querySelectorAll("nav a[href^='#']")],secs=links.map(a=>document.querySelector(a.getAttribute("href")));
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
