/**
 * InfLiga: prikaz natjecateljskih zadataka.
 * Podržani su: jedan odgovor, više odgovora, slikovni odgovori
 * i dodatni brojčani odgovor. Rješenja se prikazuju tek nakon predaje.
 */

// Putanje se rješavaju prema lokaciji ovog JS modula, a ne prema URL-u stranice.
// Ovo ispravlja učitavanje slika i na GitHub Pagesu u podmapi repozitorija.
function imageUrl(fileName) {
  return new URL(`../../assets/images/${fileName}`, import.meta.url).href;
}

function makeImage(fileName, description) {
  const image = document.createElement('img');
  image.src = imageUrl(fileName);
  image.alt = description || 'Slika natjecateljskog zadatka';
  image.loading = 'lazy';
  image.addEventListener('error', () => {
    const warning = document.createElement('span');
    warning.className = 'image-error';
    warning.textContent = `Slika nije pronađena: assets/images/${fileName}`;
    image.replaceWith(warning);
  });
  return image;
}

// Izvorni simbol iz PDF-a ugrađen je u kod kako ne bi ovisio o putanji slike.
const COLOR_SYMBOL_DATA = 'data:image/png;base64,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';

function makeSymbolImage(description) {
  const image = document.createElement('img');
  image.src = COLOR_SYMBOL_DATA;
  image.alt = description || 'Znak za bojanje polja';
  image.className = 'inline-color-symbol';
  image.style.width = '24px';
  image.style.height = '32px';
  image.style.objectFit = 'contain';
  image.style.verticalAlign = 'middle';
  image.style.display = 'inline-block';
  image.style.margin = '0 4px';
  return image;
}

// Simbol umećemo točno uz riječ "znak", a ne nakon cijelog pitanja.
function makeQuestionPrompt(question) {
  const paragraph = document.createElement('p');
  paragraph.className = 'test-question-text';
  const marker = 'znak prikazan ispod';

  if (!question.symbolImage || !question.question.includes(marker)) {
    paragraph.textContent = question.question;
    return paragraph;
  }

  const [before, after] = question.question.split(marker);
  paragraph.append(
    document.createTextNode(before + 'znak '),
    makeSymbolImage(question.symbolCaption),
    document.createTextNode(after)
  );
  return paragraph;
}

export function test2019View() {
  return `
    <section class="test-2019">
      <h1>🏆 Testovi: 5. razred OŠ</h1>
      <div class="panel">
        <h2>2019. · Školsko natjecanje · Digitalne kompetencije</h2>
        <p class="muted">
          Deset zadataka prema dostavljenom natjecateljskom PDF-u.
          Pojedini zadaci imaju više odgovora ili slike.
          Točni odgovori i objašnjenja prikazuju se nakon predaje testa.
        </p>
        <p class="muted">
          Bodovanje: pojedini zadaci nose različit broj bodova.
          Kod višestrukog odabira svaki točan označeni odgovor donosi +0,5,
          a svaki pogrešno označeni odgovor −0,5 bodova.
          Slikovni zadatak s dva dijela boduje se zasebno.
        </p>
        <button type="button" class="primary" id="start-2019">Pokreni test</button>
        <div id="test-2019-content" aria-live="polite"></div>
      </div>
    </section>
  `;
}

