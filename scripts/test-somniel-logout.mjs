import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import {
  SomnielIdentity, SHARED_SESSION_KEY, SHARED_SESSION_TS_KEY, SHARED_EPOCH_KEY,
  USERNAME_KEY, LOGOUT_TOMBSTONE_KEY, KEEP_SIGNED_IN_KEY,
  writeUsernameCache, readUsernameCache, clearStaleSharedIdentity
} from '../public/somniel-login/v1/identity.mjs';

// --- browser stubs -------------------------------------------------------
const makeStorage = () => {
  const map = new Map();
  return {
    map,
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: k => map.delete(k)
  };
};
let local, session, cookies, events;
function resetBrowser(hostname = 'www.somniel.com') {
  local = makeStorage(); session = makeStorage(); cookies = new Map(); events = [];
  globalThis.localStorage = local;
  globalThis.sessionStorage = session;
  globalThis.location = { hostname, protocol: 'https:', origin: 'https://' + hostname };
  globalThis.document = {
    get cookie() { return [...cookies.entries()].map(([k, v]) => k + '=' + v).join('; '); },
    set cookie(row) {
      const [pair, ...attrs] = String(row).split(';').map(x => x.trim());
      const eq = pair.indexOf('=');
      const name = pair.slice(0, eq), value = pair.slice(eq + 1);
      if (attrs.some(a => /^Max-Age=0$/i.test(a))) cookies.delete(name);
      else cookies.set(name, value);
    }
  };
  globalThis.dispatchEvent = event => { events.push(event.type); return true; };
  // Shellagram's other account must survive every Somniel logout.
  local.setItem('shellagram.session.other-account', 'keep-me');
  session.setItem('shellagram.session.other-account', 'keep-me');
}
const assertShellagramKept = () => {
  assert.equal(local.getItem('shellagram.session.other-account'), 'keep-me');
  assert.equal(session.getItem('shellagram.session.other-account'), 'keep-me');
};

let now = 1000, sequence = 0, logoutCalls = 0;
const fetcher = async url => {
  const u = new URL(url);
  if (u.pathname.endsWith('/logout')) { logoutCalls++; return { ok: true, status: 200, json: async () => ({}) }; }
  sequence++;
  return {
    ok: true, status: 200,
    json: async () => ({
      access_token: 'access-' + sequence,
      refresh_token: 'refresh-' + sequence,
      expires_in: 3600,
      user: { id: 'user-1' }
    })
  };
};
const sharedIdentity = () => new SomnielIdentity(fetcher, () => now, local, { sessionKey: SHARED_SESSION_KEY });

test('signOut stamps tombstone and clears shared/ts/epoch/username/keep storage+cookies', async () => {
  resetBrowser(); now = 1000; logoutCalls = 0;
  local.setItem(KEEP_SIGNED_IN_KEY, '1');
  const id = sharedIdentity();
  await id.signIn('a@example.invalid', 'password-1');
  assert.equal(local.getItem(SHARED_EPOCH_KEY), '1000');
  assert.ok(local.getItem(SHARED_SESSION_KEY));
  assert.equal(cookies.get(SHARED_EPOCH_KEY), '1000');
  assert.ok(cookies.get(SHARED_SESSION_KEY));
  assert.equal(writeUsernameCache('marcusdhaynes'), true);
  assert.equal(readUsernameCache(), 'marcusdhaynes');

  now = 2000;
  const ts = await id.signOut();
  assert.equal(ts, 2000);
  assert.equal(logoutCalls, 1);
  assert.equal(id.signedIn, false);
  assert.equal(local.getItem(LOGOUT_TOMBSTONE_KEY), '2000');
  assert.equal(cookies.get(LOGOUT_TOMBSTONE_KEY), '2000');
  for (const key of [SHARED_SESSION_KEY, SHARED_SESSION_TS_KEY, SHARED_EPOCH_KEY, USERNAME_KEY, KEEP_SIGNED_IN_KEY]) {
    assert.equal(local.getItem(key), null, key + ' storage cleared');
    assert.equal(cookies.has(key), false, key + ' cookie expired');
  }
  assert.equal(readUsernameCache(), null);
  assert.ok(events.includes('somniel-identity-signout'));
  assertShellagramKept();
});

