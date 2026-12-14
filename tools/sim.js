require('../agencies.js');require('../events.js');require('../events2.js');require('../events3.js');require('../core.js');
const C=ZCore,EV=ZEvents;
// 書類の検査
for(const e of EV){for(const c of e.ch){for(const l of c.later||[]){if(l.ev&&!EV.find(x=>x.id===l.ev))throw e.id+l.ev; if(!l.ev&&!l.news)throw e.id}
 if(!c.play&&!c.auto&&!c.news)throw 'news '+e.id}}
console.log('書類',EV.length,{inc:EV.filter(e=>e.kind=='inc').length,pro:EV.filter(e=>e.kind=='pro').length,ele:EV.filter(e=>e.kind=='ele').length,sub:EV.filter(e=>e.kind=='sub').length});
const val=(fx,s)=>{const mw=s?(s.money<-150?.45:s.money<-50?.3:.17):.11;let v=0;for(const k in fx||{})v+=fx[k]*({sup:1,sec:.5,dip:.35,m:mw,E:.9,tax:150,camp:1.5,pre:.15,def:.12,edu:.15,wel:.25}[k]||0);return v};
const bots={
 random:{c:(s,e)=>Math.floor(Math.random()*e.ch.length),b:s=>{}},
 firstOK:{c:()=>0,b:s=>{}},
 reject:{c:(s,e)=>e.ch.length-1,b:s=>{}},
 visible:{c:(s,e)=>{let b=0,bv=-99;e.ch.forEach((c,i)=>{const v=c.auto?2:c.play?-9:val(c.fx);if(v>bv){bv=v;b=i}});return b},b:s=>{const t=Math.max(50,Math.min(130,C.income(s)-(s.money<-100?6:0)))/5;for(const d of C.DEPTS)s.bud[d.k]=Math.round(t)}},
 good:{c:(s,e)=>{let b=0,bv=-99;e.ch.forEach((c,i)=>{let v=c.auto?1:c.play?4:val(C.cost(s,c.fx),s);for(const l of c.later||[]){if(l.ev){v-=e.id=='damchk'?6:0;continue}if(l.if&&!l.if(s))continue;const p=l.p===undefined?1:typeof l.p=='function'?l.p(s):l.p;v+=.7*(p*val(l.fx,s)+(1-p)*val(l.el&&l.el.fx,s))}if(c.fx&&c.fx.m<0&&s.money+c.fx.m<-180)v-=6;if(v>bv){bv=v;b=i}});return b},
  b:s=>{const t=C.income(s)-(C.social?C.social(s):0)-(s.money<-60?10:s.money<0?3:s.money>80?-5:0);const w={eco:.23,def:.17,pre:.15,edu:.21,wel:.24};for(const d of C.DEPTS)s.bud[d.k]=Math.max(0,Math.round(t*w[d.k]))},g:'A'},
 human:{c:(s,e)=>{let b=0,bv=-99;e.ch.forEach((c,i)=>{let v=(c.auto?1:c.play?3:val(C.cost(s,c.fx),s))+(Math.random()-.5)*8;for(const l of c.later||[])if(!l.ev){const p=l.p===undefined?1:typeof l.p=='function'?l.p(s):l.p;v+=.35*(p*val(l.fx,s)+(1-p)*val(l.el&&l.el.fx,s))}if(v>bv){bv=v;b=i}});return b},b:s=>{const t=C.income(s)-(C.social?C.social(s):0)-(s.money<-60?8:0);const w={eco:.22,def:.2,pre:.16,edu:.18,wel:.24};for(const d of C.DEPTS)s.bud[d.k]=Math.max(0,Math.round(t*w[d.k]))},g:'B'},
 spend:{c:()=>0,b:s=>{for(const d of C.DEPTS)s.bud[d.k]=30}},
 austere:{c:(s,e)=>e.ch.length-1,b:s=>{for(const d of C.DEPTS)s.bud[d.k]=8}},
 noPre:{},
};
bots.noPre={...bots.good,b:s=>{bots.good.b(s);const p=s.bud.pre;s.bud.pre=0;s.bud.eco+=Math.floor(p/2);s.bud.wel+=Math.ceil(p/2)}};
for(const k in bots){const o=bots[k].c;bots[k].c=(s,e)=>{const i=o(s,e);return C.can(s,e,i)?i:e.ch.length-1}}
const NG=+process.argv[2]||400;
for(const n in bots){const B=bots[n];const terms=[];let a=[0,0,0,0,0,0],cnt=0,pre=[0,0,0,0],docs=0,mon=0,mis=0,rec=0;
 for(let g=0;g<NG;g++){const s=C.newGame(Math.floor(Math.random()*1e9),'x');let over=false;
  while(!over&&s.term<=12){C.beginMonth(s);B.b(s);s.docs.forEach((d,i)=>{const e=EV.find(x=>x.id==d.id);const ci=B.c(s,e);docs++;if(e.ch[ci].play||e.ch[ci].auto)mis++;C.decide(s,i,ci,e.ch[ci].play?(B.g||C.autoGrade(s,e.by)):C.autoGrade(s,e.by));});
   C.endMonth(s);mon++;for(const k of ['sup','sec','dip','E','money'])if(!isFinite(s[k]))throw n+k;
   if(s.next!='month'){if(s.next=='recall')rec++;if(s.term==1&&s.next=='election'){a[0]+=s.sup;a[1]+=s.sec;a[2]+=s.dip;a[3]+=s.E;a[4]+=s.money;cnt++}const r=C.election(s);if(r.win)C.nextTerm(s);else over=true}}
  terms.push(s.term-1);}
 terms.sort((x,y)=>x-y);const av=terms.reduce((x,y)=>x+y,0)/NG;
 console.log(n.padEnd(8),'平均当選',av.toFixed(2),'1期目勝率',(terms.filter(t=>t>=1).length/NG).toFixed(2),'中央',terms[NG>>1],'最大',terms[NG-1],'| 1期末 支持治安外交景気国庫',a.slice(0,5).map(x=>(x/Math.max(1,cnt)).toFixed(0)).join(' '),'| 書類/月',(docs/mon).toFixed(2),'任務/年',(mis/mon*12).toFixed(1),'不信任',rec)}
