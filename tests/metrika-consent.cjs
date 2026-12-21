const assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/../metrika-consent.js','utf8');
function page(storage = new Map(), blocked=false){
 const tags=[], dl={}, wl={}; let reload=0, panel;
 class El {
  constructor(type){this.type=type;this.dataset={}; this.events={};}
  setAttribute(){}
  addEventListener(name,fn){this.events[name]=fn;}
  querySelector(){return {focus(){}};}
  closest(sel){return sel==='[data-choice]'&&this.dataset.choice?this:sel==='[data-notice-dismiss]'&&this.dismiss?this:null;}
 }
 const document={readyState:'complete',referrer:'',head:{append:x=>tags.push(x)},body:{append:x=>{if(x.type==='section')panel=x;}},querySelector:()=>null,querySelectorAll:()=>[], createElement:t=>new El(t),addEventListener:(k,v)=>dl[k]=v};
 const window={addEventListener:(k,v)=>wl[k]=v};
 const opts={document,window,Element:El,location:{origin:'https://trafik-hub.ru',pathname:'/index.html',reload:()=>reload++},localStorage:{getItem:k=>{if(blocked)throw Error();return storage.get(k)??null;},setItem:(k,v)=>{if(blocked)throw Error();storage.set(k,v);}}};
 vm.runInNewContext(src,opts);
 return {storage,tags,window,get reload(){return reload},get panel(){return panel},dismiss(){const a=new El('button');a.dismiss=true;dl.click({target:a})},choose(choice){const a=new El('button');a.dataset.choice=choice;dl.click({target:a})}};
}
const a=page();assert.equal(a.tags.length,1);assert.equal(a.panel.hidden,false);
assert.equal(a.window.ym.a[0][0],115241763);assert.equal(a.window.ym.a[0][2].webvisor,true);
a.dismiss();assert.equal(a.panel.hidden,true);assert.equal(a.tags.length,1);
const b=page(a.storage);assert.equal(b.panel.hidden,true);assert.equal(b.tags.length,1);
b.choose('declined');assert.equal(b.reload,1);
const c=page(b.storage);assert.equal(c.tags.length,0);assert.equal(c.panel.hidden,true);
c.choose('accepted');c.choose('accepted');assert.equal(c.tags.length,1);
const legacy=page(new Map([['trafik_hub_analytics_webvisor_consent_v1','declined']]));assert.equal(legacy.tags.length,0);
const d=page(new Map(),true);assert.equal(d.tags.length,1);d.dismiss();assert.equal(d.panel.hidden,true);
console.log('PASS: automatic startup, notice dismissal and persistence, no duplicate, opt-out including prior refusal, re-enable, blocked storage');