test('stale tab store/authenticatedToken abort after logout, fresh login elsewhere survives', async () => {
  resetBrowser(); now = 3000;
  local.setItem(KEEP_SIGNED_IN_KEY, '1');
  const first = sharedIdentity();
  await first.signIn('a@example.invalid', 'password-1');
  const stale = sharedIdentity();
  assert.equal(await stale.restore(), true);

  now = 4000;
  await first.signOut();
  assert.equal(stale.signedIn, false);
  stale.store();
  assert.equal(local.getItem(SHARED_SESSION_KEY), null, 'stale store must not resurrect');
  await assert.rejects(stale.authenticatedToken({ forceRefresh: true }), /Session ended/);
  assert.equal(local.getItem(SHARED_SESSION_KEY), null);

  // Fresh login after the tombstone: epoch moves past it.
  now = 5000;
  local.setItem(KEEP_SIGNED_IN_KEY, '1');
  const fresh = sharedIdentity();
  await fresh.signIn('a@example.invalid', 'password-1');
  assert.equal(local.getItem(SHARED_EPOCH_KEY), '5000');
  const freshToken = local.getItem(SHARED_SESSION_KEY);
  assert.ok(freshToken);
  stale.store();
  assert.equal(local.getItem(SHARED_SESSION_KEY), freshToken, 'stale store must not clobber fresh session');
  assertShellagramKept();
});

test('epoch moves only on fresh login, never on restore or refresh', async () => {
  resetBrowser(); now = 10000;
  local.setItem(KEEP_SIGNED_IN_KEY, '1');
  const id = sharedIdentity();
  await id.signIn('a@example.invalid', 'password-1');
  assert.equal(local.getItem(SHARED_EPOCH_KEY), '10000');

  now = 11000;
  await id.authenticatedToken({ forceRefresh: true });
  assert.equal(local.getItem(SHARED_EPOCH_KEY), '10000', 'refresh keeps epoch');
  assert.equal(local.getItem(SHARED_SESSION_TS_KEY), '11000', 'refresh updates ts');

  now = 12000;
  const restored = sharedIdentity();
  assert.equal(await restored.restore(), true);
  assert.equal(local.getItem(SHARED_EPOCH_KEY), '10000', 'restore keeps epoch');
  assertShellagramKept();
});

test('restore of a tombstoned shared copy signs out and clears it', async () => {
  resetBrowser(); now = 20000;
  local.setItem(SHARED_SESSION_KEY, 'refresh-stale');
  local.setItem(SHARED_SESSION_TS_KEY, '19000');
  local.setItem(SHARED_EPOCH_KEY, '18000');
  local.setItem(USERNAME_KEY, 'marcusdhaynes');
  local.setItem(KEEP_SIGNED_IN_KEY, '1');
  local.setItem(LOGOUT_TOMBSTONE_KEY, '19500');
  const id = sharedIdentity();
  assert.equal(await id.restore(), false);
  assert.equal(id.signedIn, false);
  for (const key of [SHARED_SESSION_KEY, SHARED_SESSION_TS_KEY, SHARED_EPOCH_KEY, USERNAME_KEY, KEEP_SIGNED_IN_KEY]) {
    assert.equal(local.getItem(key), null, key + ' cleared');
  }
  assert.equal(local.getItem(LOGOUT_TOMBSTONE_KEY), '19500', 'tombstone kept');
  assertShellagramKept();
});

test('pre-epoch copy newer than tombstone restores without stamping an epoch', async () => {
  resetBrowser(); now = 30000;
  local.setItem(SHARED_SESSION_KEY, 'refresh-adopted');
  local.setItem(SHARED_SESSION_TS_KEY, '29000');
  local.setItem(LOGOUT_TOMBSTONE_KEY, '28000');
  const id = sharedIdentity();
  assert.equal(await id.restore(), true);
  assert.equal(local.getItem(SHARED_EPOCH_KEY), null, 'restore must not stamp epoch');
  assertShellagramKept();
});

