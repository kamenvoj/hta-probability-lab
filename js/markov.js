
/* HTA Probability Lab – Modul 05 / Markovův kohortový experiment v1.0 */
"use strict";
(() => {
  const $=id=>document.getElementById(id);
  if(!$('mdProgress'))return;
  const M=window.HTAModeling;
  if(!M){console.error('Chybí modeling-core.js');return;}
  const {defaults,simulate,rates,format,percent}=M;
  const state={...defaults};
  let result=null, current=0, chart=null;
  const inputs={pProgress:'mdProgress',pDeathStable:'mdDeathStable',pDeathProgress:'mdDeathProgress',hr:'mdHR',cyclesPerYear:'mdCycle',horizon:'mdHorizon'};

  function read(){
    for(const [key,id] of Object.entries(inputs)){
      const raw=Number($(id).value);
      state[key]=key.startsWith('p') ? raw/100 : raw;
    }
    state.treated=$('mdTreated').checked;
  }

  function setDefaults(){
    Object.assign(state,defaults);
    for(const [key,id] of Object.entries(inputs)){
      $(id).value=String(key.startsWith('p')?100*state[key]:state[key]);
    }
    $('mdTreated').checked=false;
    recalculate();
  }

  function outputs(){
    $('mdProgressOut').textContent=percent(state.pProgress,0);
    $('mdDeathStableOut').textContent=percent(state.pDeathStable,0);
    $('mdDeathProgressOut').textContent=percent(state.pDeathProgress,0);
    $('mdHROut').textContent=format(state.hr,2);
    $('mdHorizonOut').textContent=state.horizon+' let';
    const r=result.rates,p=result.matrix;
    $('mdRateProgress').textContent=format(r.a,4);
    $('mdRateDeath').textContent=format(r.b,4);
    $('mdPProgress').textContent=percent(p[0][1]);
    $('mdPDeath').textContent=percent(p[0][2]);
    $('mdArrowProgress').textContent=percent(p[0][1]);
    $('mdArrowDeathStable').textContent=percent(p[0][2]);
    $('mdArrowDeathProgress').textContent=percent(p[1][2]);
    renderMatrix(p);
    const final=result.rows.at(-1),years=final.years;
    $('mdOutSurvival').textContent=percent((final.states[0]+final.states[1])/state.cohort);
    $('mdOutStableYears').textContent=format(years[0],1);
    $('mdOutProgressYears').textContent=format(years[1],1);
    $('mdOutAliveYears').textContent=format((years[0]+years[1])/state.cohort,2)+' roku';
    $('mdOutcomeText').textContent=`Při horizontu ${state.horizon} let a ${state.cyclesPerYear} cyklech za rok dosahuje kohorta ${format((years[0]+years[1])/state.cohort,2)} očekávaného roku naživu na pacienta (do omezeného horizontu). Přepněte léčbu nebo změňte rizika a sledujte rozdíl.`;
  }

  function renderMatrix(p){
    const root=$('mdMatrix');root.replaceChildren();
    const cell=(text,cls)=>{const el=document.createElement('div');el.textContent=text;if(cls)el.className=cls;root.append(el);};
    ['','Stabilní','Progrese','Úmrtí'].forEach(x=>cell(x,'md-matrix-head'));
    ['Stabilní','Progrese','Úmrtí'].forEach((name,i)=>{
      cell(name,'md-matrix-head');p[i].forEach(v=>cell(percent(v),'md-matrix-number'));
    });
    const maxError=Math.max(...p.map(row=>Math.abs(row.reduce((a,b)=>a+b,0)-1)));
    $('mdMatrixNote').textContent=maxError<1e-9?'Součet každého řádku je 100 %. Úmrtí je absorbující stav.':'Pozor: přechodová matice nemá řádkové součty 100 %.';
  }

  function displayCurrent(){
    const row=result.rows[current],st=row.states;
    $('mdPrev').disabled=current===0;
    $('mdNext').disabled=current===result.rows.length-1;
    $('mdCycleNow').textContent=`${current} / ${result.rows.length-1} · ${format(row.time,2)} roku`;
    ['Stable','Progress','Death'].forEach((key,j)=>$('mdCurrent'+key).textContent=format(st[j],1));
    $('mdCurrentTotal').textContent=format(st.reduce((a,b)=>a+b,0),1);
    $('mdCycleDescription').textContent=current===0?
      'Začátek: všech 1 000 pacientů je ve stabilním stavu.':
      `Po ${format(row.time,2)} roku je ve stabilním stavu ${format(st[0],1)} pacientů, v progresi ${format(st[1],1)} a zemřelo ${format(st[2],1)}. Pozor: jde o očekávané hodnoty, nikoliv o náhodné jednotlivce.`;
    renderTable();
    if(chart){chart.data.datasets.forEach(ds=>{ds.pointRadius=ds.data.map((_,i)=>i===current?3:0);});chart.update('none');}
  }

  function renderTable(){
    const root=$('mdCohortRows');root.replaceChildren();
    const all=result.rows, pick=new Set([0,current,all.length-1]);
    [1,2,5,10].filter(t=>t<=state.horizon).forEach(t=>pick.add(Math.round(t*state.cyclesPerYear)));
    [...pick].sort((a,b)=>a-b).forEach(idx=>{
      const row=all[idx],tr=document.createElement('tr');if(idx===current)tr.className='highlight';
      [format(row.time,2)+' roku',idx,...row.states.map(x=>format(x,1))].forEach(value=>{const td=document.createElement('td');td.textContent=value;tr.append(td);});
      root.append(tr);
    });
  }

  function chartData(){
    const rows=result.rows,n=state.cohort;
    return [
      rows.map(r=>({x:r.time,y:r.states[0]/n*100})),
      rows.map(r=>({x:r.time,y:(r.states[0]+r.states[1])/n*100})),
      rows.map(r=>({x:r.time,y:100}))
    ];
  }

  function makeChart(){
    if(typeof Chart==='undefined')return;
    const names=['Stabilní','Progrese','Úmrtí'];
    const fill=['rgba(48,122,133,.50)','rgba(208,160,91,.55)','rgba(127,140,155,.42)'];
    chart=new Chart($('mdCohortChart'),{
      type:'line',data:{datasets:names.map((name,i)=>({label:name,data:[],parsing:false,borderColor:['#307A85','#D0A05B','#8A95A3'][i],backgroundColor:fill[i],borderWidth:1.5,pointRadius:0,tension:0,fill:i===0?'origin':'-1'}))},
      options:{responsive:true,maintainAspectRatio:false,animation:false,plugins:{legend:{position:'bottom'},tooltip:{callbacks:{title:items=>items.length?`Čas: ${format(items[0].parsed.x,2)} roku`:'',label:item=>{const index=Math.max(0,Math.min(result.rows.length-1,Math.round(item.parsed.x*state.cyclesPerYear)));return `${item.dataset.label}: ${percent(result.rows[index].states[item.datasetIndex]/state.cohort)}`;}}}},
      onClick(event,items,instance){const a=instance.chartArea;if(!a||event.x<a.left||event.x>a.right||event.y<a.top||event.y>a.bottom)return;current=Math.max(0,Math.min(result.rows.length-1,Math.round(instance.scales.x.getValueForPixel(event.x)*state.cyclesPerYear)));displayCurrent();},
      scales:{x:{type:'linear',min:0,max:state.horizon,title:{display:true,text:'Čas (roky)'}},y:{min:0,max:100,title:{display:true,text:'Podíl výchozí kohorty (%)'},ticks:{callback:v=>v+' %'}}}}
    });
  }

  function recalculate(){
    read();result=simulate(state);current=0;outputs();
    if(chart){const data=chartData();chart.data.datasets.forEach((ds,i)=>ds.data=data[i]);chart.options.scales.x.max=state.horizon;}
    displayCurrent();
  }

  for(const id of Object.values(inputs))$(id).addEventListener(['mdCycle'].includes(id)?'change':'input',recalculate);
  $('mdTreated').addEventListener('change',recalculate);
  $('mdReset').addEventListener('click',setDefaults);
  $('mdPrev').addEventListener('click',()=>{current=Math.max(0,current-1);displayCurrent();});
  $('mdNext').addEventListener('click',()=>{current=Math.min(result.rows.length-1,current+1);displayCurrent();});
  $('mdEnd').addEventListener('click',()=>{current=result.rows.length-1;displayCurrent();});
  makeChart();setDefaults();
})();
