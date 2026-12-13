(function(){
"use strict";
var $=function(id){return document.getElementById(id);};
var LS="tousi050.customSteps";
var PRODUCTS=["Mechanical Keyboard","Wireless Mouse","USB-C Hub","Laptop Stand","Noise-Cancel Headphones","Webcam HD","Keyboard Wrist Rest"];
var PRESETS={
 "login-ok":[{a:"find",s:"#username"},{a:"type",s:"#username",v:"admin"},{a:"type",s:"#password",v:"demo123"},{a:"click",s:"#loginBtn"},{a:"assertVisible",s:"#welcome"},{a:"assertText",s:"#welcome",v:"Welcome"}],
 "login-bad":[{a:"type",s:"#username",v:"admin"},{a:"type",s:"#password",v:"wrong-pass"},{a:"click",s:"#loginBtn"},{a:"assertText",s:"#loginError",v:"Invalid"}],
 "search":[{a:"type",s:"#username",v:"admin"},{a:"type",s:"#password",v:"demo123"},{a:"click",s:"#loginBtn"},{a:"type",s:"#searchBox",v:"keyboard"},{a:"click",s:"#searchBtn"},{a:"assertText",s:"#results",v:"Mechanical Keyboard"},{a:"assertText",s:"#resultCount",v:"2 product"}]
};
var steps=[],running=false;
function msg(t,k){var m=$("msg");m.textContent=t;m.className=k||"";}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function describe(st){return st.a+(st.s?" "+st.s:"")+(st.v!==undefined&&st.v!==""?' = "'+st.v+'"':"");}
function renderSteps(states){
 $("stepsEmpty").hidden=steps.length>0;
 $("steps").innerHTML=steps.map(function(st,i){
   var cls=states&&states[i]?states[i]:"";
   return '<li class="'+cls+'">'+esc(describe(st))+' <button class="ghost" data-del="'+i+'" style="padding:1px 7px" aria-label="Delete step '+(i+1)+'"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true" style="vertical-align:-2px"><path d="M5 5l14 14M19 5L5 19"/></svg></button></li>';
 }).join("");
 Array.prototype.forEach.call(document.querySelectorAll("[data-del]"),function(b){
   b.addEventListener("click",function(){steps.splice(+b.getAttribute("data-del"),1);persistCustom();renderSteps();renderPy();});});
}
function persistCustom(){if($("preset").value==="custom"){try{localStorage.setItem(LS,JSON.stringify(steps));}catch(e){}}}
function loadPreset(){
 var v=$("preset").value;
 if(v==="custom"){try{steps=JSON.parse(localStorage.getItem(LS)||"[]");}catch(e){steps=[];}
   if(!steps.length)msg("No saved custom steps yet — add steps below and they will be saved in this browser.","ok");}
 else steps=PRESETS[v].map(function(s){return{a:s.a,s:s.s,v:s.v};});
 renderSteps();renderPy();$("summary").textContent="";
}
function log(text,cls){var l=$("log");l.innerHTML+='\n<span class="'+(cls||"")+'">'+esc(text)+"</span>";l.scrollTop=l.scrollHeight;}
function resetMock(){
 $("username").value="";$("password").value="";$("searchBox").value="";
 $("loginError").textContent="";$("loginBox").hidden=false;$("appBox").hidden=true;
 $("results").innerHTML="";$("resultCount").textContent="";$("mockUrl").textContent="mock://demo-shop/login";
 $("mockTitle").textContent="Demo Shop — Sign in";
 Array.prototype.forEach.call(document.querySelectorAll(".hl"),function(e){e.classList.remove("hl");});
}
function findEl(sel){
 if(!sel)throw new Error("missing selector");
 var el;
 try{el=$("mock").querySelector(sel);}catch(e){throw new Error('invalid CSS selector "'+sel+'"');}
 if(!el)throw new Error('NoSuchElement: "'+sel+'" not found in mock page');
 return el;
}
function visible(el){var n=el;while(n&&n!==document.body){if(n.hidden||n.style.display==="none")return false;n=n.parentElement;}return true;}
function execStep(st){
 if(st.a==="wait"){var ms=parseInt(st.v,10);if(isNaN(ms)||ms<0||ms>10000)throw new Error("wait value must be 0–10000 ms");return new Promise(function(r){setTimeout(r,ms);}).then(function(){return "waited "+ms+" ms";});}
 var el=findEl(st.s);
 el.classList.add("hl");setTimeout(function(){el.classList.remove("hl");},900);
 if(st.a==="find")return Promise.resolve("found <"+el.tagName.toLowerCase()+(el.id?"#"+el.id:"")+">");
 if(st.a==="type"){
   if(!("value" in el))throw new Error(st.s+" is not a text field");
   el.focus();el.value=st.v||"";el.dispatchEvent(new Event("input",{bubbles:true}));
   return Promise.resolve('typed "'+(st.v||"")+'" into '+st.s);}
 if(st.a==="click"){el.click();return Promise.resolve("clicked "+st.s);}
 if(st.a==="assertVisible"){if(!visible(el))throw new Error(st.s+" is not visible");return Promise.resolve(st.s+" is visible");}
 if(st.a==="assertText"){var t=(el.textContent||"").trim();
   if(t.indexOf(st.v||"")<0)throw new Error('expected "'+st.v+'" in '+st.s+', got "'+t.slice(0,80)+'"');
   return Promise.resolve(st.s+' contains "'+st.v+'"');}
 throw new Error("unknown action "+st.a);
}
function run(){
 if(running)return;
 if(!steps.length){msg("Add at least one step before running.","err");return;}
 running=true;$("runBtn").disabled=true;resetMock();
 $("log").innerHTML='<span class="i">— simulated run started ('+steps.length+' steps) —</span>';
 var states=[],passed=0,delay=parseInt($("speed").value,10),t0=Date.now();
 var chain=Promise.resolve(),failed=false;
 steps.forEach(function(st,i){
   chain=chain.then(function(){
     if(failed)return;
     states[i]="running";renderSteps(states);
     log("STEP "+(i+1)+"/"+steps.length+"  "+describe(st),"i");
     return new Promise(function(r){setTimeout(r,delay);}).then(function(){return execStep(st);}).then(function(detail){
       states[i]="done";passed++;renderSteps(states);log("  [PASS] "+detail,"p");
     }).catch(function(e){
       states[i]="fail";failed=true;renderSteps(states);log("  [FAIL] "+e.message,"f");
       log("  (real Selenium would raise here and stop the test)","f");
     });
   });
 });
 chain.then(function(){
   var secs=((Date.now()-t0)/1000).toFixed(1);
   var verdict=failed?("FAILED — "+passed+"/"+steps.length+" steps passed"):("PASSED — all "+steps.length+" steps passed");
   log("— "+verdict+" in "+secs+"s (simulated) —",failed?"f":"p");
   $("summary").textContent=verdict+" in "+secs+"s.";
   running=false;$("runBtn").disabled=false;
 });
}
function pyFor(st){
 var sel=(st.s||"").replace(/^#/,"");
 var by=st.s&&st.s.charAt(0)==="#"?'By.ID, "'+sel+'"':'By.CSS_SELECTOR, "'+(st.s||"")+'"';
 if(st.a==="find")return "driver.find_element("+by+")";
 if(st.a==="type")return 'driver.find_element('+by+').send_keys("'+(st.v||"").replace(/"/g,'\\"')+'")';
 if(st.a==="click")return "driver.find_element("+by+").click()";
 if(st.a==="assertVisible")return "assert driver.find_element("+by+").is_displayed()";
 if(st.a==="assertText")return 'assert "'+(st.v||"").replace(/"/g,'\\"')+'" in driver.find_element('+by+").text";
 if(st.a==="wait")return "time.sleep("+((parseInt(st.v,10)||0)/1000)+")";
 return "# "+st.a;
}
function renderPy(){
 var lines=["# Real Selenium equivalent of the steps above (run on your own machine,",
 "# against a site you own or have permission to test).",
 "import time","from selenium import webdriver","from selenium.webdriver.common.by import By","",
 "driver = webdriver.Chrome()","driver.get('your-own-test-site.example/login')"];
 steps.forEach(function(st){lines.push(pyFor(st));});
 lines.push("driver.quit()");
 $("py").textContent=lines.join("\n");
}
// mock behaviour
$("loginBtn").addEventListener("click",function(){
 if($("username").value==="admin"&&$("password").value==="demo123"){
   $("loginError").textContent="";$("loginBox").hidden=true;$("appBox").hidden=false;
   $("mockUrl").textContent="mock://demo-shop/home";$("mockTitle").textContent="Demo Shop — Home";
 }else $("loginError").textContent="Invalid username or password.";
});
$("logoutBtn").addEventListener("click",resetMock);
$("searchBtn").addEventListener("click",function(){
 var q=$("searchBox").value.trim().toLowerCase();
 var hits=PRODUCTS.filter(function(p){return !q||p.toLowerCase().indexOf(q)>=0;});
 $("results").innerHTML=hits.map(function(p){return "<li>"+esc(p)+"</li>";}).join("");
 $("resultCount").textContent=hits.length+" product(s) found";
});
// controls
$("preset").addEventListener("change",loadPreset);
$("runBtn").addEventListener("click",run);
$("resetBtn").addEventListener("click",function(){resetMock();msg("Mock page reset.","ok");});
$("addBtn").addEventListener("click",function(){
 var a=$("aAction").value,s=$("aSelector").value.trim(),v=$("aValue").value;
 if(a!=="wait"&&!s){msg("Enter a CSS selector for this step (e.g. #username).","err");return;}
 if((a==="type"||a==="assertText")&&v===""){msg("This action needs a value / expected text.","err");return;}
 if(a==="wait"&&(isNaN(parseInt(v,10))||parseInt(v,10)<0)){msg("Wait needs a number of milliseconds in the value box.","err");return;}
 if($("preset").value!=="custom"){$("preset").value="custom";steps=[];}
 steps.push({a:a,s:a==="wait"?"":s,v:v});persistCustom();renderSteps();renderPy();
 msg("Step added and saved as your custom scenario.","ok");
});
$("clearBtn").addEventListener("click",function(){steps=[];persistCustom();renderSteps();renderPy();msg("Steps cleared.","ok");});
$("copyPy").addEventListener("click",function(){
 var t=$("py").textContent;
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){msg("Python code copied.","ok");},function(){msg("Copy blocked by browser — select the code manually.","err");});
 else msg("Clipboard unavailable — select the code manually.","err");
});
loadPreset();
window.__tousi050={run:run,getSteps:function(){return steps;},resetMock:resetMock};
})();
