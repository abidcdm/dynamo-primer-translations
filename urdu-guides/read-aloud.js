/* Urdu Guides Read Aloud — browser speechSynthesis, no plugin | #abidcdm
   Reads the selected text, or the whole page (title + main content).
   Urdu sentences use an Urdu voice when the browser has one (ur-PK),
   English sentences use an English voice. */
(function(){
"use strict";
if(!("speechSynthesis" in window))return;
var synth=window.speechSynthesis;
var css=".ug-ra{max-width:960px;margin:10px auto 4px;padding:0 20px;font-family:inherit}"
+".ug-ra-box{background:linear-gradient(135deg,#061d3d,#1266c5);border:3px solid #c9a227;border-radius:22px;padding:.8rem 1.2rem;box-shadow:0 14px 34px rgba(7,47,95,.30);color:#fff}"
+".ug-ra-row{display:flex;gap:.55rem;flex-wrap:wrap;align-items:center}"
+".ug-ra button{background:#c9a227;color:#071f3d;border:none;border-radius:999px;padding:.45rem 1.3rem;font-size:1.02rem;font-weight:700;font-family:inherit;cursor:pointer;line-height:1.8}"
+".ug-ra button:hover{background:#ffe9a8}"
+".ug-ra button:disabled{opacity:.45;cursor:default}"
+".ug-ra select{border:2px solid #93c5fd;border-radius:999px;padding:.4rem .8rem;font-size:.98rem;font-family:inherit;color:#0b2f5e;background:#fff;line-height:1.8}"
+".ug-ra label{font-weight:700;color:#ffe9a8;line-height:1.9}"
+".ug-ra-status{color:#bfdbfe;font-size:.88rem;margin-top:.35rem;line-height:1.9}"
+".ug-ra-reading{background:#fff3c4!important;border-radius:8px;box-shadow:0 0 0 3px #c9a227}"
+"@media(max-width:640px){.ug-ra{padding:0 12px}.ug-ra button{flex:1 1 auto}}";
var style=document.createElement("style");style.textContent=css;document.head.appendChild(style);
var wrap=document.createElement("div");wrap.className="ug-ra";wrap.setAttribute("dir","rtl");
wrap.innerHTML='<div class="ug-ra-box"><div class="ug-ra-row">'
+'<button type="button" id="ug-ra-play">🔊 سنیں — Read Aloud</button>'
+'<button type="button" id="ug-ra-stop" disabled>⏹ بند کریں</button>'
+'<label for="ug-ra-rate">رفتار</label>'
+'<select id="ug-ra-rate"><option value="0.75">آہستہ</option>'
+'<option value="0.9" selected>عام</option><option value="1.1">تیز</option></select>'
+'</div><div class="ug-ra-status" id="ug-ra-status">پورا صفحہ سنیں، یا پہلے کوئی متن منتخب (select) کر کے سنیں — کوئی plugin درکار نہیں، آواز آپ کے browser کی ہے۔</div></div>';
var main=document.querySelector("main");
if(main&&main.parentNode)main.parentNode.insertBefore(wrap,main);
else document.body.insertBefore(wrap,document.body.firstChild);
var playBtn=wrap.querySelector("#ug-ra-play"),stopBtn=wrap.querySelector("#ug-ra-stop"),
    rateSel=wrap.querySelector("#ug-ra-rate"),status=wrap.querySelector("#ug-ra-status");
var queue=[],idx=0,playing=false,paused=false,currentEl=null,keepAlive=null;

function pickVoice(lang){
  var voices=synth.getVoices()||[];
  var pref=lang==="ur"?["ur-pk","ur","ar-pk","ar","hi-in","hi"]:["en-us","en-gb","en"];
  for(var i=0;i<pref.length;i++){
    for(var j=0;j<voices.length;j++){
      if((voices[j].lang||"").toLowerCase().replace("_","-").indexOf(pref[i])===0)return voices[j];
    }
  }
  return null;
}
function hasUrduVoice(){
  return (synth.getVoices()||[]).some(function(v){
    return (v.lang||"").toLowerCase().indexOf("ur")===0;});
}
function noteVoices(){
  if(!playing&&!hasUrduVoice()&&(synth.getVoices()||[]).length){
    status.textContent="نوٹ: اس browser میں اردو آواز نہیں ملی، اس لیے قریب ترین آواز استعمال ہوگی۔ Chrome/Edge میں اردو آواز عام طور پر موجود ہوتی ہے۔ پورا صفحہ سنیں یا متن منتخب کر کے سنیں۔";
  }
}
if(synth.onvoiceschanged!==undefined)synth.onvoiceschanged=noteVoices;
noteVoices();

/* Split a block of text into speakable chunks, tagging Urdu vs English. */
function chunksOf(text){
  var clean=String(text||"").replace(/\s+/g," ").trim();
  if(!clean)return[];
  var sentences=clean.match(/[^۔.!؟?؛;\n]+[۔.!؟?؛;]?/g)||[clean],out=[];
  sentences.forEach(function(s){
    s=s.trim();if(!s)return;
    while(s.length>200){
      var cut=s.lastIndexOf(" ",200);if(cut<80)cut=200;
      out.push(s.slice(0,cut).trim());s=s.slice(cut).trim();
    }
    if(s)out.push(s);
  });
  return out.map(function(t){
    var urdu=(t.match(/[\u0600-\u06FF]/g)||[]).length;
    var latin=(t.match(/[A-Za-z]/g)||[]).length;
    return{text:t,lang:urdu>=latin?"ur":"en"};
  });
}
/* Collect readable blocks: title + headings/paragraphs/lists/table cells in <main>.
   Skips code, navigation, search box and this player. */
function collect(){
  var sel=window.getSelection&&String(window.getSelection()).trim();
  if(sel)return chunksOf(sel).map(function(c){return{text:c.text,lang:c.lang,el:null};});
  var items=[],seen=new Set();
  var title=document.querySelector("h1");
  if(title)chunksOf(title.textContent).forEach(function(c){
    items.push({text:c.text,lang:c.lang,el:title});});
  var root=main||document.body;
  var blocks=root.querySelectorAll("h2,h3,h4,p,li,td,th,figcaption");
  blocks.forEach(function(el){
    if(el.closest(".ug-search,.ug-ra,pre,code,script,style"))return;
    if(el.querySelector("p,li,td,th"))return; /* parent block; children read instead */
    var text=(el.innerText||el.textContent||"").trim();
    if(!text||seen.has(el))return;seen.add(el);
    chunksOf(text).forEach(function(c){items.push({text:c.text,lang:c.lang,el:el});});
  });
  return items;
}
function highlight(el){
  if(currentEl)currentEl.classList.remove("ug-ra-reading");
  currentEl=el||null;
  if(currentEl){
    currentEl.classList.add("ug-ra-reading");
    currentEl.scrollIntoView({block:"center",behavior:"smooth"});
  }
}
function finish(msg){
  playing=false;paused=false;queue=[];idx=0;highlight(null);
  if(keepAlive){clearInterval(keepAlive);keepAlive=null;}
  playBtn.textContent="🔊 سنیں — Read Aloud";stopBtn.disabled=true;
  status.textContent=msg||"مکمل ہو گیا۔ دوبارہ سننے کے لیے سنیں دبائیں۔";
}
function speakNext(){
  if(idx>=queue.length){finish();return;}
  var item=queue[idx];
  var u=new SpeechSynthesisUtterance(item.text);
  u.lang=item.lang==="ur"?"ur-PK":"en-US";
  var voice=pickVoice(item.lang);if(voice)u.voice=voice;
  u.rate=parseFloat(rateSel.value)||0.9;
  highlight(item.el);
  status.textContent="سنایا جا رہا ہے… ("+(idx+1)+" / "+queue.length+")";
  u.onend=function(){if(playing&&!paused){idx++;speakNext();}};
  u.onerror=function(e){
    if(e.error==="canceled"||e.error==="interrupted")return;
    if(playing&&!paused){idx++;speakNext();}
  };
  synth.speak(u);
}
playBtn.addEventListener("click",function(){
  if(playing&&!paused){ /* pause */
    paused=true;synth.pause();
    playBtn.textContent="▶ جاری رکھیں";
    status.textContent="روکا گیا ہے۔ جاری رکھنے کے لیے بٹن دبائیں۔";
    return;
  }
  if(playing&&paused){ /* resume */
    paused=false;synth.resume();
    playBtn.textContent="⏸ روکیں";
    status.textContent="سنایا جا رہا ہے… ("+(idx+1)+" / "+queue.length+")";
    return;
  }
  queue=collect();idx=0;
  if(!queue.length){status.textContent="پڑھنے کے لیے متن نہیں ملا۔";return;}
  synth.cancel();
  playing=true;paused=false;
  playBtn.textContent="⏸ روکیں";stopBtn.disabled=false;
  /* Chrome sometimes stalls long speech; nudge it while playing. */
  keepAlive=setInterval(function(){
    if(playing&&!paused&&synth.speaking&&!synth.paused){synth.pause();synth.resume();}
  },10000);
  speakNext();
});
stopBtn.addEventListener("click",function(){
  synth.cancel();finish("بند کر دیا گیا۔");
});
window.addEventListener("beforeunload",function(){synth.cancel();});
})();
