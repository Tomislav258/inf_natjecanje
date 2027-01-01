/** InfLiga - zajednicki preglednik zadataka i rezultata. Bez mijenjanja baze. */
const assets = new URL('../../assets/images/', import.meta.url);
const el = (tag, text, cls) => { const x = document.createElement(tag); if (text !== undefined) x.textContent = text; if (cls) x.className = cls; return x; };
const optionText = o => typeof o === 'string' ? o : (o?.text ?? '');
const questionType = q => q.type || q.scoring?.type || (q.correctNumber !== undefined ? 'composite' : (q.correctAnswers?.length > 1 ? 'multiple' : 'single'));
const optionItems = q => Array.isArray(q.options) ? q.options : [];
const optionIndex = (value, options) => options.findIndex(x => optionText(x) === value);
const imageURL = path => new URL(path, assets).href;
const maxPoints = q => Number(q.points ?? q.sourcePoints ?? q.scoring?.maxPoints ?? 1);
const scoreNumber = n => Number(n.toFixed(2));

function appendImage(target, path, alt = 'Izvorna slika') {
  const img = el('img'); img.src = imageURL(path); img.alt = alt;
  img.style.cssText = 'max-width:100%;height:auto;max-height:440px;object-fit:contain;border-radius:8px;margin:8px 0';
  img.addEventListener('error', () => img.replaceWith(el('p', `Nedostaje slika: ${path}`, 'image-error')));
  target.append(img);
}
function prompt(q, target) {
  const text = el('p', q.question || '', 'test-question-text');
  text.style.whiteSpace = 'pre-line'; target.append(text);
  if (q.year === 2021 && q.sourceQuestion === 6) {
    const list = el('ul'); optionItems(q).forEach(o => list.append(el('li', optionText(o)))); target.append(list);
  }
  const images = [...(q.questionImages || [])];
  if (q.year === 2020 && questionType(q) === 'grid' && !images.some(x => x.includes('05_slika.png'))) images.push('2020/skolsko/5/2020_skolsko_5_05_slika.png');
  for (const path of images) {
    if (q.year === 2021 && q.sourceQuestion === 6) continue;
    appendImage(target, path, 'Izvorna ilustracija zadatka');
  }
  if (q.symbolImage) appendImage(target, q.symbolImage, 'Simbol iz zadatka');
}
function answerState() { return {selected: [], values: [], text: '', number: '', grid: Array(25).fill(0)}; }

