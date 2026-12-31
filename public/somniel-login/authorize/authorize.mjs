// Sign in with Somniel — OAuth 2.1 consent page.
// Supabase Auth redirects here with ?authorization_id=... when a website
// asks to sign a user in with their Somniel account.
import { SomnielIdentity, oauthURL, PROJECT, PUBLIC_KEY, SHARED_SESSION_KEY, SHARED_EPOCH_KEY, LOGOUT_TOMBSTONE_KEY, KEEP_SIGNED_IN_KEY, clearSharedIdentity, clearStaleSharedIdentity, logoutTombstoneTs, FALLBACK_PROVIDERS } from '../v1/identity.mjs?v=20261231-ipad1';
import { mountSomnielLogin, applyProviderAvailability, refreshLoggedInIndicator, hideLoggedInIndicator } from '../v1/panel.mjs?v=20261231-ipad1';

const $ = id => document.getElementById(id);
const authorizationId = new URLSearchParams(location.search).get('authorization_id');
const consentKey = 'somniel.keepSignedIn.v1';
const sessionKey = 'somniel.account.portal.v1';
// A tombstoned shared copy is signed out here too: clear it and
// fall back to session-only storage instead of restoring it.
const staleShared = clearStaleSharedIdentity();
const persistent = !staleShared && localStorage.getItem(consentKey) === '1';
const account = new SomnielIdentity(undefined, undefined,
  persistent ? localStorage : sessionStorage,
  { sessionKey: persistent ? SHARED_SESSION_KEY : sessionKey });

function status(text, kind = '') {
  const el = $('status');
  el.textContent = text;
  el.className = kind;
}
async function authFetch(path, { method = 'GET' } = {}) {
  const res = await fetch(PROJECT + path, {
    method,
    headers: {
      apikey: PUBLIC_KEY,
      Authorization: `Bearer ${await account.authenticatedToken()}`,
      'Content-Type': 'application/json'
    }
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.msg || data?.message || data?.error_description || `Request failed (${res.status})`);
  return data;
}

async function pkceChallenge() {
  const encode = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const verifier = encode(crypto.getRandomValues(new Uint8Array(32)));
  sessionStorage.setItem('somniel.authorize.pending.v1', verifier);
  return encode(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
}

const SCOPE_TEXT = {
  openid: 'Confirm who you are',
  email: 'See your email address',
  profile: 'See your basic profile',
  phone: 'See your phone number'
};

async function showConsent(user) {
  const details = await authFetch(`/auth/v1/oauth/authorizations/${authorizationId}`);
  if (!details.authorization_id && details.redirect_url) {
    location.assign(details.redirect_url); // already consented
    return;
  }
  const name = details.client?.name || 'A website';
  $('consentTitle').textContent = `Sign in to ${name} with Somniel?`;
  $('consentText').textContent = `${name} is asking to sign you in with your Somniel account. It will be able to:`;
  const scopes = (details.scope || 'openid').split(' ').filter(Boolean);
  $('scopeList').innerHTML = scopes.map(s => `<li>${SCOPE_TEXT[s] || s}</li>`).join('');
  $('signedInAs').textContent = user?.email ? `Signed in as ${user.email}` : '';
  $('consentCard').classList.remove('hidden');
  status('');
  const decide = async decision => {
    $('allow').disabled = $('deny').disabled = true;
    try {
      const r = await authFetch(`/auth/v1/oauth/authorizations/${authorizationId}/${decision}`, { method: 'POST' });
      if (r.redirect_url) location.assign(r.redirect_url);
      else status('Done. You can close this tab.');
    } catch (e) {
      status(e.message, 'err');
      $('allow').disabled = $('deny').disabled = false;
    }
  };
  $('allow').onclick = () => decide('approve');
  $('deny').onclick = () => decide('deny');
}

function showLogin() {
  const root = $('loginMount');
  mountSomnielLogin(root);
  const keepBox = $('keepSignedIn');
  if (keepBox) keepBox.checked = persistent && localStorage.getItem(consentKey) === '1';
  refreshLoggedInIndicator(root).catch(() => {});
  const applyConsent = () => {
    if (keepBox?.checked) {
      localStorage.setItem(consentKey, '1');
      account.useStorage(localStorage, SHARED_SESSION_KEY);
    } else {
      // Session-only: clear shared token/epoch/username/keep and
      // their .somniel.com cookies, then refresh the indicator.
      clearSharedIdentity();
      account.useStorage(sessionStorage, sessionKey);
      refreshLoggedInIndicator(root).catch(() => {});
    }
  };
  keepBox?.addEventListener('change', applyConsent);
  applyProviderAvailability(root, FALLBACK_PROVIDERS); account.providers().then(p => applyProviderAvailability(root, p)).catch(() => {});
  const here = () => location.origin + location.pathname + location.search;
  $('authForm').onsubmit = async e => {
    e.preventDefault();
    applyConsent();
    try {
      status('Signing in…');
      const user = await account.signIn($('accountEmail').value.trim(), $('accountPassword').value);
      $('loginMount').innerHTML = '';
      await showConsent(user);
    } catch (err) { status(err.message, 'err'); }
  };
  for (const b of root.querySelectorAll('[data-provider]')) {
    b.onclick = async () => {
      // Remember Me + Telegram is intercepted by the panel itself
      // (one-QR Shellagram; failure stops there, no auto OIDC). This
      // handler is the normal provider OIDC flow only.
      applyConsent();
      const provider = b.dataset.provider;
      try {
        location.assign(oauthURL(provider, here(), await pkceChallenge()));
      } catch (err) { status(err.message, 'err'); }
    };
  }
}

let loginShown = false;
function checkExternalLogout() {
  if (!loginShown && $('consentCard').classList.contains('hidden')) return;
  if (!clearStaleSharedIdentity() && !(logoutTombstoneTs() && !account.signedIn)) return;
  account.clear();
  $('consentCard').classList.add('hidden');
  const root = $('loginMount');
  if (root) hideLoggedInIndicator(root);
  if (!loginShown) { loginShown = true; showLogin(); }
  else if (root) refreshLoggedInIndicator(root).catch(() => {});
  status('Signed out. Sign in to Somniel to continue.');
}
window.addEventListener('storage', e => {
  if (e.key === null || [SHARED_SESSION_KEY, SHARED_EPOCH_KEY, LOGOUT_TOMBSTONE_KEY, KEEP_SIGNED_IN_KEY].includes(e.key)) checkExternalLogout();
});
window.addEventListener('focus', checkExternalLogout);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkExternalLogout(); });

(async () => {
  if (!authorizationId) {
    // OAuth provider sign-in returns here with ?code=...; finish it, then
    // the authorization_id is still in the URL we redirected from.
    status('This page is where websites ask to sign you in with Somniel. There is no sign-in request right now.');
    return;
  }
  try {
    status('Loading…');
    const params = new URLSearchParams(location.search);
    if (params.get('code')) {
      await account.exchangeCode(params.get('code'),
        sessionStorage.getItem('somniel.authorize.pending.v1') || undefined);
      history.replaceState(null, '', location.pathname + `?authorization_id=${authorizationId}`);
    }
    await account.restore().catch(() => false);
    const user = account.signedIn ? await account.getUser().catch(() => null) : null;
    if (user) await showConsent(user);
    else { status('Sign in to Somniel to continue.'); loginShown = true; showLogin(); }
  } catch (e) {
    status(e.message, 'err');
    if (!loginShown) { loginShown = true; showLogin(); }
  }
})();
