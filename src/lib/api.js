/* Browser-only storage. These functions never make network requests. */
import { SLOTS, SLOT_BY_KEY } from './content.js';
export const DEFAULT_PASSKEY = 'ma4admin';
const PASSKEY = 'ma4.local.passkey.v1';
const SESSION = 'ma4.local.session.v1';
export const MEDIA_KEY = 'ma4.local.media.v1';
export const MAX_MEDIA_MB = Object.freeze({ image: 20, video: 300 });
const CHANGE_KEY = 'ma4.local.media.changed.v2';
export { CHANGE_KEY };
const DB_NAME = 'ma4-gallery';
const STORE = 'media';
const TYPES = { image: ['image/jpeg', 'image/png', 'image/webp'], video: ['video/mp4', 'video/webm', 'video/quicktime'] };
export class ApiError extends Error {
  constructor(message, status = 0) { super(message); this.status = status; }
}
function storageError(err) {
  if (err?.name === 'QuotaExceededError') return new ApiError('Browser storage is full. Delete an old file or use a smaller file.');
  return new ApiError('Browser storage is unavailable. Enable site storage and use a normal browser window.');
}
function read(key, store = 'localStorage') {
  try { return window[store].getItem(key); } catch (err) { throw storageError(err); }
}
function write(key, value, store = 'localStorage') {
  try { window[store].setItem(key, value); } catch (err) { throw storageError(err); }
}
function clearSession() {
  try { window.sessionStorage.removeItem(SESSION); } catch (err) { throw storageError(err); }
}
const passkey = () => read(PASSKEY) ?? DEFAULT_PASSKEY;
const authed = () => read(SESSION, 'sessionStorage') === passkey();
function requireSession() { if (!authed()) throw new ApiError('Please log in again.', 401); }
function rawItems() {
  const stored = read(MEDIA_KEY);
  if (!stored) return [];
  try { const items = JSON.parse(stored); if (Array.isArray(items)) return items; } catch {}
  throw new ApiError('Saved gallery data is invalid. Clear this site’s gallery storage to reset it.');
}
// Store binary files directly, not Base64. Import existing gallery records once.
let databasePromise;
function openDatabase() {
  if (!databasePromise) {
    databasePromise = new Promise((resolve, reject) => {
      let request, migrationError, migrated = false;
      try { request = window.indexedDB.open(DB_NAME, 1); }
      catch (err) { reject(storageError(err)); return; }
      request.onupgradeneeded = () => {
        try {
          const store = request.result.createObjectStore(STORE, { keyPath: 'id' });
          for (const item of rawItems()) store.put(item);
          migrated = true;
        } catch (err) { migrationError = err; request.transaction.abort(); }
      };
      request.onerror = () => reject(migrationError || storageError(request.error));
      request.onblocked = () => reject(new ApiError('Gallery storage is busy. Close other website tabs and retry.'));
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => { db.close(); databasePromise = undefined; };
        // Only remove legacy data after the upgrade transaction has committed.
        if (migrated) { try { window.localStorage.removeItem(MEDIA_KEY); } catch {} }
        resolve(db);
      };
    }).catch(err => { databasePromise = undefined; throw err; });
  }
  return databasePromise;
}
async function mediaOperation(mode, operation) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(STORE, mode);
      const request = operation(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(storageError(tx.error || request.error));
    } catch (err) { reject(storageError(err)); }
  });
}
// Reuse document-local object URLs, and release them when files are deleted.
const objectUrls = new Map();
export async function readMedia() {
  const items = await mediaOperation('readonly', store => store.getAll());
  const ids = new Set(items.map(item => item.id));
  for (const [id, url] of objectUrls) {
    if (!ids.has(id)) { URL.revokeObjectURL(url); objectUrls.delete(id); }
  }
  items.sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0));
  const previews = items.map(({ blob, ...item }) => {
    if (!blob) return item; // Legacy data URL imported from localStorage.
    if (!objectUrls.has(item.id)) objectUrls.set(item.id, URL.createObjectURL(blob));
    return { ...item, url: objectUrls.get(item.id) };
  });
  return Object.fromEntries(SLOTS.map(slot => [slot.key, { ...slot, items: previews.filter(item => item.category === slot.key) }]));
}
export async function api(url, { method = 'GET', json = {} } = {}) {
  if (url === '/api/admin/session') return { authed: authed(), usingDefault: passkey() === DEFAULT_PASSKEY };
  if (url === '/api/admin/login' && method === 'POST') {
    if (json.passkey !== passkey()) throw new ApiError('Incorrect passkey.', 400);
    write(SESSION, passkey(), 'sessionStorage'); return { ok: true };
  }
  if (url === '/api/admin/logout' && method === 'POST') { clearSession(); return { ok: true }; }
  requireSession();
  if (url === '/api/admin/media' && method === 'GET') return readMedia();
  if (url === '/api/admin/passkey' && method === 'POST') {
    if (json.current !== passkey()) throw new ApiError('Current passkey is incorrect.', 400);
    if (typeof json.next !== 'string' || json.next.length < 6 || json.next.length > 100) throw new ApiError('Use 6–100 characters.');
    write(PASSKEY, json.next); write(SESSION, json.next, 'sessionStorage'); return { ok: true };
  }
  if (url.startsWith('/api/admin/media/') && method === 'DELETE') {
    const id = decodeURIComponent(url.slice('/api/admin/media/'.length));
    await mediaOperation('readwrite', store => store.delete(id)); return { ok: true };
  }
  throw new ApiError('Unknown local action.', 404);
}
export async function uploadMedia(category, file, onProgress = () => {}) {
  requireSession();
  const slot = Object.hasOwn(SLOT_BY_KEY, category) ? SLOT_BY_KEY[category] : null;
  if (!slot || !TYPES[slot.type].includes(file.type)) throw new ApiError('Unsupported file type for this category.');
  const maxMB = MAX_MEDIA_MB[slot.type];
  if (!file.size || file.size > maxMB * 1024 * 1024) throw new ApiError(`Choose a non-empty file up to ${maxMB} MB.`);
  onProgress(0);
  // IndexedDB stores the File/Blob directly, so large videos need no Base64 conversion.
  const item = { id: crypto.randomUUID(), category, name: file.name, type: slot.type, blob: file, createdAt: Date.now() };
  await mediaOperation('readwrite', store => store.add(item));
  onProgress(1);
  const { blob, ...metadata } = item;
  return metadata;
}
export function notifyMediaChanged() {
  // The lightweight localStorage signal refreshes galleries in other open tabs.
  try { window.localStorage.setItem(CHANGE_KEY, crypto.randomUUID()); } catch {}
  window.dispatchEvent(new Event('ma4-media-changed'));
}
