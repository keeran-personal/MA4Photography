import test from 'node:test';
import assert from 'node:assert/strict';
import { api, uploadMedia, MAX_MEDIA_MB } from '../src/lib/api.js';
class Storage {
  values = new Map();
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { this.values.set(key, String(value)); }
  removeItem(key) { this.values.delete(key); }
}
globalThis.window = { localStorage: new Storage(), sessionStorage: new Storage() };
test('local login, passkey change, and upload limit validation', async () => {
  assert.deepEqual(MAX_MEDIA_MB, { image:20, video:300 });
  assert.equal((await api('/api/admin/session')).authed, false);
  await assert.rejects(api('/api/admin/media'), {status:401});
  await assert.rejects(api('/api/admin/login',{method:'POST',json:{passkey:'wrong'}}), /Incorrect/);
  await api('/api/admin/login',{method:'POST',json:{passkey:'ma4admin'}});
  assert.equal((await api('/api/admin/session')).authed,true);
  await assert.rejects(uploadMedia('wedding',{type:'image/jpeg',size:20*1024*1024+1}), /20 MB/);
  await assert.rejects(uploadMedia('candidvideo',{type:'video/mp4',size:300*1024*1024+1}), /300 MB/);
  await assert.rejects(uploadMedia('wedding',{type:'video/mp4',size:3}), /Unsupported/);
  await assert.rejects(uploadMedia('wedding',{type:'image/jpeg',size:0}), /non-empty/);
  await api('/api/admin/passkey',{method:'POST',json:{current:'ma4admin',next:'new-local-pass'}});
  assert.equal((await api('/api/admin/session')).usingDefault,false);
  await api('/api/admin/logout',{method:'POST'});
  assert.equal((await api('/api/admin/session')).authed,false);
  await assert.rejects(api('/api/admin/login',{method:'POST',json:{passkey:'ma4admin'}}), /Incorrect/);
  await api('/api/admin/login',{method:'POST',json:{passkey:'new-local-pass'}});
  assert.equal((await api('/api/admin/session')).authed,true);
});
