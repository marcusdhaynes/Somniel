#!/usr/bin/env python3
# Secret-free gate: FAIL bundle if credential-shaped material present. Names alone ok.
import re,sys,pathlib
root=pathlib.Path(sys.argv[1]); extra=sys.argv[2] if len(sys.argv)>2 else ""
pats={"google-api-key":r"AIza[0-9A-Za-z_-]{20,}","private-key":r"-----BEGIN [A-Z ]*PRIVATE KEY-----",
"openai":r"\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}","github-token":r"\b(?:ghp|github_pat)_[A-Za-z0-9_]{20,}",
"jwt-service":r"eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]*service_role",
"assigned-secret":r"(?i)(?:GEMINI_API_KEY|API_SECRET|PRIVATE_KEY|SERVICE_ROLE_KEY|KRAKEN[ _]?API[ _]?(?:KEY|SECRET)|BROKER[ _]?(?:KEY|SECRET|TOKEN))[\"']?\s*[:=]\s*[\"'][A-Za-z0-9_+/=-]{16,}[\"']"}
if extra=="plutrade":
 pats["kraken-private-api"]=r"api\.kraken\.com/0/private|futures\.kraken\.com/derivatives/api/v3/(?:sendorder|accounts|openpositions)"
 pats["broker-auth-header"]=r"(?i)(?:API-Sign|API-Key)\s*[:=]\s*[\"'][A-Za-z0-9+/=-]{16,}"
bad=[]
# Firebase WEB apiKey is a public project identifier (Google: not a secret), already in
# firebase-applet-config.json in this repo and in the live web build; app cannot init without it.
# Allowlist that EXACT value only (never printed). Any other AIza key (incl. GEMINI) still fails.
allow=set()
if extra=="somniel":
 import json as _j
 try:
  _c=_j.load(open("firebase-applet-config.json"))
  allow={v for v in _c.values() if isinstance(v,str) and v.startswith("AIza")}
  print(f"scan: {len(allow)} public firebase apiKey value(s) allowlisted, not printed")
 except Exception as e: print("scan: no firebase config allowlist",type(e).__name__)
for p in root.rglob("*"):
 if not p.is_file(): continue
 t=p.read_bytes().decode("utf-8","ignore")
 for _v in allow: t=t.replace(_v,"[PUBLIC-FIREBASE-APIKEY]")
 for n,rx in pats.items():
  if re.search(rx,t): bad.append(f"{p}: {n}")
if bad: print("SECRET SCAN FAIL\n"+"\n".join(bad)); sys.exit(1)
print(f"secret scan clean: {root}")
