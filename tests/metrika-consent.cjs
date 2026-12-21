const assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/../metrika-consent.js','utf8');
function page(storage = new Map(), blocked=false){
 const tags=[], dl={}, wl={}; let reload=0, panel;
 class El {
  constructor(type){this.type=type;this.dataset={}; this.events={};}
  setAttribute(){}
  addEventListener(name,fn){this.events[name]=fn;}
  querySelector(){return {focus(){}};}
  closest(sel){return sel==='[data-choice]'&&this.dataset.choice?this:sel==='[data-analytics-settings]'&&this.dataset.analyticsSettings!==undefined?this:null;}
 }
 const document={readyState:'complete',referrer:'',head:{append:x=>tags.push(x)},body:{append:x=>{if(x.type==='section')panel=x;}},querySelector:()=>null,querySelectorAll:()=>[], createElement:t=>new El(t),addEventListener:(k,v)=>dl[k]=v};
 const window={addEventListener:(k,v)=>wl[k]=v};
 const opts={document,window,Element:El,location:{origin:'https://trafik-hub.ru',pathname:'/index.html',reload:()=>reload++},localStorage:{getItem:k=>{if(blocked)throw Error();return storage.get(k)??null;},setItem:(k,v)=>{if(blocked)throw Error();storage.set(k,v);}}};
 vm.runInNewContext(src,opts);
 return {storage,tags,window,get reload(){return reload},get panel(){return panel},choose(choice){const a=new El('button');a.dataset.choice=choice;panel.events.click({target:a})}};
}
const a=page();assert.equal(a.tags.length,0);assert.equal(a.panel.hidden,false);a.choose('declined');assert.equal(a.tags.length,0);const b=page(a.storage);assert.equal(b.panel.hidden,true);assert.equal(b.tags.length,0);b.choose('accepted');b.choose('accepted');assert.equal(b.tags.length,1);assert.equal(b.window.ym.a[0][0],115241763);assert.equal(b.window.ym.a[0][2].webvisor,true);const c=page(b.storage);assert.equal(c.tags.length,1);c.choose('declined');assert.equal(c.reload,1);assert.equal(page(c.storage).tags.length,0);const d=page(new Map(),true);d.choose('accepted');assert.equal(d.tags.length,0);console.log('PASS: consent, denial, persistence, no duplicate, withdrawal, blocked storage, Webvisor only with new consent');
