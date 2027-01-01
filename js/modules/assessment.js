export function assessmentView(mode, questions) {
  const title = mode === 'quiz' ? '🧠 Kviz za vježbu' : '🏆 Probni natjecateljski test';
  const description = mode === 'quiz'
    ? 'Odgovor i objašnjenje prikazuju se nakon svakog pitanja.'
    : 'Odgovori i objašnjenja prikazuju se tek nakon predaje cijelog testa. Ovo nije sigurno službeno natjecanje.';

  return `<h1>${title}</h1><p class="muted">${description}</p>
    <div class="panel">
      <label>Razred
        <select id="grade">
          <option value="5">5. OŠ</option>
          <option value="6">6. OŠ</option>
          <option value="7">7. OŠ</option>
          <option value="8">8. OŠ</option>
          <option value="ss">SŠ</option>
        </select>
      </label>
      <button class="primary" id="start">Pokreni</button>
      <div id="exercise" aria-live="polite"></div>
    </div>`;
}
export function setupAssessment(mode, questions) {
  const host = document.getElementById('exercise');
  document.getElementById('start').addEventListener('click', () => {
    const grade = document.getElementById('grade').value;
    const pool = questions.filter(question => {
      if (question.grade === grade) return true;
      return grade === 'ss' && ['ss', 'SŠ', '1S', '2S', '3S', '4S'].includes(question.grade);
    });

    if (!pool.length) {
      host.textContent = 'Za ovaj razred još nema pitanja.';
      return;
    }

    let i = 0;
    let score = 0;
    const picks = [];
    const render = () => {
      host.replaceChildren();
      if (i === pool.length) {
        const h = document.createElement('h2');
        h.textContent = `Rezultat: ${score} / ${pool.length}`;
        host.append(h);
        if (mode === 'competition') {
          pool.forEach((q, n) => {
            const p = document.createElement('p');
            p.textContent = `${n + 1}. ${q.question} | Tvoj odgovor: ${picks[n] === null ? 'Nije odgovoreno' : q.options[picks[n]]} | Točno: ${q.options[q.correct]}. ${q.explanation}`;
            host.append(p);
          });
        }
        return;
      }

      const q = pool[i];
      const h = document.createElement('h2');
      h.textContent = q.question;
      const progress = document.createElement('p');
      progress.className = 'progress';
      progress.textContent = `Pitanje ${i + 1} od ${pool.length} · ${q.topic}`;
      host.append(progress, h);

      let choice = null;
      const options = document.createElement('div');
      options.className = 'answers';
      q.options.forEach((text, n) => {
        const b = document.createElement('button');
        b.className = 'answer';
        b.textContent = `${String.fromCharCode(65 + n)}. ${text}`;
        b.addEventListener('click', () => {
          choice = n;
          options.querySelectorAll('button').forEach(el => el.classList.remove('selected'));
          b.classList.add('selected');
          next.disabled = false;
        });
        options.append(b);
      });
      host.append(options);

      const next = document.createElement('button');
      next.className = 'primary';
      next.disabled = true;
      next.textContent = mode === 'quiz' ? 'Provjeri odgovor' : i === pool.length - 1 ? 'Predaj test' : 'Sljedeće pitanje';
      next.addEventListener('click', () => {
        picks.push(choice);
        if (choice === q.correct) score++;
        if (mode === 'quiz') {
          options.querySelectorAll('button').forEach(b => b.disabled = true);
          next.disabled = true;
          const fb = document.createElement('p');
          fb.className = 'feedback' + (choice === q.correct ? '' : ' bad');
          fb.textContent = `${choice === q.correct ? 'Točno!' : 'Netočno.'} Točan odgovor: ${q.options[q.correct]}. ${q.explanation}`;
          host.append(fb);
          const proceed = document.createElement('button');
          proceed.textContent = i === pool.length - 1 ? 'Prikaži rezultat' : 'Dalje';
          proceed.addEventListener('click', () => {
            i++;
            render();
          });
          host.append(proceed);
        } else {
          i++;
          render();
        }
      });
      host.append(next);
    };
    render();
  });
}