test('clearStaleSharedIdentity preserves a lone re-checked keep flag', () => {
  resetBrowser();
  local.setItem(LOGOUT_TOMBSTONE_KEY, '5000');
  local.setItem(KEEP_SIGNED_IN_KEY, '1');
  assert.equal(clearStaleSharedIdentity(), false);
  assert.equal(local.getItem(KEEP_SIGNED_IN_KEY), '1');
  assertShellagramKept();
});

// --- bridge / relay functional harness -----------------------------------
async function pageScript(path) {
  const html = await readFile(new URL(path, import.meta.url), 'utf8');
  const match = html.match(/<script>([\s\S]*)<\/script>/);
  assert.ok(match, path + ' has inline script');
  return match[1];
}
function runPage(script, { url, storage = makeStorage(), sessionStorage = makeStorage() }) {
  const jar = new Map();
  const replaced = [], forms = [], messages = [], listeners = {};
  const document = {
    get cookie() { return [...jar.entries()].map(([k, v]) => k + '=' + v).join('; '); },
    set cookie(row) {
      const [pair, ...attrs] = String(row).split(';').map(x => x.trim());
      const eq = pair.indexOf('=');
      if (attrs.some(a => /^Max-Age=0$/i.test(a))) jar.delete(pair.slice(0, eq));
      else jar.set(pair.slice(0, eq), pair.slice(eq + 1));
    },
    getElementById: () => ({ textContent: '' }),
    createElement: () => {
      const form = { children: [], appendChild(c) { this.children.push(c); }, setAttribute() {}, submit() { forms.push(this); } };
      return form;
    },
    body: { appendChild() {} },
    referrer: ''
  };
  const parsed = new URL(url);
  const window = {
    localStorage: storage, sessionStorage,
    location: {
      href: url, hostname: parsed.hostname, protocol: parsed.protocol,
      search: parsed.search, origin: parsed.origin,
      replace: target => replaced.push(target)
    },
    parent: null,
    addEventListener: (type, fn) => { listeners[type] = fn; }
  };
  window.parent = window;
  const context = vm.createContext({
    window, document, URL, URLSearchParams, Date, Number, String, Object, console
  });
  vm.runInContext(script, context);
  return { storage, sessionStorage, jar, replaced, forms, messages, listeners, window };
}
const seedShared = (storage, { token = 'refresh-x', ts = 1000, epoch = 1000, tombstone = null } = {}) => {
  storage.setItem(SHARED_SESSION_KEY, token);
  storage.setItem(SHARED_SESSION_TS_KEY, String(ts));
  if (epoch) storage.setItem(SHARED_EPOCH_KEY, String(epoch));
  storage.setItem(USERNAME_KEY, 'marcusdhaynes');
  storage.setItem(KEEP_SIGNED_IN_KEY, '1');
  storage.setItem('shellagram.session.other-account', 'keep-me');
  if (tombstone) storage.setItem(LOGOUT_TOMBSTONE_KEY, String(tombstone));
};

test('bridge logout mode clears github.io copy, stamps tombstone, keeps Shellagram', async () => {
  const script = await pageScript('../public/somniel-login/bridge/index.html');
  const storage = makeStorage();
  seedShared(storage);
  const { replaced, jar } = runPage(script, {
    url: 'https://marcusdhaynes.github.io/Somniel/somniel-login/bridge/?mode=logout&ts=2000&return=' +
      encodeURIComponent('https://www.somniel.com/somniel-login/account/?somniel_logged_out=1'),
    storage
  });
  for (const key of [SHARED_SESSION_KEY, SHARED_SESSION_TS_KEY, SHARED_EPOCH_KEY, USERNAME_KEY, KEEP_SIGNED_IN_KEY]) {
    assert.equal(storage.getItem(key), null, key + ' cleared on github.io');
  }
  assert.equal(storage.getItem(LOGOUT_TOMBSTONE_KEY), '2000');
  assert.equal(jar.get(LOGOUT_TOMBSTONE_KEY), '2000');
  assert.equal(storage.getItem('shellagram.session.other-account'), 'keep-me');
  assert.equal(replaced.length, 1);
  assert.ok(replaced[0].includes('somniel.com'));
  assert.ok(replaced[0].endsWith('#somniel_logged_out'));
});