function renderInput(q, a, target) {
  const type = questionType(q), options = optionItems(q);
  if (['single','multiple','composite'].includes(type)) {
    const group = el('fieldset', undefined, 'test-choices');
    group.append(el('legend', type === 'multiple' ? 'Označi sve točne odgovore:' : 'Odaberi odgovor:'));
    const choices = el('div', undefined, 'infoliga-choice-grid');
    if (options.length <= 5 && options.every(o => optionText(o).length < 45)) choices.classList.add('compact');
    options.forEach((o,i) => {
      const label = el('label', undefined, 'test-choice');
      const input = el('input'); input.type = type === 'multiple' ? 'checkbox' : 'radio'; input.name = `inf-${q.id}`;
      input.checked = a.selected.includes(i);
      input.addEventListener('change', () => a.selected = type === 'multiple' ? (input.checked ? [...a.selected,i] : a.selected.filter(x=>x!==i)) : [i]);
      label.append(input, el('span', `${String.fromCharCode(65+i)}. ${optionText(o)}`));
      if (o?.image) appendImage(label, o.image, `Odgovor ${i+1}`);
      choices.append(label);
    }); group.append(choices); target.append(group);
    if (type === 'composite' || q.correctNumber !== undefined) {
      const label = el('label', 'Broj koraka:', 'test-number-label'); const input = el('input');
      input.type = 'number'; input.min = '0'; input.step = '1'; input.value = a.number;
      input.addEventListener('input', () => a.number = input.value); label.append(input); target.append(label);
    }
  } else if (type === 'text') {
    const label = el('label', 'Upiši odgovor:', 'test-number-label'); const input = el('input');
    input.type = 'text'; input.value = a.text; input.addEventListener('input', () => a.text = input.value);
    label.append(input); target.append(label);
  } else if (type === 'grid') {
    target.append(el('p', 'Klikni polje: 0 = bijelo, 1 = crno.'));
    const grid = el('div', undefined, 'infoliga-nonogram');
    for (let i=0;i<25;i++) { const b=el('button'); b.type='button';
      const paint=()=>{b.textContent=String(a.grid[i]);b.classList.toggle('filled',a.grid[i]===1);b.setAttribute('aria-label',`Red ${Math.floor(i/5)+1}, stupac ${i%5+1}: ${a.grid[i]}`);};
      b.addEventListener('click',()=>{a.grid[i]=1-a.grid[i];paint();});paint();grid.append(b); }
    target.append(grid);
  } else if (['classification','matching','fields','order'].includes(type)) {
    const fields = type === 'fields' ? q.fields : type === 'order'
      ? options.map((_,i)=>({label:`${i+1}. mjesto`,choices:options.map(optionText)}))
      : options.map((o,i)=>({label:type==='matching'?`Ikona ${i+1}`:`${i+1}. ${optionText(o)}`,
        choices:type==='matching'?options.map(optionText):Object.keys(q.answerGroups||{})}));
    fields.forEach((f,i)=>{
      const row=el('label',undefined,'test-choice'); row.append(el('span',f.label));
      if (q.year===2021 && q.sourceQuestion===7) appendImage(row,`2021/skolsko/5/2021_skolsko_5_07_ikona_${i+1}.png`,`Ikona ${i+1}`);
      const select=el('select');const blank=el('option','Odaberi...');blank.value='';select.append(blank);
      f.choices.forEach((choice,j)=>{const o=el('option',choice);o.value=String(j);select.append(o);});
      select.value=a.values[i]??'';select.addEventListener('change',()=>a.values[i]=select.value);
      row.append(select);target.append(row);
    });
  } else target.append(el('p',`Nepodržana vrsta zadatka: ${type}`,'image-error'));
}

