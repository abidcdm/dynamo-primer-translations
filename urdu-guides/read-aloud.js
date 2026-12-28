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
    rateSel=wrap.querySelector("#ug-ra-rate"),voiceSel=wrap.querySelector("#ug-ra-voice"),status=wrap.querySelector("#ug-ra-status");
var queue=[],idx=0,playing=false,paused=false,currentEl=null,keepAlive=null;

function normLang(v){return (v.lang||"").toLowerCase().replace(/_/g,"-");}
function urduVoices(){
  /* STRICT: Urdu voices only (ur-PK / ur / name says Urdu).
     NEVER fall back to Arabic (ar-*) or Hindi (hi-*) for Urdu text:
     an Arabic voice reading Urdu script sounds Arabic — that was the bug. */
  return (synth.getVoices()||[]).filter(function(v){
    var l=normLang(v);
    return l==="ur-pk"||l.indexOf("ur-")===0||l==="ur"||/urdu/i.test(v.name||"");
  }).sort(function(a,b){
    var score=function(v){var l=normLang(v);return l==="ur-pk"?0:(l.indexOf("ur")===0?1:2);};
    return score(a)-score(b);
  });
}
function pickVoice(lang){
  var voices=synth.getVoices()||[];
  if(lang==="ur"){
    var ur=urduVoices();
    if(voiceSel&&voiceSel.value){
      for(var i=0;i<ur.length;i++)if(ur[i].name===voiceSel.value)return ur[i];
    }
    return ur.length?ur[0]:null; /* null => no voice assigned, lang=ur-PK only */
  }
  var pref=["en-us","en-gb","en"];
  for(var i=0;i<pref.length;i++)
    for(var j=0;j<voices.length;j++)
      if(normLang(voices[j]).indexOf(pref[i])===0)return voices[j];
  return null;
}
function hasUrduVoice(){return urduVoices().length>0;}
function refreshVoiceList(){
  var ur=urduVoices(),keep=voiceSel.value;
  voiceSel.innerHTML="";
  if(!ur.length){
    var o=document.createElement("option");o.value="";
    o.textContent="اردو آواز نہیں ملی (ur-PK)";voiceSel.appendChild(o);return;
  }
  ur.forEach(function(v){
    var o=document.createElement("option");o.value=v.name;
    o.textContent=v.name+" ("+(v.lang||"ur-PK")+")";voiceSel.appendChild(o);
  });
  if(keep)voiceSel.value=keep;
}
function noteVoices(){
  refreshVoiceList();
  if(playing)return;
  if(hasUrduVoice()){
    var v=urduVoices()[0];
    status.textContent="اردو آواز: "+v.name+" ("+(v.lang||"ur-PK")+") — پورا صفحہ سنیں، یا پہلے کوئی متن منتخب (select) کر کے سنیں۔";
  }else if((synth.getVoices()||[]).length){
    status.textContent="نوٹ: اس browser میں اردو (ur-PK) آواز نہیں ملی، اس لیے عربی آواز استعمال نہیں کی جائے گی۔ بہتر اردو آواز کے لیے یہ صفحہ Microsoft Edge میں کھولیں، یا Windows Settings ← Speech میں Urdu voice شامل کر کے صفحہ دوبارہ لوڈ کریں۔";
  }
}
if(synth.onvoiceschanged!==undefined)synth.onvoiceschanged=noteVoices;
noteVoices();
/* Chrome loads voices asynchronously; wait briefly so an Urdu voice
   that exists is not missed (missing it made the browser pick Arabic). */
function ensureVoices(done){
  if((synth.getVoices()||[]).length){done();return;}
  var fired=false,timer=setTimeout(function(){if(!fired){fired=true;done();}},1500);
  var prev=synth.onvoiceschanged;
  synth.onvoiceschanged=function(){
    noteVoices();
    if((synth.getVoices()||[]).length&&!fired){fired=true;clearTimeout(timer);done();}
  };
}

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
  /* Force Urdu: lang is always ur-PK for Urdu text and the voice, when
     assigned, is an Urdu voice only — never Arabic. */
  u.lang=item.lang==="ur"?"ur-PK":"en-US";
  var voice=pickVoice(item.lang);if(voice)u.voice=voice;
  u.rate=parseFloat(rateSel.value)||0.9;
  highlight(item.el);
  status.textContent="سنایا جا رہا ہے… ("+(idx+1)+" / "+queue.length+")"+
    (item.lang==="ur"?(voice?" — اردو آواز: "+voice.name+" ("+(voice.lang||"ur-PK")+")"
                           :" — اردو آواز نہیں ملی، ur-PK لگا دیا ہے؛ عربی آواز استعمال نہیں ہو رہی"):"");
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
  status.textContent="اردو آواز تلاش کی جا رہی ہے…";
  ensureVoices(startSpeaking);
});
function startSpeaking(){
  synth.cancel();
  playing=true;paused=false;
  playBtn.textContent="⏸ روکیں";stopBtn.disabled=false;
  /* Chrome sometimes stalls long speech; nudge it while playing. */
  keepAlive=setInterval(function(){
    if(playing&&!paused&&synth.speaking&&!synth.paused){synth.pause();synth.resume();}
  },10000);
  speakNext();
}
stopBtn.addEventListener("click",function(){
  synth.cancel();finish("بند کر دیا گیا۔");
});
window.addEventListener("beforeunload",function(){synth.cancel();});
})();
