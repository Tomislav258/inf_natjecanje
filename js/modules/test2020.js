/** InfLiga: školsko natjecanje 2020., 5. razred OŠ. */
const imageBase = new URL('../../assets/images/', import.meta.url);
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
export function test2020View() {
  return `<section class="test-2019"><h1>🏆 Testovi: 5. razred OŠ</h1><div class="panel"><h2>2020. · Školsko natjecanje · Digitalne kompetencije</h2><p class="muted">Deset zadataka. Rješenja se prikazuju tek nakon predaje.</p><button type="button" class="primary" id="start-2020">Pokreni test</button><div id="test-2020-content" aria-live="polite"></div></div></section>`;
}
export function setupTest2020(questions) {
  const start = document.getElementById('start-2020');
  const root = document.getElementById('test-2020-content');
  const answers = questions.map(() => ({ selected: [], values: [], text: '', grid: Array(25).fill(0) }));
  let index = 0;
  function showPrompt(q, target) {
    target.append(element('p', q.question, 'test-question-text'));
    const paths = [...(q.questionImages || [])];
    // Nonogram: uvijek prikazi izvorne brojcane upute iz PDF-a.
    if (q.type === 'grid' && !paths.some(p => p.includes('2020_skolsko_5_05_slika.png'))) {
      paths.push('2020/skolsko/5/2020_skolsko_5_05_slika.png');
    }
    for (const path of paths) {
      const wrapper = element('div', undefined, 'test-question-images');
      const image = element('img');
      image.src = new URL(path, imageBase).href;
      image.alt = q.type === 'grid' ? 'Izvorni nonogram s brojevima iznad i lijevo od mreze' : (q.imageAlt?.[0] || 'Izvorna slika');
      image.style.maxWidth = '100%';
      if (q.type === 'grid') image.style.width = '340px';
      image.addEventListener('error', () => image.replaceWith(element('p', `Nedostaje slika: assets/images/${path}`, 'image-error')));
      wrapper.append(image); target.append(wrapper);
    }
  }
  function addChoices(q, answer, target) {
    const choices = element('fieldset', undefined, 'test-choices');
    choices.append(element('legend', q.type === 'multiple' ? 'Označi sve točne odgovore:' : 'Odaberi odgovor:'));
    const grid = element('div', undefined, 'infoliga-choice-grid');
    if (q.options.length <= 4 && q.options.every(o => o.text.length < 45)) grid.classList.add('compact');
    q.options.forEach((option, i) => {
      const label = element('label', undefined, 'test-choice');
      const input = element('input'); input.type = q.type === 'multiple' ? 'checkbox' : 'radio';
      input.name = `question-${index}`; input.checked = answer.selected.includes(i);
      input.addEventListener('change', () => {
        answer.selected = input.type === 'radio' ? [i] : input.checked ? [...answer.selected, i] : answer.selected.filter(v => v !== i);
      });
      label.append(input, element('span', `${i + 1}. ${option.text}`)); grid.append(label);
    });
    choices.append(grid); target.append(choices);
  }
  function addSelectRows(q, answer, target) {
    const classification = q.type === 'classification';
    const groups = classification ? Object.keys(q.answerGroups) : [];
    q.options.forEach((option, i) => {
      const row = element('label', undefined, 'test-choice');
      row.append(element('span', classification ? `${i + 1}. ${option.text}` : `Ikona ${i + 1}`));
      const select = element('select');
      const blank = element('option', 'Odaberi...'); blank.value = ''; select.append(blank);
      (classification ? groups : q.options.map((_, j) => String(j))).forEach(value => {
        const label = classification ? ({trazilica:'Tražilica',preglednik:'Preglednik',pozeljno:'Poželjno',nepozeljno:'Nepoželjno'}[value] || value) : q.options[Number(value)].text;
        const opt = element('option', label); opt.value = value; select.append(opt);
      });
      select.value = answer.values[i] ?? '';
      select.addEventListener('change', () => answer.values[i] = select.value);
      row.append(select); target.append(row);
    });
  }
  function addGrid(answer, target) {
    target.append(element('p', 'Klikni polje: 0 = bijelo, 1 = crno.'));
    const grid = element('div', undefined, 'infoliga-nonogram');
    for (let i = 0; i < 25; i++) {
      const button = element('button'); button.type = 'button';
      function paint() {
        button.textContent = String(answer.grid[i]);
        button.classList.toggle('filled', answer.grid[i] === 1);
        button.setAttribute('aria-label', `Red ${Math.floor(i / 5) + 1}, stupac ${i % 5 + 1}: ${answer.grid[i]}`);
      }
      button.addEventListener('click', () => { answer.grid[i] = 1 - answer.grid[i]; paint(); });
      paint(); grid.append(button);
    }
    target.append(grid);
  }
  function renderQuestion() {
    root.replaceChildren();
    const q = questions[index], a = answers[index];
    root.append(element('p', `Zadatak ${index + 1} od ${questions.length} · ${q.topic}`, 'progress'));
    root.append(element('h3', `${q.sourceQuestion}. ${q.title}`));
    showPrompt(q, root);
    if (q.type === 'classification' || q.type === 'matching') addSelectRows(q, a, root);
    else if (q.type === 'grid') addGrid(a, root);
    else if (q.type === 'text') {
      const label = element('label', 'Upiši odgovor:', 'test-number-label');
      const input = element('input'); input.type = 'text'; input.value = a.text;
      input.addEventListener('input', () => a.text = input.value);
      label.append(input); root.append(label);
    } else addChoices(q, a, root);
    const nav = element('div', undefined, 'test-navigation');
    if (index > 0) {
      const prev = element('button', '← Prethodno');
      prev.addEventListener('click', () => { index--; renderQuestion(); }); nav.append(prev);
    }
    const next = element('button', index === questions.length - 1 ? 'Predaj test' : 'Sljedeće →', 'primary');
    next.addEventListener('click', () => {
      if (index < questions.length - 1) { index++; renderQuestion(); return; }
      if (window.confirm('Predati test i prikazati rješenja?')) renderResults();
    });
    nav.append(next); root.append(nav);
  }
  function points(q, a) {
    const max = q.sourcePoints;
    if (q.type === 'text') return a.text.trim().toLowerCase() === q.correctText.toLowerCase() ? max : 0;
    if (q.type === 'grid') return a.grid.join('') === q.correctGrid.join('') ? max : 0;
    if (q.type === 'classification') {
      const hits = q.options.filter((_, i) => Object.entries(q.answerGroups).some(([key, indexes]) => indexes.includes(i) && a.values[i] === key)).length;
      return max * hits / q.options.length;
    }
    if (q.type === 'matching') return max * q.answerOrder.filter((value, i) => a.values[i] === String(value)).length / q.answerOrder.length;
    if (q.type === 'multiple') {
      const sum = a.selected.reduce((total, i) => total + (q.correctAnswers.includes(i) ? q.scoring.correctSelection : q.scoring.incorrectSelection), 0);
      return Math.max(0, Math.min(max, sum));
    }
    return a.selected.length === 1 && q.correctAnswers.includes(a.selected[0]) ? max : 0;
  }
  function correctDescription(q) {
    if (q.type === 'grid') return q.correctGrid.join(' / ');
    if (q.type === 'text') return q.correctText;
    if (q.type === 'classification') return Object.entries(q.answerGroups).map(([key, indexes]) => `${key}: ${indexes.map(i => q.options[i].text).join(', ')}`).join('\n');
    if (q.type === 'matching') return q.answerOrder.map(i => q.options[i].text).join(' · ');
    return q.correctAnswers.map(i => q.options[i].text).join(', ');
  }
  function renderResults() {
    root.replaceChildren();
    const maximum = questions.reduce((sum, q) => sum + q.sourcePoints, 0);
    const total = questions.reduce((sum, q, i) => sum + points(q, answers[i]), 0);
    const summary = element('section', undefined, 'test-summary');
    summary.append(element('h2', `Rezultat: ${total.toLocaleString('hr-HR', {maximumFractionDigits:2})} / ${maximum} bodova`));
    summary.append(element('p', 'Bodovanje složenih zadataka u ovoj radnoj verziji još treba provjeriti.'));
    root.append(summary);
    questions.forEach((q, i) => {
      const card = element('section', undefined, 'test-result-card');
      card.append(element('h3', `${i + 1}. ${q.title} · ${points(q, answers[i]).toLocaleString('hr-HR', {maximumFractionDigits:2})}/${q.sourcePoints} bodova`));
      showPrompt(q, card);
      card.append(element('h4', 'Tvoj odgovor'));
      const a = answers[i];
      const response = q.type === 'grid' ? Array.from({length:5}, (_, r) => a.grid.slice(r*5,r*5+5).join('')).join(' / ')
        : q.type === 'text' ? a.text : q.type === 'classification' || q.type === 'matching'
        ? a.values.map((v, k) => `${k+1}: ${v ?? '—'}`).join(' · ')
        : a.selected.map(j => q.options[j]?.text).join(', ');
      card.append(element('p', response || 'Nije odgovoreno'));
      card.append(element('h4', 'Točan odgovor'));
      card.append(element('p', correctDescription(q), 'test-question-text'));
      const explanation = element('div', undefined, 'test-explanation');
      explanation.append(element('strong', 'Objašnjenje'));
      explanation.append(element('p', q.explanation)); card.append(explanation);
      root.append(card);
    });
    const restart = element('button', 'Ponovi test', 'primary');
    restart.addEventListener('click', () => {
      answers.forEach(a => { a.selected=[]; a.values=[]; a.text=''; a.grid=Array(25).fill(0); });
      index = 0; renderQuestion();
    });
    root.append(restart);
  }
  start.addEventListener('click', () => {
    if (!questions.length) { root.textContent = 'Nema pitanja.'; return; }
    start.style.display = 'none'; renderQuestion();
  });
}