function score(q,a) {
  const type=questionType(q), max=maxPoints(q), selected=a.selected, correct=q.correctAnswers||[];
  if (type==='text') return a.text.trim().toLowerCase() === String(q.correctText||'').trim().toLowerCase() ? max : 0;
  if (type==='grid') return a.grid.join('') === (q.correctGrid||[]).join('') ? max : 0;
  if (type==='composite') {
    const imagePoints = Number(q.scoring?.imagePoints ?? max/2), numberPoints=Number(q.scoring?.numberPoints ?? max-imagePoints);
    return (selected.length===1 && correct.includes(selected[0]) ? imagePoints:0)
      + (a.number!=='' && Number(a.number)===Number(q.correctNumber)?numberPoints:0);
  }
  if (type==='multiple') {
    const plus=Number(q.scoring?.correctSelection ?? 0.5), minus=Number(q.scoring?.incorrectSelection ?? -0.5);
    return Math.max(0,Math.min(max,selected.reduce((sum,i)=>sum+(correct.includes(i)?plus:minus),0)));
  }
  if (type==='single') return selected.length===1 && correct.includes(selected[0]) ? max:0;
  if (type==='order') {
    const expected=q.correctOrder||[];if(!expected.length)return 0;
    const choices=optionItems(q).map(optionText);
    return scoreNumber(max*expected.filter((x,i)=>a.values[i]!==undefined&&a.values[i]!==''&&choices[Number(a.values[i])]===x).length/expected.length);
  }
  if (type==='fields') {
    const fields=q.fields||[];if(!fields.length)return 0;
    return scoreNumber(max*fields.filter((f,i)=>a.values[i]!==undefined&&a.values[i]!==''&&f.choices[Number(a.values[i])]===f.correct).length/fields.length);
  }
  if (type==='classification') {
    const opts=optionItems(q);if(!opts.length)return 0;
    const groups=Object.keys(q.answerGroups||{});
    const hits=opts.filter((_,i)=>{const value=groups[Number(a.values[i])];return a.values[i]!==undefined&&a.values[i]!==''&&(q.answerGroups[value]||[]).includes(i);}).length;
    return scoreNumber(max*hits/opts.length);
  }
  if (type==='matching') {
    const expected=q.answerOrder||[];if(!expected.length)return 0;
    return scoreNumber(max*expected.filter((x,i)=>a.values[i]!==undefined&&a.values[i]!==''&&Number(a.values[i])===Number(x)).length/expected.length);
  }
  return 0;
}
function solution(q) {
  const type=questionType(q);
  if(type==='text')return q.correctText||'';
  if(type==='grid')return (q.correctGrid||[]).join(' / ');
  if(type==='fields')return (q.fields||[]).map(f=>`${f.label}: ${f.correct}`).join('\n');
  if(type==='order')return (q.correctOrder||[]).join(' → ');
  if(type==='classification')return Object.entries(q.answerGroups||{}).map(([k,v])=>`${k}: ${v.map(i=>optionText(q.options[i])).join(', ')}`).join('\n');
  if(type==='matching')return (q.answerOrder||[]).map(i=>optionText(q.options[i])).join(' · ');
  return (q.correctAnswers||[]).map(i=>optionText(q.options[i])).join(', ')+(q.correctNumber!==undefined?` · Broj koraka: ${q.correctNumber}`:'');
}
function response(q,a) {
  const type=questionType(q);
  if(type==='text')return a.text||'Nije odgovoreno';
  if(type==='grid')return Array.from({length:5},(_,r)=>a.grid.slice(r*5,r*5+5).join('')).join(' / ');
  if(['single','multiple','composite'].includes(type))return a.selected.map(i=>optionText(q.options[i])).join(', ') + (a.number!==''?` · Koraci: ${a.number}`:'')||'Nije odgovoreno';
  return a.values.map((v,i)=>`${i+1}: ${v===''?'—':v}`).join(' · ')||'Nije odgovoreno';
}
/** Pokrece odabrani test u zadanom DOM elementu. */
export function startTestEngine(target, questions, onExit) {
  if (!Array.isArray(questions)||!questions.length) throw new Error('Test nema pitanja.');
  const states=questions.map(answerState);let index=0;
  function render() {
    target.replaceChildren();const q=questions[index];
    target.append(el('p',`Zadatak ${index+1} od ${questions.length} · ${q.year}. · ${q.level}`,'progress'));
    target.append(el('h3',`${q.title||'Zadatak'} · ${maxPoints(q)} bodova`));
    prompt(q,target);renderInput(q,states[index],target);
    const nav=el('div',undefined,'test-navigation');
    if(index>0){const prev=el('button','← Prethodno');prev.addEventListener('click',()=>{index--;render();});nav.append(prev);}
    const next=el('button',index===questions.length-1?'Predaj test':'Sljedeće →','primary');
    next.addEventListener('click',()=>{if(index<questions.length-1){index++;render();}else if(window.confirm('Predati test i prikazati rješenja?'))results();});
    nav.append(next);target.append(nav);
  }
  function results() {
    target.replaceChildren();const total=questions.reduce((s,q,i)=>s+score(q,states[i]),0);
    const maximum=questions.reduce((s,q)=>s+maxPoints(q),0);
    target.append(el('h2',`Rezultat: ${scoreNumber(total).toLocaleString('hr-HR')} / ${scoreNumber(maximum).toLocaleString('hr-HR')} bodova`,'test-summary'));
    questions.forEach((q,i)=>{const card=el('section',undefined,'test-result-card');
      card.append(el('h3',`${i+1}. ${q.title||'Zadatak'} · ${score(q,states[i])}/${maxPoints(q)} bodova`));
      prompt(q,card);card.append(el('h4','Tvoj odgovor'));card.append(el('p',response(q,states[i])));
      card.append(el('h4','Točan odgovor'));const correct=el('p',solution(q),'test-question-text');correct.style.whiteSpace='pre-line';card.append(correct);
      const exp=el('div',undefined,'test-explanation');exp.append(el('strong','Objašnjenje'));exp.append(el('p',q.explanation||'Objašnjenje nije dostupno.'));card.append(exp);target.append(card);});
    const repeat=el('button','Ponovi test','primary');repeat.addEventListener('click',()=>{states.forEach((_,i)=>states[i]=answerState());index=0;render();});target.append(repeat);
    if(onExit){const exit=el('button','Novi test');exit.addEventListener('click',onExit);target.append(exit);}
  }
  render();
}
