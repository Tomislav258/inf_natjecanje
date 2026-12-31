// Moduli se učitavaju tek kada korisnik otvori odgovarajuću stranicu.
// Ako nedostaje datoteka testa, početna stranica i arhiva i dalje rade.

const app = document.getElementById('app');
const themeButton = document.getElementById('theme');

// Tamna tema uključena je pri svakom otvaranju stranice.
document.body.classList.add('dark');

themeButton.addEventListener('click', () => {
  document.body.classList.toggle('dark');
});

async function loadData(path) {
  const response = await fetch(path);

  if (!response.ok) {
    throw new Error(`Neuspjelo učitavanje: ${path}`);
  }

  return response.json();
}

function homeView() {
  return `
    <section class="hero">
      <h1>Dobrodošli u InfLigu</h1>
      <p>
        Pripremi se za natjecanja iz informatike uz arhivu zadataka,
        interaktivne kvizove i probne natjecateljske testove.
      </p>
    </section>

    <div class="grid">
      <a class="card" href="#archive">
        <h2>📚 Arhiva</h2>
        <p>Pronađi zadatke s prethodnih natjecanja po godini, razredu i razini.</p>
        <span class="card-action">Otvori arhivu →</span>
      </a>

      <a class="card" href="#quiz">
        <h2>🧠 Kvizovi</h2>
        <p>Uvježbaj natjecateljske zadatke uz točne odgovore i objašnjenja.</p>
        <span class="card-action">Pokreni kviz →</span>
      </a>

      <a class="card" href="#competition">
        <h2>🏆 Testovi</h2>
        <p>Provjeri spremnost za natjecanje: riješi test pa pregledaj bodove i rješenja.</p>
        <span class="card-action">Pokreni test →</span>
      </a>
    </div>
  `;
}

async function route() {
  const page = location.hash.slice(1) || 'home';

  try {
    if (page === 'home') {
      app.innerHTML = homeView();
      return;
    }

    if (page === 'archive') {
      const { archiveView, setupArchive } = await import('./modules/archive.js');
      const items = await loadData('data/archive.json');
      app.innerHTML = archiveView(items);
      setupArchive(items);
      return;
    }

    if (page === 'competition') {
      const { test2019View, setupTest2019 } = await import('./modules/test2019.js');
      const questions = await loadData('data/2019_skolsko_5_questions.json');
      app.innerHTML = test2019View();
      setupTest2019(questions);
      return;
    }

    if (page === 'quiz') {
      const { assessmentView, setupAssessment } = await import('./modules/assessment.js');
      const questions = await loadData('data/questions.json');
      const mode = 'quiz';

      app.innerHTML = assessmentView(mode, questions);
      setupAssessment(mode, questions);
      return;
    }

    location.hash = '#home';
  } catch (error) {
    console.error(error);
    app.textContent = page === 'competition'
      ? 'Test se nije mogao učitati. Provjeri jesu li test2019.js u js/modules/ i 2019_skolsko_5_questions.json u data/.'
      : 'Stranica se nije mogla učitati. Provjeri datoteke i lokalni poslužitelj.';
  }
}

window.addEventListener('hashchange', route);
route();
