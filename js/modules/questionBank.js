/** InfLiga: zajednički katalog pitanja. Ne mijenja sadržaj izvornih zadataka. */
const INDEX_URL = 'data/question-index.json';
const LEVELS = ['skolsko', 'zupanijsko', 'drzavno'];

async function readJSON(path) {
  const response = await fetch(path, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`Ne mogu učitati ${path} (HTTP ${response.status}).`);
  return response.json();
}

export async function getQuestionIndex() {
  const index = await readJSON(INDEX_URL);
  if (!Array.isArray(index.collections)) throw new Error('Neispravan indeks pitanja.');
  return index.collections.filter(c => Number.isInteger(c.year) && LEVELS.includes(c.level)
    && c.grade && typeof c.file === 'string' && c.reviewed === true);
}

/** Vrati izvorne podatke uz jedinstvene ID-jeve i metapodatke.
 *  Ne pretvara tipove odgovora, ne mijenja slike niti bodovanje.
 */
export async function loadQuestionBank({ grade, levels, years } = {}) {
  const collections = await getQuestionIndex();
  const selected = collections.filter(c => (!grade || String(c.grade) === String(grade))
    && (!levels?.length || levels.includes(c.level))
    && (!years?.length || years.includes(c.year)));
  const batches = await Promise.all(selected.map(async collection => {
    const questions = await readJSON(collection.file);
    if (!Array.isArray(questions)) throw new Error(`Neispravna pitanja: ${collection.file}`);
    return questions.map((question, position) => ({
      ...question,
      id: question.id || `${collection.year}-${collection.level}-${collection.grade}-${String(position + 1).padStart(3, '0')}`,
      year: collection.year,
      level: collection.level,
      grade: String(collection.grade),
      collectionFile: collection.file,
      verified: collection.reviewed === true && question.status !== 'needs_fix'
    }));
  }));
  const unique = new Map();
  for (const question of batches.flat()) {
    if (!unique.has(question.id)) unique.set(question.id, question);
    else throw new Error(`Duplikat ID-ja pitanja: ${question.id}`);
  }
  return [...unique.values()];
}

export async function getAvailableFilters() {
  const collections = await getQuestionIndex();
  return {
    grades: [...new Set(collections.map(c => String(c.grade)))],
    levels: [...new Set(collections.map(c => c.level))],
    years: [...new Set(collections.map(c => c.year))].sort((a, b) => b - a)
  };
}
