#!/usr/bin/env python3
"""Install the app-owned updater into the per-run generated Tauri project."""
import json, os, pathlib, re, shutil, sys, xml.etree.ElementTree as ET
root=pathlib.Path("src-tauri")
cfg=root/"tauri.conf.json"
app=json.loads(cfg.read_text())
initial=app["identifier"]
phase,slug,root_repo=sys.argv[1:]
if slug.lower()!=slug or not re.fullmatch("[a-z]+",slug): raise SystemExit("Invalid app")
owner="marcusdhaynes"
if not re.fullmatch("[a-zA-Z]+",root_repo) or initial!=f"com.{owner}.{slug}": raise SystemExit("Unexpected source app")
pin=os.environ["APP_CERT_SHA256"]
if not re.fullmatch("[0-9a-f]{64}",pin): raise SystemExit("Invalid signer certificate pin")
proof=phase=="proof"
if phase not in {"proof","production"}: raise SystemExit("Invalid mode")
owner_candidate = (os.environ.get("STABLE_OWNER_CANDIDATE") == "1"
    and os.environ.get("GITHUB_REF") == "refs/heads/verify/somniel-owner-signing-20261223"
    and os.environ.get("GITHUB_WORKFLOW") == "Somniel owner-protected stable Android candidate")
if not proof and (os.environ.get("GITHUB_REPOSITORY")!=f"{owner}/{root_repo}" or (os.environ.get("GITHUB_REF")!="refs/heads/main" and not owner_candidate)): raise SystemExit("Stable ID reserved for protected approved builds in original repo")
if os.environ.get("PHASE")!=phase: raise SystemExit("Build mode did not match workflow context")
if not os.environ.get("VERSION_CODE","").isdigit(): raise SystemExit("No valid version code")
code=int(os.environ["VERSION_CODE"])
if not 1<=code<=2100000000: raise SystemExit("Version code out of range")
if len(sys.argv)!=4: raise SystemExit("Unexpected setup args")
replacement_fixture = os.environ.get("STABLE_REPLACEMENT_PROOF") == "1"
if replacement_fixture and (not proof or os.environ.get("GITHUB_REF") != "refs/heads/verify/somniel-stable-replacement-20261223" or os.environ.get("GITHUB_REPOSITORY") != "marcusdhaynes/Somniel"):
    raise SystemExit("Exact stable ID fixture only on disposable qualification branch")
app["identifier"]=f"{initial}.updaterproof" if proof and not replacement_fixture else f"{initial}.stable"
if proof: app["productName"]+=" Updater Proof"
app.setdefault("bundle",{}).setdefault("android",{})["versionCode"]=code
cfg.write_text(json.dumps(app,indent=2)+"\n")