export function setupTest2019(questions) {
  const start = document.getElementById('start-2019');
  const content = document.getElementById('test-2019-content');
  const answers = questions.map(() => ({ selected: [], number: '' }));
  let position = 0;
  let submitted = false;

  function sameSet(a, b) {
    return a.length === b.length && a.every(value => b.includes(value));
  }

  // Bodovi se računaju po pravilima zapisanima uz svaki zadatak u JSON-u.
  function calculatePoints(question, answer) {
    const rules = question.scoring || { mode: 'single', points: 1 };

    if (rules.mode === 'multiple') {
      let points = 0;
      answer.selected.forEach(index => {
        points += question.correctAnswers.includes(index)
          ? rules.correctSelection
          : rules.incorrectSelection;
      });
      return points;
    }

    const choiceCorrect = sameSet(answer.selected, question.correctAnswers);

    if (rules.mode === 'composite') {
      const numberCorrect = answer.number.trim() === String(question.correctNumber);
      return (choiceCorrect ? rules.choicePoints : 0)
        + (numberCorrect ? rules.numberPoints : 0);
    }

    return choiceCorrect ? rules.points : 0;
  }

  function formatPoints(value) {
    return Number(value.toFixed(2)).toLocaleString('hr-HR', {
      maximumFractionDigits: 2,
    });
  }

  function addImages(target, images, altTexts = []) {
    if (!images?.length) return;
    const gallery = document.createElement('div');
    gallery.className = 'test-question-images';
    images.forEach((path, index) => {
      gallery.append(makeImage(path, altTexts[index]));
    });
    target.append(gallery);
  }

  function renderQuestion() {
    content.replaceChildren();
    const question = questions[position];
    const answer = answers[position];

    const progress = document.createElement('p');
    progress.className = 'progress';
    progress.textContent = `Zadatak ${position + 1} od ${questions.length} · ${question.topic}`;

    const heading = document.createElement('h3');
    heading.textContent = `${question.sourceQuestion}. ${question.title}`;

    const prompt = makeQuestionPrompt(question);
    content.append(progress, heading, prompt);
    addImages(content, question.questionImages, question.imageAlt);

    const multiple = question.type === 'multiple';
    const choices = document.createElement('fieldset');
    choices.className = 'test-choices';
    const legend = document.createElement('legend');
    legend.textContent = multiple ? 'Odaberi sve točne odgovore:' : 'Odaberi jedan odgovor:';
    choices.append(legend);

    question.options.forEach((option, index) => {
      const label = document.createElement('label');
      label.className = 'test-choice';
      const input = document.createElement('input');
      input.type = multiple ? 'checkbox' : 'radio';
      input.name = `question-${position}`;
      input.checked = answer.selected.includes(index);
      input.addEventListener('change', () => {
        if (multiple) {
          answer.selected = input.checked
            ? [...answer.selected, index]
            : answer.selected.filter(value => value !== index);
        } else {
          answer.selected = [index];
        }
      });
      const details = document.createElement('span');
      details.className = 'test-option-content';
      const text = document.createElement('span');
      text.textContent = `${String.fromCharCode(65 + index)}. ${option.text || ''}`;
      details.append(text);
      if (option.image) details.append(makeImage(option.image, option.text));
      label.append(input, details);
      choices.append(label);
    });
    content.append(choices);

    if (question.numberPrompt) {
      const label = document.createElement('label');
      label.className = 'test-number-label';
      label.textContent = question.numberPrompt;
      const field = document.createElement('input');
      field.type = 'number';
      field.min = '0';
      field.step = '1';
      field.value = answer.number;
      field.addEventListener('input', () => { answer.number = field.value; });
      label.append(field);
      content.append(label);
    }

    const navigation = document.createElement('div');
    navigation.className = 'test-navigation';
    if (position > 0) {
      const previous = document.createElement('button');
      previous.type = 'button';
      previous.textContent = '← Prethodno';
      previous.addEventListener('click', () => { position--; renderQuestion(); });
      navigation.append(previous);
    }

    const next = document.createElement('button');
    next.type = 'button';
    next.className = 'primary';
    next.textContent = position === questions.length - 1 ? 'Predaj test' : 'Sljedeće →';
    next.addEventListener('click', () => {
      if (position < questions.length - 1) {
        position++;
        renderQuestion();
        return;
      }
      const unanswered = answers.filter((item, index) =>
        item.selected.length === 0 || (questions[index].numberPrompt && !item.number.trim())
      ).length;
      if (unanswered && !window.confirm(`Nedovršenih zadataka: ${unanswered}. Predati test?`)) return;
      submitted = true;
      renderResults();
    });
    navigation.append(next);
    content.append(navigation);
  }

  function renderResults() {
    if (!submitted) return;
    content.replaceChildren();

    const maximum = questions.reduce((sum, question) => sum + question.points, 0);
    const score = questions.reduce((sum, question, index) =>
      sum + calculatePoints(question, answers[index]), 0);

    const summary = document.createElement('section');
    summary.className = 'test-summary';
    const heading = document.createElement('h2');
    heading.textContent = `Rezultat: ${formatPoints(score)} / ${formatPoints(maximum)} bodova`;
    const caption = document.createElement('p');
    caption.textContent = 'Pregled svih zadataka, tvojih odgovora i točnih rješenja.';
    summary.append(heading, caption);
    content.append(summary);

    questions.forEach((question, index) => {
      const answer = answers[index];
      const earned = calculatePoints(question, answer);
      const section = document.createElement('section');
      section.className = 'test-result-card';

      const header = document.createElement('div');
      header.className = 'test-result-header';
      const title = document.createElement('h3');
      title.textContent = `${index + 1}. ${question.title}`;
      const badge = document.createElement('span');
      badge.className = 'test-score-badge';
      badge.textContent = `${formatPoints(earned)} / ${formatPoints(question.points)} bodova`;
      header.append(title, badge);
      section.append(header);

      const prompt = makeQuestionPrompt(question);
      section.append(prompt);
      addImages(section, question.questionImages, question.imageAlt);

      const legend = document.createElement('p');
      legend.className = 'muted';
      legend.textContent = 'Zeleno: točno · Crveno: netočno označeno · Plavo: tvoj odabir';
      section.append(legend);

      const options = document.createElement('div');
      options.className = 'test-review-options';

      question.options.forEach((option, optionIndex) => {
        const chosen = answer.selected.includes(optionIndex);
        const correct = question.correctAnswers.includes(optionIndex);
        const row = document.createElement('div');
        row.className = 'test-review-option';
        if (correct) row.classList.add('is-correct');
        if (chosen && !correct) row.classList.add('is-wrong');
        if (chosen) row.classList.add('is-chosen');

        const content = document.createElement('div');
        content.className = 'test-option-content';
        const text = document.createElement('strong');
        text.textContent = `${String.fromCharCode(65 + optionIndex)}. ${option.text || ''}`;
        content.append(text);
        if (option.image) content.append(makeImage(option.image, option.text));

        const status = document.createElement('span');
        status.className = 'test-review-status';
        status.textContent = correct
          ? (chosen ? '✓ Točno odabrano' : '✓ Točan odgovor')
          : (chosen ? '✕ Netočno odabrano' : '');
        row.append(content, status);
        options.append(row);
      });
      section.append(options);

      if (question.numberPrompt) {
        const number = document.createElement('div');
        number.className = 'test-number-review';
        const numberCorrect = answer.number.trim() === String(question.correctNumber);
        number.textContent = `${question.numberPrompt} Tvoj odgovor: ${answer.number || 'nije upisan'}. `
          + `Točno: ${question.correctNumber}. `
          + `${numberCorrect ? '✓' : '✕'} `
          + `(${numberCorrect ? question.scoring.numberPoints : 0} / ${question.scoring.numberPoints} bodova)`;
        section.append(number);
      }

      const explanation = document.createElement('div');
      explanation.className = 'test-explanation';
      const explanationTitle = document.createElement('strong');
      explanationTitle.textContent = 'Zašto je to točno?';
      const explanationText = document.createElement('p');
      explanationText.textContent = question.explanation;
      explanation.append(explanationTitle, explanationText);
      section.append(explanation);

      if (question.scoring?.allocationNote) {
        const allocation = document.createElement('p');
        allocation.className = 'muted';
        allocation.textContent = question.scoring.allocationNote;
        section.append(allocation);
      }
      if (question.adaptation) {
        const note = document.createElement('p');
        note.className = 'muted';
        note.textContent = question.adaptation;
        section.append(note);
      }
      content.append(section);
    });

    const restart = document.createElement('button');
    restart.type = 'button';
    restart.textContent = 'Ponovi test';
    restart.addEventListener('click', () => {
      answers.forEach(item => { item.selected = []; item.number = ''; });
      position = 0;
      submitted = false;
      renderQuestion();
    });
    content.append(restart);
  }

  start.addEventListener('click', () => {
    if (!questions.length) {
      content.textContent = 'Nema pitanja za ovaj test.';
      return;
    }
    start.hidden = true;
    renderQuestion();
  });
}
