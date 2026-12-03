// Only new catalogue IDs are eligible for compaction. Legacy and edited records stay intact.
const VocabularyCatalog = (() => {
  const normalize = term => String(term).normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ');
  const rows = new Map();
  for (const [term, ja, group, source, pronunciation] of window.englishCatalogRows || []) {
    const kind = group === 3 ? 'phrases' : 'words';
    const id = 'els-en-' + term;
    rows.set(id, {id, term, ja, stage: group, kind, checked: false, source, ...(pronunciation?{pronunciation}:{})});
  }
  function hydrate(state) {
    const all = [...state.words, ...state.phrases];
    const terms = new Set(all.map(w => normalize(w.term)));
    const ids = new Set(all.map(w => w.id));
    const result = {...state, words: [...state.words], phrases: [...state.phrases]};
    for (const row of rows.values()) {
      if (!terms.has(normalize(row.term)) && !ids.has(row.id)) result[row.kind].push({...row});
    }
    return result;
  }
  function personal(row) {
    const original = rows.get(row.id);
    return !original || Object.keys(original).length !== Object.keys(row).length ||
      Object.keys(row).some(k => row[k] !== original[k]);
  }
  function compact(state) {
    return {...state, words: state.words.filter(personal), phrases: state.phrases.filter(personal)};
  }
  return {hydrate, compact};
})();
