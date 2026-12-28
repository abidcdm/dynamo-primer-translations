/* Urdu Guides Search — English / Arabic / Urdu | #abidcdm */
(function(){
"use strict";
var script=document.currentScript;
var base=script&&script.src?script.src.replace(/[^/]*$/,""):"";
function norm(s){
  if(!s)return "";
  s=String(s).toLowerCase();
  s=s.replace(/[\u064B-\u065F\u0670\u0640]/g,"");           /* Arabic diacritics + tatweel */
  s=s.replace(/[\u200c\u200d\ufeff]/g," ");                  /* ZWNJ/ZWJ */
  s=s.replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ی").replace(/ي/g,"ی")
     .replace(/ك/g,"ک").replace(/ة/g,"ہ").replace(/ه/g,"ہ")
     .replace(/ؤ/g,"و").replace(/ئ/g,"ی").replace(/ء/g,"")
     .replace(/ۀ/g,"ہ").replace(/ۂ/g,"ہ");
  s=s.replace(/[۰-۹]/g,function(d){return "۰۱۲۳۴۵۶۷۸۹".indexOf(d);});
  s=s.replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d);});
  s=s.replace(/[^\p{L}\p{N}.#]+/gu," ");
  return s.replace(/\s+/g," ").trim();
}
/* Arabic word -> Urdu/English equivalents found in the guides */
var SYN={"تسليم":["handover","حوالے"],"معيار":["standard","معیار"],"نموذج":["model","ماڈل"],"اصول":["asset","assets"],"تصنيف":["classification","درجہ بندی","code"],"بيانات":["data","معلومات"],"مزامنة":["sync","ہم آہنگی"],"كمية":["مقدار","quantity"],"كميات":["مقدار","quantity"],"جدار":["دیوار","wall"],
"سطح":["رقبہ","area","surface"],"حجم":["حجم","volume"],"طول":["لمبائی","length"],
"نقطة":["نقطہ","point"],"خط":["لائن","line","curve"],"منحنى":["curve","لائن"],
"قائمة":["فہرست","list"],"جدول":["جدول","table","excel"],"ملف":["فائل","file"],
"رسم":["ڈرائنگ","drawing"],"طريق":["سڑک","alignment","road"],"جسر":["پل","bridge"],
"حساب":["حساب","math","calculate"],"سعر":["نرخ","rate","price"],"تكلفة":["لاگت","cost"],
"حديد":["سریا","rebar","steel"],"خرسانة":["کنکریٹ","concrete"],"غرفة":["کمرہ","room"],
"مستوى":["سطح","level"],"بيانات":["ڈیٹا","data"],"برمجة":["پروگرامنگ","programming"],
"تصميم":["ڈیزائن","design"],"نموذج":["ماڈل","model"],"مبنى":["عمارت","building"],
"مستشعر":["sensor","حساس"],"صيانة":["maintenance","دیکھ بھال"],"توأم":["twin","جڑواں"],
"رقمي":["digital","ڈیجیٹل"],"بحث":["تلاش","search"],"عقدة":["نوڈ","node"],
"معلمة":["parameter","پیرامیٹر"],"شجرة":["درخت","tree"],"شبكة":["mesh","جالی"]};
Object.keys(SYN).forEach(function(k){var nk=norm(k);if(nk!==k){SYN[nk]=SYN[k];delete SYN[k];}});
function expand(q){
  var terms=norm(q).split(" ").filter(Boolean),out=[];
  terms.forEach(function(t){
    var group=[t];
    if(SYN[t])SYN[t].forEach(function(x){group.push(norm(x));});
    out.push(group);
  });
  return out;
}
var css=".ug-search{max-width:960px;margin:14px auto 4px;padding:0 20px;font-family:inherit}"
+".ug-search-box{background:linear-gradient(135deg,#061d3d,#1266c5);border:3px solid #c9a227;border-radius:22px;padding:1rem 1.2rem;box-shadow:0 14px 34px rgba(7,47,95,.30);color:#fff}"
+".ug-search-box label{display:block;font-weight:700;color:#ffe9a8;margin-bottom:.45rem;line-height:1.9}"
+".ug-search-row{display:flex;gap:.55rem;flex-wrap:wrap}"
+".ug-search input{flex:1 1 240px;border:2px solid #93c5fd;border-radius:999px;padding:.5rem 1.1rem;font-size:1.05rem;font-family:inherit;line-height:1.8;color:#0b2f5e;background:#fff;min-width:0}"
+".ug-search input:focus{outline:3px solid #c9a227;border-color:#c9a227}"
+".ug-search button{background:#c9a227;color:#071f3d;border:none;border-radius:999px;padding:.5rem 1.5rem;font-size:1.02rem;font-weight:700;font-family:inherit;cursor:pointer;line-height:1.8}"
+".ug-search button:hover{background:#ffe9a8}"
+".ug-search-hint{color:#bfdbfe;font-size:.88rem;margin-top:.4rem;line-height:1.9}"
+".ug-results{margin-top:.8rem}"
+".ug-result{background:#fff;border:1px solid #bfdbfe;border-right:7px solid #2563eb;border-radius:16px;padding:.7rem 1.1rem;margin:.6rem 0;box-shadow:0 8px 22px rgba(15,64,115,.10);color:#16283c}"
+".ug-result a{color:#0b3b78;font-weight:700;text-decoration:none;font-size:1.05rem}"
+".ug-result a:hover{text-decoration:underline}"
+".ug-result .ug-guide{display:inline-block;background:#dbeafe;color:#0b3b78;border-radius:999px;padding:0 .7rem;font-size:.8rem;margin-right:.45rem}"
+".ug-result p{margin:.25rem 0 0;font-size:.94rem;line-height:2;color:#334155}"
+".ug-result mark{background:#ffe9a8;color:#071f3d;border-radius:4px;padding:0 .15rem}"
+".ug-none{background:#fff;border:1px solid #bfdbfe;border-radius:16px;padding:.8rem 1.1rem;color:#334155;margin:.6rem 0}"
+"@media(max-width:640px){.ug-search{padding:0 12px}.ug-search button{width:100%}}";
var style=document.createElement("style");style.textContent=css;document.head.appendChild(style);
var wrap=document.createElement("div");wrap.className="ug-search";wrap.setAttribute("dir","rtl");
wrap.innerHTML='<div class="ug-search-box"><label for="ug-q">🔍 تلاش کریں — Search / ابحث / تلاش</label>'
+'<div class="ug-search-row"><input id="ug-q" type="search" autocomplete="off" '
+'placeholder="English, عربي یا اردو لفظ لکھیں — مثلاً: Excel، كمية، مقدار، Data Tree">'
+'<button type="button" id="ug-go">تلاش</button></div>'
+'<div class="ug-search-hint">تمام گائیڈز کے تمام ابواب میں تلاش ہوگی: Civil 3D، Quantity Surveyors، Grasshopper، Digital Twin</div>'
+'<div class="ug-results" id="ug-results" aria-live="polite"></div></div>';
var main=document.querySelector("main");
if(main&&main.parentNode)main.parentNode.insertBefore(wrap,main);
else document.body.insertBefore(wrap,document.body.firstChild);
var input=wrap.querySelector("#ug-q"),btn=wrap.querySelector("#ug-go"),box=wrap.querySelector("#ug-results");
var index=null,loading=null;
function load(){
  if(index)return Promise.resolve(index);
  if(!loading)loading=fetch(base+"search-index.json").then(function(r){
    if(!r.ok)throw new Error(r.status);return r.json();
  }).then(function(d){index=d.docs||d;return index;});
  return loading;
}
input.addEventListener("focus",function(){load().catch(function(){});});
function esc(s){return String(s).replace(/[&<>"']/g,function(c){
  return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function snippet(doc,groups){
  var text=doc.text||"",nt=norm(text),pos=-1,hit="";
  groups.forEach(function(g){g.forEach(function(t){
    var p=nt.indexOf(t);if(p>=0&&(pos<0||p<pos)){pos=p;hit=t;}
  });});
  if(pos<0)return esc(text.slice(0,180))+"…";
  /* approximate position in original text by ratio */
  var ratio=text.length/Math.max(nt.length,1);
  var start=Math.max(0,Math.floor(pos*ratio)-70);
  var snip=text.slice(start,start+220);
  var out=esc(snip);
  groups.forEach(function(g){g.forEach(function(t){
    if(t.length<2)return;
    try{out=out.replace(new RegExp("("+t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")","gi"),"<mark>$1</mark>");}catch(e){}
  });});
  return (start>0?"…":"")+out+"…";
}
function search(){
  var q=input.value.trim();
  if(!q){box.innerHTML="";return;}
  box.innerHTML='<div class="ug-none">تلاش ہو رہی ہے…</div>';
  load().then(function(docs){
    var groups=expand(q),results=[];
    docs.forEach(function(doc){
      var title=norm(doc.title),head=norm((doc.headings||[]).join(" ")),
          body=doc._n||(doc._n=norm(doc.text)),score=0,ok=true;
      groups.forEach(function(g){
        var best=0;
        g.forEach(function(t){
          if(title.indexOf(t)>=0)best=Math.max(best,10);
          else if(head.indexOf(t)>=0)best=Math.max(best,6);
          else if(body.indexOf(t)>=0)best=Math.max(best,2);
        });
        if(!best)ok=false;else score+=best;
      });
      if(ok)results.push({doc:doc,score:score});
    });
    results.sort(function(a,b){return b.score-a.score;});
    results=results.slice(0,20);
    if(!results.length){
      box.innerHTML='<div class="ug-none">کوئی نتیجہ نہیں ملا۔ دوسرا لفظ آزمائیں — English، عربي یا اردو۔</div>';
      return;
    }
    box.innerHTML='<div class="ug-none">'+results.length+' نتیجے ملے:</div>'+results.map(function(r){
      var href=new URL(r.doc.url,base||location.href).href;
      return '<div class="ug-result"><span class="ug-guide">'+esc(r.doc.guide)+'</span>'
        +'<a href="'+esc(href)+'">'+esc(r.doc.title)+'</a><p>'+snippet(r.doc,groups)+'</p></div>';
    }).join("");
  }).catch(function(){
    box.innerHTML='<div class="ug-none">تلاش کا انڈیکس لوڈ نہیں ہو سکا۔ صفحہ دوبارہ لوڈ کر کے آزمائیں۔</div>';
  });
}
btn.addEventListener("click",search);
input.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();search();}});
var timer=null;
input.addEventListener("input",function(){
  clearTimeout(timer);
  if(input.value.trim().length>=2)timer=setTimeout(search,350);
  else box.innerHTML="";
});
})();
