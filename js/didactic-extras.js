/* Volitelné matematické demonstrace pro HTA Probability Lab – verze 2.0 */
'use strict';
(() => {
 const $=id=>document.getElementById(id),fmt=(x,n=2)=>Number(x).toLocaleString('cs-CZ',{maximumFractionDigits:n,minimumFractionDigits:n});
 function initProbability(){if(!$('hta-p-risk'))return;let p=$('hta-p-risk'),period=$('hta-p-period'),cycle=$('hta-p-cycle'),out=$('hta-p-output');function calc(){let risk=Math.min(.999999,Math.max(0,Number(p.value)/100)),T=Number(period.value),dt=Number(cycle.value)/12,exact=100*(-Math.expm1(Math.log1p(-risk)*dt/T)),naive=100*risk*dt/T;out.textContent='Správně (konstantní hazard): '+fmt(exact)+' % během cyklu\nNesprávně – lineární dělení: '+fmt(naive)+' %\nRozdíl: '+fmt(exact-naive)+' procentního bodu.';if(!risk)out.textContent+='\nPři nulovém riziku nenastává žádná událost.';}[p,period,cycle].forEach(e=>e.addEventListener('input',calc));calc();}
 function initMarkov(){if(!$('hta-m-cycle')||!window.HTAModeling)return;const M=window.HTAModeling,s=$('hta-m-cycle'),out=$('hta-m-output');function calc(){const o={...M.defaults,cyclesPerYear:Number(s.value)},r=M.rates(o),dt=1/o.cyclesPerYear,N=o.cohort,T=o.horizon;
  const exact=M.simulate(o),last=exact.rows.at(-1),alive=(last.states[0]+last.states[1])/N*100,years=(last.years[0]+last.years[1])/N;
  // Naivní koncová matice: každá izolovaná událost samostatně.
  const pA=1-Math.exp(-r.a*dt),pB=1-Math.exp(-r.b*dt),pC=1-Math.exp(-r.c*dt);if(pA+pB>1){out.textContent='Naivní matice nemá platný součet pravděpodobností; přesná je stále použitelná.';return;}
  let v=[N,0,0],endSum=0,trapSum=0,steps=Math.round(T/dt);for(let i=1;i<=steps;i++){const old=v;v=[old[0]*(1-pA-pB),old[0]*pA+old[1]*(1-pC),old[2]+old[0]*pB+old[1]*pC];}
  const naiveAlive=(v[0]+v[1])/N*100;
  // Odhad LY metodou konec cyklu a HCC na přesných obsazenostech.
  const rows=exact.rows,lyEnd=rows.slice(1).reduce((sum,row)=>sum+(row.states[0]+row.states[1])/N*dt,0),lyTrap=rows.slice(1).reduce((sum,row,i)=>sum+dt*((rows[i].states[0]+rows[i].states[1])+(row.states[0]+row.states[1]))/(2*N),0);
  out.textContent='Přežití v 10 letech – přesná matice: '+fmt(alive)+' %\nPřežití – naivní matice: '+fmt(naiveAlive)+' %\nPrůměrný čas naživu – integrál: '+fmt(years,3)+' roku\nSoučet koncových obsazeností: '+fmt(lyEnd,3)+' roku\nHalf-cycle correction (lichoběžník): '+fmt(lyTrap,3)+' roku.';
 }s.addEventListener('change',calc);calc();}
 function initArms(){if(!$('hta-arms-output')||!window.HTAModeling)return;const M=window.HTAModeling,n=1000,horizon=10;const run=t=>{const r=M.simulate({...M.defaults,treated:t,cohort:n,horizon});return(r.rows.at(-1).years[0]+r.rows.at(-1).years[1])/n;};const a=run(false),b=run(true);$('hta-arms-output').textContent='Bez léčby: '+fmt(a,3)+' roku/pacienta\nLéčba (HR progrese 0,70): '+fmt(b,3)+' roku/pacienta\nRozdíl: '+fmt(b-a,3)+' roku/pacienta.\nPozn.: Jde o ilustraci při výchozích parametrech, ne o dynamické propojení s ovladači výše.';}
 const init=()=>{initProbability();initMarkov();initArms();};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
