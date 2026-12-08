
/* HTA Probability Lab – Modul 05 / sdílené výpočty v1.0 */
"use strict";
window.HTAModeling = (() => {
  const defaults = Object.freeze({pProgress:0.20,pDeathStable:0.05,pDeathProgress:0.12,hr:0.70,cohort:1000,horizon:10,cyclesPerYear:12,treated:false});
  const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
  const rateFromSingleRisk=p=>-Math.log1p(-clamp(p,0,0.999999));
  const singleRiskFromRate=(rate,years)=>-Math.expm1(-rate*years);
  function rates(o){return {a:rateFromSingleRisk(o.pProgress)*(o.treated?o.hr:1),b:rateFromSingleRisk(o.pDeathStable),c:rateFromSingleRisk(o.pDeathProgress)};}
  function transition(r,dt){
    const q=r.a+r.b;
    const ss=Math.exp(-q*dt), pp=Math.exp(-r.c*dt);
    const sp=Math.abs(q-r.c)<1e-10 ? r.a*dt*Math.exp(-r.c*dt) : r.a*(pp-ss)/(q-r.c);
    const sd=clamp(1-ss-sp,0,1);
    return [[ss,sp,sd],[0,pp,1-pp],[0,0,1]];
  }
  function occupancy(state,r,time){
    const p=transition(r,time);
    return [0,1,2].map(j=>state[0]*p[0][j]+state[1]*p[1][j]+state[2]*p[2][j]);
  }
  // Simpsonův integrál početnosti stavů v intervalu; roky * pacienti.
  function stateTime(state,r,dt){
    const a=state, b=occupancy(state,r,dt/2), c=occupancy(state,r,dt);
    return [0,1,2].map(j=>dt*(a[j]+4*b[j]+c[j])/6);
  }
  function simulate(o){
    const r=rates(o), dt=1/o.cyclesPerYear;
    const n=Math.round(o.horizon*o.cyclesPerYear);
    let state=[o.cohort,0,0];
    const rows=[{cycle:0,time:0,states:[...state],flows:null,years:[0,0,0]}];
    let years=[0,0,0];
    for(let i=1;i<=n;i++){
      const p=transition(r,dt), next=occupancy(state,r,dt), lengths=stateTime(state,r,dt);
      years=years.map((v,j)=>v+lengths[j]);
      const flows={progress:state[0]*p[0][1],deathFromStable:state[0]*p[0][2],deathFromProgress:state[1]*p[1][2]};
      state=next;
      rows.push({cycle:i,time:i*dt,states:[...state],flows,years:[...years]});
    }
    return {rates:r,dt,rows,matrix:transition(r,dt)};
  }
  function format(x,digits=2){return Number(x).toLocaleString('cs-CZ',{minimumFractionDigits:digits,maximumFractionDigits:digits});}
  function percent(x,digits=1){return format(x*100,digits)+' %';}
  return Object.freeze({defaults,rateFromSingleRisk,singleRiskFromRate,rates,transition,occupancy,stateTime,simulate,format,percent});
})();
