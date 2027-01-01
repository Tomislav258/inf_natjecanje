/** InfLiga: školsko natjecanje 2021., 5. razred OŠ.
 * Izvorni zadaci s odvojenim tekstom, slikama i načinima odgovaranja.
 */
const imageRoot = new URL('../../assets/images/', import.meta.url);

function node(tag, text, className) {
  const item = document.createElement(tag);
  if (text !== undefined) item.textContent = text;
  if (className) item.className = className;
  return item;
}

export function test2021View() {
  return `<section class="test-2019">
    <h1>🏆 Testovi: 5. razred OŠ</h1>
    <div class="panel">
      <h2>2021. · Školsko natjecanje · Digitalne kompetencije</h2>
      <p class="muted">10 zadataka · 20 bodova. Rješenja i objašnjenja prikazuju se tek nakon predaje.</p>
      <button type="button" class="primary" id="start-2021">Pokreni test</button>
      <div id="test-2021-content" aria-live="polite"></div>
    </div>
  </section>`;
}

export function setupTest2021(questions) {
  const root = document.getElementById('test-2021-content');
  const start = document.getElementById('start-2021');
  const answers = questions.map(() => ({ selected: [], values: [], text: '' }));
  let current = 0;

  function showPrompt(question, target) {
    // U 1. zadatku izvorne ponude prikazi svaku u zasebnom retku.
    if (question.sourceQuestion === 1) {
      const original = 'To, CC, BCC, From';
      const parts = question.question.split(original);
      target.append(node('p', parts[0], 'test-question-text'));
      const list = node('ul', undefined, 'test-original-choices');
      ['To', 'CC', 'BCC', 'From'].forEach(text => list.append(node('li', text)));
      target.append(list);
      if (parts[1]) target.append(node('p', parts[1], 'test-question-text'));
    } else {
      target.append(node('p', question.question, 'test-question-text'));
    }
    // U 6. zadatku sve lozinke moraju biti vidljive prije odabira.
    if (question.sourceQuestion === 6) {
      const list = node('ul', undefined, 'test-original-choices');
      question.options.forEach(text => list.append(node('li', text)));
      target.append(list);
    }
    for (const path of (question.sourceQuestion === 6 ? [] : question.sourceQuestion === 7 ? [] : (question.questionImages || []))) {
      const gallery = node('div', undefined, 'test-question-images');
      const image = node('img');
      image.src = new URL(path, imageRoot).href;
      image.alt = `Izvorna ilustracija zadatka ${question.sourceQuestion}`;
      image.style.maxWidth = '100%';
      if ([1, 4, 8].includes(question.sourceQuestion)) {
        image.style.width = question.sourceQuestion === 4 ? '240px' : '220px';
        image.style.height = 'auto';
        gallery.style.display = 'flex';
        gallery.style.justifyContent = 'flex-start';
      }
      image.addEventListener('error', () => image.replaceWith(node('p', `Nedostaje slika: assets/images/${path}`, 'image-error')));
      gallery.append(image);
      target.append(gallery);
    }
  }

  function makeSelect(options, selected, onChange) {
    const select = node('select');
    const blank = node('option', 'Odaberi...');
    blank.value = '';
    select.append(blank);
    options.forEach((option, index) => {
      const entry = node('option', option);
      entry.value = String(index);
      select.append(entry);
    });
    select.value = selected ?? '';
    select.addEventListener('change', () => onChange(select.value));
    return select;
  }

  function renderInputs(question, answer) {
    if (question.type === 'single' || question.type === 'multiple') {
      const group = node('fieldset', undefined, 'test-choices');
      group.append(node('legend', question.type === 'multiple' ? 'Označi sve točne odgovore:' : 'Odaberi jedan odgovor:'));
      const grid = node('div', undefined, 'infoliga-choice-grid');
      if (question.options.length <= 5 && question.options.every(o => o.length < 30)) grid.classList.add('compact');
      question.options.forEach((option, index) => {
        const label = node('label', undefined, 'test-choice');
        const input = node('input');
        input.type = question.type === 'multiple' ? 'checkbox' : 'radio';
        input.name = `question-${current}`;
        input.checked = answer.selected.includes(index);
        input.addEventListener('change', () => {
          answer.selected = question.type === 'single' ? [index] : input.checked
            ? [...answer.selected, index] : answer.selected.filter(i => i !== index);
        });
        label.append(input, node('span', `${String.fromCharCode(65 + index)}. ${option}`));
        grid.append(label);
      });
      group.append(grid);
      root.append(group);
    } else if (question.type === 'text') {
      const label = node('label', 'Upiši odgovor:', 'test-number-label');
      const input = node('input');
      input.type = 'text';
      input.value = answer.text;
      input.placeholder = question.sourceQuestion === 5 ? 'dd.mm.gggg.' : '';
      input.addEventListener('input', () => answer.text = input.value);
      label.append(input);
      root.append(label);
    } else {
      const fields = question.type === 'fields' ? question.fields : question.options.map((_, i) => ({
        label: `${i + 1}. mjesto`, choices: question.options
      }));
      fields.forEach((field, index) => {
        const row = node('label', undefined, 'test-choice');
        if (question.sourceQuestion === 7) {
          // Originalne ikone su prikazane pojedinacno, neposredno uz odgovor.
          const icon = node('img');
          icon.src = new URL(`2021/skolsko/5/2021_skolsko_5_07_ikona_${index + 1}.png`, imageRoot).href;
          icon.alt = `Pokazivač ${index + 1}`;
          icon.style.cssText = 'width:44px;height:44px;object-fit:contain;vertical-align:middle;margin-right:12px;background:#fff;border-radius:6px;padding:3px';
          row.append(icon);
        }
        row.append(node('span', field.label));
        row.append(makeSelect(field.choices, answer.values[index], value => answer.values[index] = value));
        root.append(row);
      });
    }
  }

  function renderQuestion() {
    root.replaceChildren();
    const question = questions[current];
    root.append(node('p', `Zadatak ${current + 1} od ${questions.length}`, 'progress'));
    root.append(node('h3', `${question.sourceQuestion}. ${question.title}`));
    showPrompt(question, root);
    renderInputs(question, answers[current]);
    const nav = node('div', undefined, 'test-navigation');
    if (current > 0) {
      const previous = node('button', '← Prethodno');
      previous.addEventListener('click', () => { current--; renderQuestion(); });
      nav.append(previous);
    }
    const next = node('button', current === questions.length - 1 ? 'Predaj test' : 'Sljedeće →', 'primary');
    next.addEventListener('click', () => {
      if (current < questions.length - 1) { current++; renderQuestion(); return; }
      if (window.confirm('Predati test i prikazati rješenja?')) renderResults();
    });
    nav.append(next);
    root.append(nav);
  }

  function score(question, answer) {
    const max = question.sourcePoints;
    if (question.type === 'text') return answer.text.trim().toLowerCase() === question.correctText.toLowerCase() ? max : 0;
    if (question.type === 'single') return answer.selected.length === 1 && question.correctAnswers.includes(answer.selected[0]) ? max : 0;
    if (question.type === 'multiple') {
      const sum = answer.selected.reduce((total, i) => total + (question.correctAnswers.includes(i)
        ? question.scoring.correctSelection : question.scoring.incorrectSelection), 0);
      return Math.max(0, Math.min(max, sum));
    }
    const expected = question.type === 'fields' ? question.fields.map(f => f.correct) : question.correctOrder;
    const choices = question.type === 'fields' ? question.fields.map(f => f.choices) : question.options;
    const correct = expected.filter((value, index) => answer.values[index] !== undefined && answer.values[index] !== '' && choices[index].indexOf(value) === Number(answer.values[index])).length;
    return max * correct / expected.length;
  }

  function responseText(question, answer) {
    if (question.type === 'text') return answer.text || 'Nije odgovoreno';
    if (question.type === 'single' || question.type === 'multiple') {
      return answer.selected.map(i => question.options[i]).join(', ') || 'Nije odgovoreno';
    }
    return answer.values.map((v, i) => {
      const choices = question.type === 'fields' ? question.fields[i].choices : question.options;
      return `${i + 1}. ${choices[Number(v)] ?? 'Nije odgovoreno'}`;
    }).join(' · ');
  }

  function solutionText(question) {
    if (question.type === 'text') return question.correctText;
    if (question.type === 'single' || question.type === 'multiple') return question.correctAnswers.map(i => question.options[i]).join(', ');
    return (question.type === 'fields' ? question.fields.map(f => f.correct) : question.correctOrder).join(' → ');
  }

  function renderResults() {
    root.replaceChildren();
    const total = questions.reduce((sum, question, i) => sum + score(question, answers[i]), 0);
    const maximum = questions.reduce((sum, question) => sum + question.sourcePoints, 0);
    const summary = node('section', undefined, 'test-summary');
    summary.append(node('h2', `Rezultat: ${total.toLocaleString('hr-HR', {maximumFractionDigits: 2})} / ${maximum} bodova`));
    summary.append(node('p', 'Pregled svih pitanja, odgovora i objašnjenja.'));
    root.append(summary);
    questions.forEach((question, i) => {
      const card = node('section', undefined, 'test-result-card');
      card.append(node('h3', `${i + 1}. ${question.title} · ${score(question, answers[i]).toLocaleString('hr-HR', {maximumFractionDigits:2})}/${question.sourcePoints} bodova`));
      showPrompt(question, card);
      card.append(node('h4', 'Tvoj odgovor'));
      card.append(node('p', responseText(question, answers[i])));
      card.append(node('h4', 'Točan odgovor'));
      card.append(node('p', solutionText(question)));
      const explanation = node('div', undefined, 'test-explanation');
      explanation.append(node('strong', 'Objašnjenje'));
      explanation.append(node('p', question.explanation));
      card.append(explanation);
      root.append(card);
    });
    const repeat = node('button', 'Ponovi test', 'primary');
    repeat.addEventListener('click', () => {
      answers.forEach(a => { a.selected = []; a.values = []; a.text = ''; });
      current = 0;
      renderQuestion();
    });
    root.append(repeat);
  }

  start.addEventListener('click', () => {
    if (!questions.length) { root.textContent = 'Nema pitanja.'; return; }
    start.hidden = true;
    renderQuestion();
  });
}
