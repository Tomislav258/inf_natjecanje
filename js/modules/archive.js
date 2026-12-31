const YEARS = Array.from({ length: 8 }, (_, index) => 2026 - index);

const LEVELS = [
  ['skolsko', 'ŠKOLSKO'],
  ['zupanijsko', 'ŽUPANIJSKO'],
  ['drzavno', 'DRŽAVNO'],
];

const GRADES = [
  ['5', '5. razred'],
  ['6', '6. razred'],
  ['7', '7. razred'],
  ['8', '8. razred'],
  ['ss', 'Srednje škole'],
];

const DOWNLOAD_ICON = `
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none"
       stroke="currentColor" stroke-width="2.2" stroke-linecap="round"
       stroke-linejoin="round" aria-hidden="true">
    <path d="M12 3v12m-4-4 4 4 4-4" />
    <path d="M4 16v4h16v-4" />
  </svg>
`;

function renderGradeSlots(year, level) {
  return GRADES.map(([grade, caption]) => `
    <div class="archive-slot"
         data-year="${year}" data-level="${level}" data-grade="${grade}">
      <span>${caption}</span>
      <span class="slot-action">Nije dodano</span>
    </div>
  `).join('');
}

function renderLevel(year, level, title) {
  const hasEditionSwitch = year === 2026 && level === 'skolsko';

  return `
    <section class="level">
      <div class="level-heading">
        <h2>${title}</h2>
        ${hasEditionSwitch ? `
          <div class="edition-switch" role="group"
               aria-label="Ispit za školsku razinu 2026">
            <button type="button" data-edition="prvi">1. ispit</button>
            <button type="button" class="active" data-edition="ponovljeno">Ponovljeno</button>
          </div>
        ` : ''}
      </div>
      <div class="grade-list">${renderGradeSlots(year, level)}</div>
    </section>
  `;
}

function renderYear(year, index) {
  return `
    <details class="year-group" id="year-${year}" ${index === 0 ? 'open' : ''}>
      <summary>
        ${year}
        <span class="chevron" aria-hidden="true">⌄</span>
      </summary>
      <div class="level-grid">
        ${LEVELS.map(([level, title]) => renderLevel(year, level, title)).join('')}
      </div>
    </details>
  `;
}

export function archiveView(items) {
  return `
    <section class="archive">
      <div class="archive-intro">
        <h1>📚 Arhiva natjecanja</h1>
        <p>Osnove informatike · Odaberi godinu, razinu i razred. Plavi dokumenti dostupni su za preuzimanje.</p>
      </div>

      <div class="year-nav" aria-label="Odabir godine">
        ${YEARS.map(year => `
          <button type="button" data-jump="${year}">${year}</button>
        `).join('')}
      </div>

      <div class="year-list">
        ${YEARS.map(renderYear).join('')}
      </div>

      <p class="archive-hint">
        Izvor:
        <a href="https://www.azoo.hr/" target="_blank" rel="noopener noreferrer">
          Agencija za odgoj i obrazovanje (AZOO)
        </a>
      </p>
    </section>
  `;
}

export function setupArchive(items) {
  const root = document.querySelector('.archive');
  let edition = 'ponovljeno';

  const indexed = new Map(
    items.map(item => [
      [item.year, item.level, item.grade, item.edition || 'standard'].join('|'),
      item,
    ])
  );

  function getDocument(year, level, grade) {
    // SŠ 2026. ima samo jedan školski ispit. Podržavamo i stari naziv _prvi.
    if (year === '2026' && level === 'skolsko' && grade === 'ss') {
      return indexed.get(`${year}|${level}|${grade}|standard`)
        || indexed.get(`${year}|${level}|${grade}|prvi`);
    }

    const variant = year === '2026' && level === 'skolsko'
      ? edition
      : 'standard';

    return indexed.get(`${year}|${level}|${grade}|${variant}`);
  }

  function renderSlot(slot) {
    const { year, level, grade } = slot.dataset;
    const isRepeated = year === '2026'
      && level === 'skolsko'
      && edition === 'ponovljeno'
      && grade !== 'ss';

    const label = document.createElement('span');
    label.textContent = (grade === 'ss' ? 'Srednje škole' : `${grade}. razred`)
      + (isRepeated ? ' (ponovljeno)' : '');

    slot.replaceChildren(label);
    const item = getDocument(year, level, grade);

    if (!item?.available || !item.pdf) {
      const unavailable = document.createElement('span');
      unavailable.className = 'slot-action';
      unavailable.textContent = 'Nije dodano';
      slot.append(unavailable);
      slot.classList.remove('ready');
      return;
    }

    const link = document.createElement('a');
    link.href = item.pdf;
    link.download = '';
    link.className = 'download';
    link.title = `Preuzmi PDF: ${year}, ${level}, ${grade}`;
    link.setAttribute('aria-label', `Preuzmi PDF: ${year}, ${level}, ${grade}`);

    const icon = document.createElement('span');
    icon.className = 'download-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = DOWNLOAD_ICON;

    link.append(label, icon);
    slot.replaceChildren(link);
    slot.classList.add('ready');
  }

  function update() {
    root.querySelectorAll('.archive-slot').forEach(renderSlot);
  }

  // Otvaranjem jedne godine zatvaraju se sve ostale.
  root.querySelectorAll('.year-group').forEach(group => {
    group.addEventListener('toggle', () => {
      if (!group.open) return;
      root.querySelectorAll('.year-group').forEach(other => {
        if (other !== group) other.open = false;
      });
    });
  });

  // Brzi odabir godine na vrhu arhive.
  root.querySelectorAll('[data-jump]').forEach(button => {
    button.addEventListener('click', () => {
      const group = document.getElementById(`year-${button.dataset.jump}`);
      group.open = true;
      group.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // Ponavljanje vrijedi samo za 5.–8. razred OŠ u školskoj razini 2026.
  root.querySelectorAll('[data-edition]').forEach(button => {
    button.addEventListener('click', () => {
      edition = button.dataset.edition;
      root.querySelectorAll('[data-edition]').forEach(other => {
        other.classList.toggle('active', other === button);
      });
      update();
    });
  });

  update();
}
