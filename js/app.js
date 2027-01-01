// InfLiga: navigacija i zasebni moduli.
const app = document.getElementById('app');
const themeButton = document.getElementById('theme');
document.body.classList.add('dark');
themeButton?.addEventListener('click', () => document.body.classList.toggle('dark'));

async function loadData(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Neuspjelo učitavanje: ${path}`);
  return response.json();
}
function homeView() {
  return `<section class="hero"><h1>Dobrodošli u InfLigu</h1><p>Pripremi se za natjecanja iz informatike uz arhivu zadataka, interaktivne kvizove i probne natjecateljske testove.</p></section>
  <div class="grid"><article class="card"><h2>📚 Arhiva</h2><p>Pronađi zadatke s prethodnih natjecanja po godini, razredu i razini.</p><a href="#archive">Otvori arhivu →</a></article>
  <article class="card"><h2>🧠 Kvizovi</h2><p>Uvježbaj natjecateljske zadatke uz točne odgovore i objašnjenja.</p><a href="#quiz">Pokreni kviz →</a></article>
  <article class="card"><h2>🏆 Testovi</h2><p>Riješi originalni ili generirani test pa pregledaj bodove i rješenja.</p><a href="#competition">Pokreni test →</a></article></div>`;
}
function testsMenu() {
  return `<section class="hero"><h1>🏆 Testovi</h1><p>Odaberi originalno natjecanje ili sastavi vlastiti test iz baze pitanja.</p></section>
  <div class="grid">
    <article class="card"><h2>📘 Originalni testovi</h2><p>Izvorni redoslijed zadataka po godinama.</p>
      <p><a href="#test2019">Školsko 2019. · 5. razred →</a></p>
      <p><a href="#test2020">Školsko 2020. · 5. razred →</a></p>
      <p><a href="#test2021">Školsko 2021. · 5. razred →</a></p></article>
    <article class="card"><h2>🎲 Vlastiti test</h2><p>Odaberi razred, više razina, godine i od 10 do 30 pitanja.</p>
      <a href="#generator">Generiraj vlastiti test →</a></article>
  </div>`;
}
async function route() {
  const page = location.hash.slice(1) || 'home';
  try {
    if (page === 'home') { app.innerHTML = homeView(); return; }
    if (page === 'archive') {
      const { archiveView, setupArchive } = await import('./modules/archive.js');
      const items = await loadData('data/archive.json');
      app.innerHTML = archiveView(items); setupArchive(items); return;
    }
    if (page === 'competition') { app.innerHTML = testsMenu(); return; }
    if (page === 'generator') {
      const { setupTests } = await import('./modules/tests.js');
      app.innerHTML = '<p><a href="#competition">← Natrag na testove</a></p><div id="infoliga-tests"></div>';
      await setupTests(document.getElementById('infoliga-tests'));
      return;
    }
    if (page === 'test2019') {
      const { test2019View, setupTest2019 } = await import('./modules/test2019.js');
      const questions = await loadData('data/2019_skolsko_5_questions.json');
      app.innerHTML = '<p><a href="#competition">← Svi testovi</a></p>' + test2019View();
      setupTest2019(questions); return;
    }
    if (page === 'test2020' || page === 'test2021') {
      const year = page === 'test2020' ? '2020' : '2021';
      const module = await import(`./modules/test${year}.js`);
      const questions = await loadData(`data/questions/${year}/skolsko/5.json`);
      app.innerHTML = '<p><a href="#competition">← Svi testovi</a></p>' + module[`test${year}View`]();
      module[`setupTest${year}`](questions); return;
    }
    if (page === 'quiz') {
      const { assessmentView, setupAssessment } = await import('./modules/assessment.js');
      const questions = await loadData('data/questions.json');
      app.innerHTML = assessmentView('quiz', questions);
      setupAssessment('quiz', questions); return;
    }
    location.hash = '#home';
  } catch (error) {
    console.error(error);
    app.textContent = 'Stranica se nije mogla učitati. Provjeri datoteke i lokalni poslužitelj.';
  }
}
window.addEventListener('hashchange', route);
route();
