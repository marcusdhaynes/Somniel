// Sign in with Somniel — OAuth 2.1 consent page.
// Supabase Auth redirects here with ?authorization_id=... when a website
// asks to sign a user in with their Somniel account.
import { SomnielIdentity, oauthURL, PROJECT, PUBLIC_KEY, SHARED_SESSION_KEY } from '../v1/identity.mjs?v=20261230-oneqr1';
import { mountSomnielLogin, applyProviderAvailability } from '../v1/panel.mjs?v=20261230-oneqr1';
import { oneQrEnabled, shouldUseOneQr, newOneQrState, oneQrStartURL, assertionFromReturn, isOneQrReturn, exchangeAssertion, waitForPopupAssertion, ONE_QR_STATE_KEY } from '../v1/one-qr.mjs?v=20261230-oneqr1';

const $ = id => document.getElementById(id);
const authorizationId = new URLSearchParams(location.search).get('authorization_id');
const consentKey = 'somniel.keepSignedIn.v1';
const sessionKey = 'somniel.account.portal.v1';
const persistent = localStorage.getItem(consentKey) === '1';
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
  const encode = bytes => btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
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
  const oneQrOn = oneQrEnabled(location.search);
  mountSomnielLogin(root, { shellagramOneQr: oneQrOn });
  const keepBox = $('keepSignedIn');
  if (keepBox && persistent) keepBox.checked = true;
  const applyConsent = () => {
    if (keepBox?.checked) {
      localStorage.setItem(consentKey, '1');
      account.useStorage(localStorage, SHARED_SESSION_KEY);
    } else {
      localStorage.removeItem(consentKey);
      localStorage.removeItem(SHARED_SESSION_KEY);
      account.useStorage(sessionStorage, sessionKey);
    }
  };
  keepBox?.addEventListener('change', applyConsent);
  account.providers().then(p => applyProviderAvailability(root, p)).catch(() => {});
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
      applyConsent();
      const provider = b.dataset.provider;
      const useOneQr = oneQrOn && shouldUseOneQr(provider, $('connectShellagram')?.checked);
      const popup = useOneQr ? window.open('about:blank', 'somniel-one-qr', 'popup,width=480,height=720') : null;
      try {
        if (useOneQr) {
          try {
            const state = newOneQrState();
            sessionStorage.setItem(ONE_QR_STATE_KEY, JSON.stringify({ state, time: Date.now() }));
            const start = oneQrStartURL({ returnTo: here(), state });
            if (popup) { popup.location.assign(start); status('Scan the one QR code in Telegram to sign in and connect Shellagram.'); }
            else { location.assign(start); return; }
            const assertion = await waitForPopupAssertion(popup, { state });
            popup.close();
            account.adoptSession(await exchangeAssertion(assertion, { state }));
            sessionStorage.removeItem(ONE_QR_STATE_KEY);
            $('loginMount').innerHTML = '';
            await showConsent(await account.getUser());
            return;
          } catch {
            popup?.close(); sessionStorage.removeItem(ONE_QR_STATE_KEY);
            status('One-QR sign-in did not complete. Continuing with Telegram sign-in.');
            // fall through to the previous Telegram OIDC flow below
          }
        }
        location.assign(oauthURL(provider, here(), await pkceChallenge()));
      } catch (err) { popup?.close(); status(err.message, 'err'); }
    };
  }
}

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
    if (isOneQrReturn(location.search)) {
      let pendingOneQr = null;
      try { pendingOneQr = JSON.parse(sessionStorage.getItem(ONE_QR_STATE_KEY) || 'null'); } catch {}
      sessionStorage.removeItem(ONE_QR_STATE_KEY);
      history.replaceState(null, '', location.pathname + `?authorization_id=${authorizationId}`);
      const assertion = pendingOneQr && Date.now() - pendingOneQr.time < 600000
        ? assertionFromReturn(location.search, pendingOneQr.state) : null;
      if (assertion) {
        try {
          account.adoptSession(await exchangeAssertion(assertion, { state: pendingOneQr.state }));
          await showConsent(await account.getUser());
          return;
        } catch { status('One-QR sign-in did not complete. Use Telegram sign-in below.', 'err'); }
      } else status('One-QR sign-in did not complete. Use Telegram sign-in below.', 'err');
    }
    if (params.get('code')) {
      await account.exchangeCode(params.get('code'),
        sessionStorage.getItem('somniel.authorize.pending.v1') || undefined);
      history.replaceState(null, '', location.pathname + `?authorization_id=${authorizationId}`);
    }
    await account.restore().catch(() => false);
    const user = account.signedIn ? await account.getUser().catch(() => null) : null;
    if (user) await showConsent(user);
    else { status('Sign in to Somniel to continue.'); showLogin(); }
  } catch (e) {
    status(e.message, 'err');
    showLogin();
  }
})();
