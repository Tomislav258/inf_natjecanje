/** InfLiga: generator i prikaz samo aktivnog testa. */
import { getAvailableFilters, loadQuestionBank } from './questionBank.js';
import { generateQuestions } from './testGenerator.js';
import { startTestEngine } from './testEngine.js';
const names = { skolsko: 'Školsko', zupanijsko: 'Županijsko', drzavno: 'Državno' };
const make = (tag, text) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; return e; };
export async function setupTests(root) {
  root.replaceChildren();
  const heading = make('h1', '🎲 Generiraj vlastiti test');
  const description = make('p', 'Odaberi razred, jednu ili više razina, godine i broj pitanja (10–30).');
  const panel = make('section'); panel.className = 'panel';
  const status = make('p'); status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite'); status.style.color = '#66b6ff';
  const form = make('form'); form.className = 'infoliga-generator-form'; panel.append(form, status);
  const testArea = make('section'); testArea.className = 'test-2019'; testArea.hidden = true;
  const testTitle = make('h1', 'Generirani test');
  const back = make('button', '← Natrag na generator'); back.type = 'button';
  const output = make('div'); testArea.append(back, testTitle, output);
  root.append(heading, description, panel, testArea);
  const filters = await getAvailableFilters();
  if (!filters.years.length) { status.textContent = 'Baza još nema dostupnih pitanja.'; return; }
  const gradeLabel = make('label', 'Razred'); const grade = make('select'); grade.name = 'grade';
  filters.grades.forEach(value => { const option = make('option', value === 'ss' ? 'SŠ' : `${value}. razred OŠ`); option.value = value; grade.append(option); });
  gradeLabel.append(grade); form.append(gradeLabel);
  const levelsField = make('fieldset'); levelsField.append(make('legend', 'Razina natjecanja (može više)'));
  const levelInputs = filters.levels.map(level => { const label = make('label'); const input = make('input'); input.type = 'checkbox'; input.value = level; input.checked = true; label.append(input, document.createTextNode(' ' + (names[level] || level))); levelsField.append(label); return input; });
  form.append(levelsField);
  const yearsField = make('fieldset'); yearsField.append(make('legend', 'Godine (može više)'));
  const yearInputs = filters.years.map(year => { const label = make('label'); const input = make('input'); input.type = 'checkbox'; input.value = String(year); input.checked = true; label.append(input, document.createTextNode(' ' + year + '.')); yearsField.append(label); return input; });
  form.append(yearsField);
  const countLabel = make('label', 'Broj pitanja (10–30)'); const count = make('input'); count.type = 'number'; count.min = '10'; count.max = '30'; count.step = '1'; count.value = '10'; count.required = true; countLabel.append(count); form.append(countLabel);
  const modeLabel = make('label', 'Način odabira'); const mode = make('select');
  [['recent','Prednost novijim godinama'],['uniform','Potpuno nasumično'],['balanced','Ravnomjerno po godinama']].forEach(([value,text]) => { const option = make('option', text); option.value = value; mode.append(option); });
  modeLabel.append(mode); form.append(modeLabel);
  const submit = make('button', '🚀 Generiraj test'); submit.type = 'submit'; submit.className = 'primary'; form.append(submit);
  function showGenerator() { output.replaceChildren(); testArea.hidden = true; panel.hidden = false; heading.hidden = false; description.hidden = false; status.textContent = ''; root.scrollIntoView({block:'start'}); }
  back.addEventListener('click', showGenerator);
  form.addEventListener('submit', async event => {
    event.preventDefault(); status.textContent = '';
    const selectedLevels = levelInputs.filter(i => i.checked).map(i => i.value);
    const selectedYears = yearInputs.filter(i => i.checked).map(i => Number(i.value));
    const requested = Number(count.value);
    if (!Number.isInteger(requested) || requested < 10 || requested > 30) { status.textContent = 'Broj pitanja mora biti cijeli broj od 10 do 30.'; return; }
    if (!selectedLevels.length || !selectedYears.length) { status.textContent = 'Odaberi najmanje jednu razinu i jednu godinu.'; return; }
    submit.disabled = true; status.textContent = 'Učitavanje baze pitanja...';
    try {
      const bank = await loadQuestionBank({grade:grade.value, levels:selectedLevels, years:selectedYears});
      const chosen = generateQuestions(bank, {count:requested, grade:grade.value, levels:selectedLevels, years:selectedYears, mode:mode.value});
      output.replaceChildren(); testTitle.textContent = `Generirani test · ${chosen.length} pitanja`;
      startTestEngine(output, chosen, showGenerator);
      panel.hidden = true; heading.hidden = true; description.hidden = true; testArea.hidden = false;
      testArea.scrollIntoView({block:'start'});
    } catch (error) { status.textContent = error.message || 'Ne mogu pokrenuti test.'; console.error(error); }
    finally { submit.disabled = false; }
  });
}
