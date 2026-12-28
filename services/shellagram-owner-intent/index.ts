import {buildOwnerIntentEdge} from './edge-core.mjs';
import {ownerIntentClients} from './clients.mjs';
let handler: ((req: Request) => Promise<Response>) | null = null;
try {
  const raw = Deno.env.get('SHELLAGRAM_OWNER_INTENT_PRIVATE_JWK');
  if (!raw) throw new Error('Scoped signing key unavailable');
  handler = await buildOwnerIntentEdge({
    project: (Deno.env.get('SUPABASE_URL') || '').replace(/\/$/, '') + '/',
    publishableKey: 'sb_publishable_BlALANbrrBPf_0IHiuL7HQ_55P6XiTS',
    clients: ownerIntentClients,
    reportDenial: (stage: string) => console.warn('owner-intent denied at '+stage),
    ownerURL: 'https://shellagram.somniel.com/internal/owner-intent/edge',
    privateJwk: JSON.parse(raw),
  });
} catch {
  // An unconfigured deployment does not create an authorization path
  // and must not affect ordinary provider sign-in.
}
Deno.serve((req) => handler ? handler(req) : new Response(JSON.stringify({error:'Owner intent unavailable'}), {status:503,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}}));