test('bridge logout never kills a fresh login newer than the tombstone', async () => {
  const script = await pageScript('../public/somniel-login/bridge/index.html');
  const storage = makeStorage();
  seedShared(storage, { ts: 9000, epoch: 9000 });
  runPage(script, {
    url: 'https://marcusdhaynes.github.io/Somniel/somniel-login/bridge/?mode=logout&ts=2000&return=' +
      encodeURIComponent('https://www.somniel.com/'),
    storage
  });
  assert.equal(storage.getItem(SHARED_SESSION_KEY), 'refresh-x');
  assert.equal(storage.getItem(SHARED_EPOCH_KEY), '9000');
});

test('bridge normal mode clears a tombstoned copy instead of adopting it', async () => {
  const script = await pageScript('../public/somniel-login/bridge/index.html');
  const storage = makeStorage();
  seedShared(storage, { ts: 1000, epoch: 1000, tombstone: 2000 });
  const { replaced, forms } = runPage(script, {
    url: 'https://marcusdhaynes.github.io/Somniel/somniel-login/bridge/?return=' +
      encodeURIComponent('https://sdggold.somniel.com/'),
    storage
  });
  assert.equal(forms.length, 0, 'no adopt POST for a tombstoned session');
  assert.equal(storage.getItem(SHARED_SESSION_KEY), null);
  assert.equal(storage.getItem('shellagram.session.other-account'), 'keep-me');
  assert.ok(replaced[0].endsWith('#somniel_nosession'));
});

test('bridge normal mode adopts a fresh session with its epoch', async () => {
  const script = await pageScript('../public/somniel-login/bridge/index.html');
  const storage = makeStorage();
  seedShared(storage, { ts: 9000, epoch: 9000, tombstone: 2000 });
  const { forms } = runPage(script, {
    url: 'https://marcusdhaynes.github.io/Somniel/somniel-login/bridge/?return=' +
      encodeURIComponent('https://sdggold.somniel.com/'),
    storage
  });
  assert.equal(forms.length, 1);
  const fields = Object.fromEntries(forms[0].children.map(c => [c.name, c.value]));
  assert.equal(fields.epoch, '9000');
  assert.equal(fields.ts, '9000');
});

test('relay logout clears, stale set is refused, fresh set is stored', async () => {
  const script = await pageScript('../public/somniel-login/relay/index.html');
  const storage = makeStorage();
  seedShared(storage);
  const { listeners } = runPage(script, {
    url: 'https://marcusdhaynes.github.io/Somniel/somniel-login/relay/',
    storage
  });
  const replies = [];
  const send = data => listeners.message({
    origin: 'https://sdggold.somniel.com',
    source: { postMessage: msg => replies.push(msg) },
    data
  });
  send({ type: 'somniel-session-logout', ts: 2000 });
  assert.equal(storage.getItem(SHARED_SESSION_KEY), null);
  assert.equal(storage.getItem(LOGOUT_TOMBSTONE_KEY), '2000');
  assert.equal(storage.getItem('shellagram.session.other-account'), 'keep-me');

  send({ type: 'somniel-session-set', token: 'refresh-stale', ts: 1500 });
  assert.equal(replies.at(-1).stored, false);
  assert.equal(storage.getItem(SHARED_SESSION_KEY), null);

  send({ type: 'somniel-session-get' });
  assert.equal(replies.at(-1).token, null);

  send({ type: 'somniel-session-set', token: 'refresh-fresh', ts: 3000 });
  assert.equal(replies.at(-1).stored, true);
  send({ type: 'somniel-session-get' });
  assert.equal(replies.at(-1).token, 'refresh-fresh');
});

