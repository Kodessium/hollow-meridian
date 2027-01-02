// URL=… PORT=… node tools/gun/loadfit.mjs gun body,body… [seconds]: looks for the place and the turn of a gun before the chest where both arms lie best while it is loaded (third person)
import { street, ms } from '../play/street.mjs'; const [gun, bodies = 'me5', secs = '30'] = process.argv.slice(2);
const P0 = { house: [.03, 1.24, .36, -.5, -.1, -1.3], sawn: [.03, 1.24, .36, -.2, .1, -.4], lever: [.03, 1.24, .36, -.2, .1, -.5] }[process.env.LIKE ?? gun] ?? [.03, 1.24, .36, -.3, -.1, -.5];
const B = await street({ rest: 0, x: 40, z: 2, walk: false, w: 500, h: 500 }), js = (s, w) => B.js(s, !!w);
const out = await js(`(async()=>{const T={},wait=t=>window.ms(t);const res=[];P.setMode('third');P.own('${gun}');
 const bodies='${bodies}'.split(',');const H=[];
 for(const b of bodies){P.setBody(b);P.gun=false;P.draw('${gun}');await wait(1800);H.push(P.h);P.ammo=0;P.reserve=99;P.startReload();await wait(700);}
 const base=P.pose;const h=()=>P.h;let X=null;
 P.pose=function(dt){base.call(this,dt);const h=this.h;if(X&&h.fp&&!h.eyes){const s=Math.sin(h.yaw),c=Math.cos(h.yaw),k=h.leg/.87;h.fpW=1;h.fp.set(h.pos.x+s*X[2]-c*X[0],h.pos.y+X[1]*k,h.pos.z+c*X[2]+s*X[0]);h.fpR=[X[3],X[4],X[5]];}};
 const tick=async n=>{};
 const score=(x,steps=46)=>{X=x;let c=0,d=0,e=0,m=0;const h=P.h;for(let i=0;i<steps;i++){if(!P.rs){P.ammo=0;P.reserve=99;P.startReload();}P.rl=1;P.pose(.04);h.solve(.04);if(i<10)continue;const [L,R]=h.braced;const w=h.aid?.w??0;const J=h.body.P;const up=(E,S)=>Math.max(0,E.y-(S.y-.2));c+=L.cost*w+R.cost;d+=Math.max(0,L.deep)*w+Math.max(0,R.deep);e+=up(L.E,L.S)*w+up(R.E,R.S);m++;}return [(c+d*120+e*14)/m,c/m,d/m*100,e/m*100]};
 const LO=[-.08,1.0,.26,-.9,-.3,-1.6],HI=[.2,1.32,.5,.3,.9,.2],B0=${JSON.stringify(P0)},W=[1,1,1,.25,.25,.35];
 const T0=performance.now(),left=()=>${+secs}*1000-(performance.now()-T0);let n=0;const all=x=>{let s=[0,0,0,0];let w=0;for(const h of H){P.h=h;h.hull&&0;const r=score(x);for(let i=0;i<4;i++)s[i]+=r[i]/H.length;w=Math.max(w,r[2]);n++;}let p=0;for(let i=0;i<6;i++)p+=W[i]*((x[i]-B0[i])/(HI[i]-LO[i]))**2;return [s[0]+p*.6,...s,w]};
 const f=a=>a.map(v=>+v.toFixed(2));let best=all(B0),bx=B0.slice();const r0=f(best);await wait(0);
 const one=H.splice(0);H.push(one[0]);let top=[];while(left()>${+secs}*500){const x=LO.map((l,i)=>l+Math.random()*(HI[i]-l));const r=all(x);top.push([r[0],x]);await wait(0);}
 top.sort((a,b)=>a[0]-b[0]);H.splice(0);H.push(...one);best=null;for(const [,x] of top.slice(0,3)){const r=all(x);if(!best||r[0]<best[0]){best=r;bx=x;}await wait(0);}
 let st=.18;while(left()>0){let ok=false;for(let i=0;i<6&&left()>0;i++)for(const g of [-1,1]){const x=bx.slice();x[i]=Math.max(LO[i],Math.min(HI[i],x[i]+g*st*(HI[i]-LO[i])));const r=all(x);if(r[0]<best[0]){best=r;bx=x;ok=true;}await wait(0);}if(!ok)st*=.6;if(st<.015)break;}
 return JSON.stringify({n,now:r0,best:f(best),at:f(bx)})})()`, true); console.log(out);
await B.close(); process.exit(0);
