// Saved study sets live ONLY in this browser (localStorage), and only when the
// student clicks "Save on this device". Nothing is saved on the server.
const KEY = 'ala-saved-sets';

export function loadSaved() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function write(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

export function saveSet(study) {
  const id = `set-${Date.now()}`;
  const entry = { ...study, id, savedAt: new Date().toISOString() };
  const list = [entry, ...loadSaved()].slice(0, 20);
  if (!write(list)) throw new Error('Could not save on this device. Your browser may be blocking storage, or it is full.');
  return { list, id };
}

export function deleteSet(id) {
  const list = loadSaved().filter((s) => s.id !== id);
  write(list);
  return list;
}

export function deleteAll() {
  write([]);
  return [];
}