test('panel/portal/authorize wiring: listeners, sync hide, refresh, cache-bust', async () => {
  const read = path => readFile(new URL(path, import.meta.url), 'utf8');
  const panel = await read('../public/somniel-login/v1/panel.mjs');
  assert.ok(panel.includes("export const VERSION='1.10.1'"));
  assert.ok(panel.includes("window.addEventListener('storage'"));
  assert.ok(panel.includes("window.addEventListener('focus'"));
  assert.ok(panel.includes('visibilitychange'));
  assert.ok(panel.includes("window.addEventListener('somniel-identity-signout'"));
  assert.ok(panel.includes('hideLoggedInIndicator(root);\n   signOutButton.disabled=true;'));
  assert.ok(panel.includes('identity.mjs?v=20261230-refresh2'));
  const portal = await read('../public/somniel-login/account/portal.mjs');
  assert.ok(portal.includes('await refreshLoggedInIndicator(root)'));
  assert.ok(portal.includes('bridgeLogoutURL'));
  assert.ok(portal.includes('panel.mjs?v=20261230-refresh2'));
  const authorize = await read('../public/somniel-login/authorize/authorize.mjs');
  assert.ok(authorize.includes('clearStaleSharedIdentity'));
  assert.ok(authorize.includes('panel.mjs?v=20261230-refresh2'));
  const render = await read('./render-project-routes.mjs');
  assert.ok(render.includes('somniel.identity.logout.ts.v1'));
  assert.ok(render.includes('somniel.identity.shared.epoch.v1'));
});

test('panel 1.10.1: Shellagram authorization checkbox restored after Stay Logged In', async () => {
  const panel = await readFile(new URL('../public/somniel-login/v1/panel.mjs', import.meta.url), 'utf8');
  const stay = '<label class=\\"sl-keep-signed-in\\"><input id=\\"keepSignedIn\\" type=\\"checkbox\\"> Stay Logged In</label>';
  const row = '<label class=\\"sl-keep-signed-in sl-shellagram-consent\\" id=\\"shellagramOneQrRow\\"><input id=\\"connectShellagram\\" type=\\"checkbox\\"> Also connect my Telegram messages to Shellagram (requires Telegram approval).</label>';
  assert.ok(panel.includes(stay + row), 'v1.6 authorization row immediately after Stay Logged In');
  // Default unchecked, never persisted.
  assert.ok(panel.includes("if(auth){auth.autocomplete='off';auth.checked=false;}"));
  assert.ok(!panel.includes('connectShellagram.v1'), 'no persisted authorization key');
  assert.ok(!/localStorage\.setItem\([^)]*connectShellagram/.test(panel));
  // takeIntent stays false for host adapters.
  assert.ok(panel.includes('takeIntent(){return false;}'));
  // wireOneQr gates on the authorization box, not Stay Logged In.
  assert.ok(panel.includes("const auth=root.querySelector('#connectShellagram');\n   if(!auth?.checked||auth.disabled||oneQrBusy)return;"));
  assert.ok(!panel.includes('if(!box?.checked||box.disabled||oneQrBusy)return;'));
  // Authorized Telegram forces Stay checked (historical v1.6).
  assert.ok(panel.includes("const keep=root.querySelector('#keepSignedIn');\n   if(keep)keep.checked=true;"));
  // Google clears the authorization.
  assert.ok(panel.includes("if(anyButton.id==='oauth-google'||anyButton.dataset.provider==='google')clearShellagramAuth(root);"));
  // Failure: no auto-OIDC, message says uncheck the Shellagram box, box cleared.
  assert.ok(panel.includes('Uncheck the Shellagram box for standard Telegram sign-in'));
  assert.ok(!panel.includes('button.click()'), 'failure never re-dispatches Telegram OIDC');
  assert.ok(panel.includes('clearShellagramAuth(root);\n       oneQrStatus(root,ONE_QR_FAILED);'));
  // hideLoggedInIndicator unchecks both boxes.
  assert.ok(panel.includes("for(const sel of ['#keepSignedIn','#connectShellagram'])"));
  // Long authorization label wraps.
  assert.ok(panel.includes('.sl-shellagram-consent{white-space:normal'));
  // Cache-busts on portal/authorize entries.
  const portalHtml = await readFile(new URL('../public/somniel-login/account/index.html', import.meta.url), 'utf8');
  const authorizeHtml = await readFile(new URL('../public/somniel-login/authorize/index.html', import.meta.url), 'utf8');
  assert.ok(portalHtml.includes('portal.mjs?v=20261230-refresh2'));
  assert.ok(authorizeHtml.includes('authorize.mjs?v=20261230-refresh2'));
});
