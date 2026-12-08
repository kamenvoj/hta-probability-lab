/* HTA Probability Lab – scénáře v2.0: devět ověřovaných typů úloh */
'use strict';
(() => {
  const $=id=>document.getElementById(id);
  if(!$('scStart'))return;
  const db=window.HTAScenariosData;
  if(!db){console.error('Nenalezena banka otázek.');return;}
  const {topics,questions}=db;
  const state={mode:'topic',topic:topics[0].id,order:[],index:0,answers:[],answered:false};
  const show=id=>$(id).classList.remove('sc-hidden');
  const hide=id=>$(id).classList.add('sc-hidden');
  const shuffle=a=>{let b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
  const topicName=id=>topics.find(t=>t.id===id)?.title||id;
  const el=(tag,cls,text)=>{let e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
  const button=(text,fn,cls='sc-option')=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',fn);return b;};
  let answerInput=null,correctResponse=null,details=null;
  function setMode(mode){state.mode=mode;$('scModeTopic').classList.toggle('active',mode==='topic');$('scModeMixed').classList.toggle('active',mode==='mixed');$('scModeTopic').setAttribute('aria-pressed',String(mode==='topic'));$('scModeMixed').setAttribute('aria-pressed',String(mode==='mixed')); mode==='topic'?show('scTopicChooser'):hide('scTopicChooser');updateCount();}
  function updateCount(){state.topic=$('scTopic').value;let n=state.mode==='mixed'?Math.min(10,questions.length):questions.filter(q=>q.topic===state.topic).length;$('scBankCount').textContent=`${n} otázek (v bance ${questions.length})`;}
  function start(){let available=state.mode==='mixed'?questions:questions.filter(q=>q.topic===$('scTopic').value);state.order=shuffle(available).slice(0,state.mode==='mixed'?Math.min(10,available.length):available.length).map(q=>({...q,displayedOptions:q.options?shuffle(q.options):[],displayedSteps:q.steps?shuffle(q.steps):[]}));state.answers=[];state.index=0;hide('sc-start-section');hide('sc-results-section');show('sc-quiz-section');render();}
  function question(){return state.order[state.index];}
  function progress(){const n=state.order.length,done=state.index+(state.answered?1:0);$('scQuestionCounter').textContent=`Otázka ${state.index+1} / ${n}`;$('scScore').textContent=`Správně: ${state.answers.filter(a=>a.correct).length} / ${state.answers.length}`;$('scProgressFill').style.width=(100*done/n)+'%';$('scProgress').setAttribute('aria-valuenow',String(Math.round(100*done/n)));}
  function genericSubmit(label){const b=button(label,()=>submit(answerInput()),'sc-primary sc-check-answer');$('scOptions').append(b);}
  function render(){const q=question();if(!q)return;state.answered=false;answerInput=null;correctResponse=null;details=null;hide('scNext');hide('scFeedback');$('scFeedback').className='sc-feedback sc-hidden';$('scQuizHeading').textContent=state.mode==='mixed'?'Smíšené opakování':topicName(state.topic);$('scQuestionCategory').textContent=topicName(q.topic);$('scQuestionDifficulty').textContent=q.difficulty||'Procvičování';$('scQuestionTitle').textContent=q.title;$('scQuestionContext').textContent=q.context||'';const visual=$('scQuestionVisual');visual.replaceChildren();if(q.chart&&window.HTAScenariosCharts?.render(q.chart,visual)){show('scQuestionVisual');}else hide('scQuestionVisual');const root=$('scOptions');root.replaceChildren();const t=q.type||'single';
   if(['single','calculation','interpretation','method','chart','error'].includes(t)){
     q.displayedOptions.forEach((o,i)=>{const b=button(`${String.fromCharCode(65+i)}) ${o.text}`,()=>submit(o.id));b.dataset.id=o.id;root.append(b);});
   } else if(t==='multi'){
     root.append(el('p','sc-small','Vyberte všechna správná tvrzení a potvrďte výběr.'));
     shuffle(q.options).forEach(o=>{let label=el('label','sc-multi-label');let input=el('input');input.type='checkbox';input.value=o.id;label.append(input,document.createTextNode(' '+o.text));root.append(label);});
     answerInput=()=>[...root.querySelectorAll('input:checked')].map(e=>e.value).sort();genericSubmit('Vyhodnotit výběr');
   }else if(t==='numeric'||t==='read'){
     const fields=q.fields||[{label:q.unit||'Odpověď',answer:q.answer,tolerance:q.tolerance}];let inputs=[];
     for(const f of fields){let lbl=el('label','sc-numeric-label',f.label+(f.unit?' ('+f.unit+')':''));const input=el('input','sc-number');input.type='text';input.inputMode='decimal';input.placeholder='Zadejte číslo';lbl.append(input);root.append(lbl);inputs.push(input);}
     answerInput=()=>inputs.map(i=>{let s=i.value.trim().replace(/\s/g,'').replace('%','').replace(',','.');return s===''?NaN:Number(s);});genericSubmit('Zkontrolovat výpočet');
   }else if(t==='order'){
     root.append(el('p','sc-small','Seřaďte kroky pomocí šipek.'));
     const holder=el('div','sc-sort');root.append(holder);let steps=[...q.displayedSteps];
     const repaint=()=>{holder.replaceChildren();steps.forEach((s,i)=>{let row=el('div','sc-sort-row');row.append(el('span','',s.text));let up=button('↑',()=>{if(i){[steps[i-1],steps[i]]=[steps[i],steps[i-1]];repaint();}},'sc-sort-button');up.disabled=i===0;let down=button('↓',()=>{if(i<steps.length-1){[steps[i+1],steps[i]]=[steps[i],steps[i+1]];repaint();}},'sc-sort-button');down.disabled=i===steps.length-1;row.append(up,down);holder.append(row);});};repaint();answerInput=()=>steps.map(s=>s.id);genericSubmit('Zkontrolovat pořadí');
   }else if(t==='match'){
     const selectNodes=[];q.items.forEach(item=>{let row=el('label','sc-match-row',item.text);const sel=el('select');sel.append(new Option('Vyberte odpověď',''));q.choices.forEach(c=>sel.append(new Option(c.text,c.id)));row.append(sel);root.append(row);selectNodes.push(sel);});answerInput=()=>selectNodes.map(e=>e.value);genericSubmit('Vyhodnotit přiřazení');
   }else if(t==='image'){
     shuffle(q.images).forEach(o=>{let b=button(o.title,()=>submit(o.id),'sc-image-option');if(o.caption)b.append(el('div','sc-small',o.caption));if(o.fn&&window.HTAScenariosCharts?.render){let v=el('div','sc-visual');window.HTAScenariosCharts.render(o.fn,v);b.append(v);}root.append(b);});
   }else if(t==='find-error'){
     q.cells.forEach(c=>root.append(button(c.text,()=>submit(c.id))));
   }else if(t==='click'){
     root.append(el('p','sc-small','Zvolte hodnotu na vodorovné ose kliknutím do grafu nebo pomocí posuvníku.'));
     const slider=el('input','sc-click-slider');slider.type='range';slider.min=q.min??0;slider.max=q.max??20;slider.step=q.step??0.1;slider.value=q.min??0;
     const value=el('output','sc-small',slider.value+' '+(q.unit||''));slider.addEventListener('input',()=>value.textContent=slider.value+' '+(q.unit||''));root.append(slider,value);
     if(visual.querySelector('svg')){const svg=visual.querySelector('svg');svg.style.cursor='crosshair';svg.addEventListener('click',e=>{if(state.answered)return;const rect=svg.getBoundingClientRect();const svgX=(e.clientX-rect.left)/rect.width*660;const x=Math.max(0,Math.min(1,(svgX-58)/(635-58)));const graphMax=Number(svg.dataset.xMax||slider.max);const selected=Number(slider.min)+graphMax*x;slider.value=Math.min(Number(slider.max),Math.max(Number(slider.min),selected));value.textContent=Number(slider.value).toLocaleString('cs-CZ',{maximumFractionDigits:1})+' '+(q.unit||'');submit(Number(slider.value));});}
     answerInput=()=>Number(slider.value);genericSubmit('Vyhodnotit označený čas');
   }else{root.append(el('p','','Nepodporovaný typ úlohy: '+t));}
   progress();
  }
  function normalized(a){return a.map(x=>String(x)).sort().join('|');}
  function evaluate(q,value){const t=q.type||'single';if(['numeric','read'].includes(t)){const fields=q.fields||[{answer:q.answer,tolerance:q.tolerance}];if(!Array.isArray(value)||value.length!==fields.length||value.some(v=>!Number.isFinite(v)))return {correct:false,detail:'Zadejte číslo do všech polí.'};let good=fields.every((f,i)=>Math.abs(value[i]-f.answer)<=(f.tolerance??.01)+1e-9);if(good)return {correct:true,detail:'Všechny vypočtené hodnoty jsou v povolené toleranci.'};let errors=[];fields.forEach((f,i)=>{if(Math.abs(value[i]-f.answer)<=(f.tolerance??.01)+1e-9)return;let mistake=(f.mistakes||q.mistakes||[]).find(m=>Math.abs(value[i]-m.value)<=(m.tolerance??f.tolerance??.02));errors.push((f.label||'Odpověď')+': '+(mistake?.feedback||'Správná hodnota je '+Number(f.answer).toLocaleString('cs-CZ',{maximumFractionDigits:3})+(f.unit?' '+f.unit:'')));});return{correct:false,detail:errors.join('\n')};}
    if(t==='multi'){let good=normalized(value)===normalized(q.correct);return{correct:good,detail:!good?q.options.filter(o=>value.includes(o.id)!==q.correct.includes(o.id)).map(o=>(value.includes(o.id)?'Nesprávně označeno: ':'Chybí označení: ')+o.text+(o.why?' — '+o.why:'')).join('\n'):''};}
    if(t==='order'){let good=normalized(value.map((x,i)=>x+'@'+i))===normalized(q.correct.map((x,i)=>x+'@'+i));return{correct:good,detail:!good?'První nesprávný krok: pozice '+(value.findIndex((v,i)=>v!==q.correct[i])+1)+'. Zde patří „'+q.steps.find(step=>step.id===q.correct[value.findIndex((v,i)=>v!==q.correct[i])])?.text+'“.\nSprávné pořadí: '+q.correct.map(id=>q.steps.find(step=>step.id===id)?.text).join(' → '):''};}
    if(t==='match'){let good=value.every((v,i)=>v===q.items[i].answer);return{correct:good,detail:!good?q.items.map((item,i)=>value[i]===item.answer?null:(item.text+' → správně: '+q.choices.find(c=>c.id===item.answer)?.text+(item.feedback?' — '+item.feedback:''))).filter(Boolean).join('\n'):''};}
    if(t==='click'){let good=value>=q.region[0]&&value<=q.region[1];return{correct:good,detail:!good?'Správná oblast: '+q.region.map(n=>Number(n).toLocaleString('cs-CZ')).join(' až ')+' '+(q.unit||''):''};}
    let good=value===q.correct;const o=q.options?.find(o=>o.id===value)||q.cells?.find(o=>o.id===value)||q.images?.find(o=>o.id===value);return{correct:good,detail:o?.why||''};
  }
  function submit(value){if(state.answered)return;const q=question();const r=evaluate(q,value);state.answered=true;state.answers.push({topic:q.topic,correct:r.correct,id:q.id});const f=$('scFeedback');f.className='sc-feedback '+(r.correct?'is-correct':'is-incorrect');$('scFeedbackHeading').textContent=r.correct?'✓ Správná odpověď':'✕ Nesprávná odpověď';$('scFeedbackExplanation').textContent=q.explanation||'';$('scFeedbackDetail').textContent=(r.detail? r.detail+'\n':'')+(r.correct?'':correctText(q));$('scFeedbackDetail').style.whiteSpace='pre-line';const link=$('scRelatedLink');if(q.link){link.href=q.link;show('scRelatedLink');}else hide('scRelatedLink');$('scOptions').querySelectorAll('input,button,select').forEach(e=>e.disabled=true);$('scOptions').querySelectorAll('button[data-id]').forEach(e=>{if(e.dataset.id===q.correct)e.classList.add('correct');else if(e.dataset.id===value)e.classList.add('incorrect');});show('scNext');$('scNext').textContent=state.index===state.order.length-1?'Zobrazit výsledky →':'Další otázka →';progress();}
  function correctText(q){if(Array.isArray(q.correct))return '';const o=q.options?.find(x=>x.id===q.correct)||q.cells?.find(x=>x.id===q.correct)||q.images?.find(x=>x.id===q.correct);return o?'Správná možnost: '+(o.text||o.title):'';}
  function results(){hide('sc-quiz-section');show('sc-results-section');const n=state.answers.length,good=state.answers.filter(a=>a.correct).length;$('scFinalScore').textContent=`${good} / ${n}`;$('scFinalMessage').textContent=`Úspěšnost ${Math.round(100*good/n)} %. Odpovědi se hodnotí vždy podle první volby.`;const root=$('scResultsBreakdown');root.replaceChildren();topics.forEach(t=>{let s=state.answers.filter(a=>a.topic===t.id);if(!s.length)return;let r=el('div','sc-result-row');r.append(el('span','',t.title),el('span','',s.filter(a=>a.correct).length+' / '+s.length));root.append(r);});}
  function back(){hide('sc-quiz-section');hide('sc-results-section');show('sc-start-section');}
  function init(){const s=$('scTopic');topics.forEach(t=>s.append(new Option(t.title,t.id)));s.addEventListener('change',updateCount);$('scModeTopic').addEventListener('click',()=>setMode('topic'));$('scModeMixed').addEventListener('click',()=>setMode('mixed'));$('scStart').addEventListener('click',start);$('scNext').addEventListener('click',()=>{if(!state.answered)return;if(state.index===state.order.length-1)results();else{state.index++;render();}});$('scExit').addEventListener('click',back);$('scRetry').addEventListener('click',start);$('scBackToTopics').addEventListener('click',back);setMode('topic');console.info('Otázková banka:',questions.length);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
