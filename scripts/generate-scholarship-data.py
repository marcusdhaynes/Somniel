#!/usr/bin/env python3
"""Build a public, local-only educational institution/country/currency index.

No applicant data is read or sent. Only official public reference files are fetched
at build time; browsers subsequently fetch static same-origin JSON. The ROR release
is pinned and its immutable source checksum and full record count are verified.
UN M49 and ISO 4217 are current official lists; the manifest records exact source
byte hashes and currency publication date. The data are reference aids, not proof
of accreditation, lawful payment, eligibility, or endorsement.
"""
import argparse
import base64
import gzip
from collections import defaultdict
import datetime
import hashlib
from html.parser import HTMLParser
import io
import json
from pathlib import Path
import re
import time
import urllib.request
import xml.etree.ElementTree as ET
import zipfile

ROR_RECORD = 25205091
ROR_RELEASE = "v2.17"
ROR_PUBLISHED = "2026-12-14"
ROR_EXPECTED_RECORDS = 153858
ROR_FILENAME = "v2.17-2026-12-14-ror-data.zip"
ROR_SIZE = 41468217
ROR_MD5 = "1cbe52036e1c87792a16935adf1daf88"
ROR_RECORD_URL = f"https://zenodo.org/api/records/{ROR_RECORD}"
ROR_ZIP_URL = f"{ROR_RECORD_URL}/files/{ROR_FILENAME}/content"
M49_URL = "https://unstats.un.org/unsd/methodology/m49/overview/"
SIX_URL = "https://www.six-group.com/dam/download/financial-information/data-center/iso-currrency/lists/list-one.xml"
USER_AGENT = "Somniel-ScholarshipDataBuilder/1.0 (https://somniel.com/scholarship/)"
CONTINENT_NAMES = {"AF":"Africa", "AN":"Antarctica", "AS":"Asia", "EU":"Europe",
                   "NA":"North America", "OC":"Oceania", "SA":"South America"}
REGIONS = {"002":"Africa", "142":"Asia", "150":"Europe", "009":"Oceania"}
CODE = re.compile(r"^[A-Z]{2}$")
ROR_ID = re.compile(r"^https://ror\.org/[a-z0-9]{9}$")

def fetch(url, maximum, cache=None):
    if cache is not None and cache.is_file():
        raw = cache.read_bytes()
        if len(raw) > maximum:
            raise ValueError(f"Cached source exceeds size bound: {url}")
        return raw
    for attempt in range(3):
        try:
            request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "*/*"})
            with urllib.request.urlopen(request, timeout=120) as response:
                if response.status != 200 or not response.geturl().startswith("https://"):
                    raise ValueError(f"Unexpected source response: {url}")
                raw = response.read(maximum+1)
            if len(raw) > maximum:
                raise ValueError(f"Source exceeds size bound: {url}")
            if not raw:
                raise ValueError(f"Empty source: {url}")
            if cache is not None:
                cache.parent.mkdir(parents=True, exist_ok=True)
                cache.write_bytes(raw)
            return raw
        except (OSError, TimeoutError) as exc:
            if attempt == 2:
                raise RuntimeError(f"Cannot retrieve official reference source {url}") from exc
            time.sleep(2 ** (attempt+1))
    raise RuntimeError(f"Download failed: {url}")

def digest(raw):
    return hashlib.sha256(raw).hexdigest()

def clean(value):
    return " ".join(value.split()) if isinstance(value, str) else ""

class Rows(HTMLParser):
    """Extract the actual English M49 table, not language duplicates."""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.row = None
        self.cell = None
        self.rows = []
    def handle_starttag(self, tag, attrs):
        if tag == "tr":
            self.row, self.cell = [], None
        elif tag in ("td", "th") and self.row is not None:
            self.cell = []
    def handle_data(self, data):
        if self.cell is not None:
            self.cell.append(data)
    def handle_endtag(self, tag):
        if tag in ("td", "th") and self.cell is not None:
            self.row.append(clean("".join(self.cell)))
            self.cell = None
        elif tag == "tr" and self.row is not None:
            self.rows.append(self.row)
            self.row, self.cell = None, None

def parse_countries(raw):
    parser = Rows()
    parser.feed(raw.decode("utf-8-sig"))
    countries = {}
    for row in parser.rows:
        if len(row) < 12 or row[0] != "001" or row[1] != "World":
            continue
        code = row[10]
        if not CODE.fullmatch(code):
            continue
        region = row[2]
        if region == "019":
            continent = "South America" if "005" in (row[4], row[6]) else "North America"
        elif code == "AQ":
            continent = "Antarctica"
        else:
            continent = REGIONS.get(region)
        if not continent or not row[8]:
            raise ValueError(f"Unexpected UN M49 entry for {code}")
        item = {"code": code, "name": row[8], "continent": continent}
        if code in countries and countries[code] != item:
            raise ValueError(f"Conflicting UN M49 country: {code}")
        countries[code] = item
    if not (240 <= len(countries) <= 260):
        raise ValueError(f"Unexpected UN M49 country/area count: {len(countries)}")
    for code in ("US", "ID", "YE", "SA", "GB", "BR", "AQ"):
        if code not in countries:
            raise ValueError(f"UN M49 data missing {code}")
    return countries

def parse_currencies(raw):
    root = ET.fromstring(raw)
    if root.tag != "ISO_4217":
        raise ValueError("Unexpected ISO 4217 list format")
    published = root.attrib.get("Pblshd")
    datetime.date.fromisoformat(published)
    result = {}
    skip = set()
    # Restrict to current codes whose official list specifies a decimal minor
    # unit: excludes precious metals, test codes and no-currency entries.
    # The reference list is not a list of accepted payment methods.
    for row in root.findall("./CcyTbl/CcyNtry"):
        code = clean(row.findtext("Ccy"))
        if not re.fullmatch("[A-Z]{3}", code):
            continue
        minor = clean(row.findtext("CcyMnrUnts"))
        if not minor.isdigit() or code in ("XXX", "XTS"):
            skip.add(code)
            continue
        value = int(minor)
        if not (0 <= value <= 4):
            raise ValueError(f"Unexpected ISO 4217 precision: {code}: {value}")
        item = {"code":code, "name":clean(row.findtext("CcyNm")), "minorUnits":value}
        if not item["name"]:
            raise ValueError(f"Missing currency name: {code}")
        if code in result and result[code]["minorUnits"] != value:
            raise ValueError(f"Conflicting precision for {code}")
        result.setdefault(code, item)
    if not 145 <= len(result) <= 185:
        raise ValueError(f"Unexpected ISO 4217 currency/fund count: {len(result)}")
    for code in ("USD", "IDR", "SAR", "JPY", "BHD", "EUR"):
        if code not in result:
            raise ValueError(f"Current ISO 4217 list missing {code}")
    if (result["JPY"]["minorUnits"],result["BHD"]["minorUnits"],result["USD"]["minorUnits"]) != (0,3,2):
        raise ValueError("Unexpected ISO 4217 minor-unit metadata")
    return sorted(result.values(), key=lambda x:x["code"]), published, sorted(skip)

def parse_ror(raw, countries):
    with zipfile.ZipFile(io.BytesIO(raw)) as archive:
        members = [x for x in archive.infolist() if x.filename.endswith("-ror-data.json")]
        if len(members) != 1 or members[0].file_size > 1_500_000_000:
            raise ValueError("Unexpected ROR data dump contents")
        with archive.open(members[0]) as file:
            records = json.load(file)
    if not isinstance(records,list) or len(records) != ROR_EXPECTED_RECORDS:
        raise ValueError(f"ROR release record count differs from official release notes: {len(records)}")
    shards = defaultdict(list)
    counts = defaultdict(int)
    seen = set()
    selected = set()
    supplements = {}
    missing_location = []
    for record in records:
        identifier = record.get("id", "")
        if not ROR_ID.fullmatch(identifier) or identifier in seen:
            raise ValueError("Invalid or duplicate ROR identifier")
        seen.add(identifier)
        if record.get("status") != "active" or "education" not in record.get("types", []):
            continue
        names = record.get("names") or []
        display = [clean(n.get("value")) for n in names if "ror_display" in n.get("types",[])]
        display = [x for x in display if x]
        if len(display) != 1:
            raise ValueError(f"Expected unique ROR display name: {identifier}")
        name = display[0]
        aliases = sorted({clean(n.get("value")) for n in names if clean(n.get("value")) and clean(n.get("value")) != name}, key=lambda s:(s.casefold(),s))
        locations = defaultdict(set)
        for loc in record.get("locations", []):
            geonames = loc.get("geonames_details", {})
            code = clean(geonames.get("country_code")).upper()
            if not CODE.fullmatch(code):
                continue
            if code not in countries:
                # Do not drop institutions solely because ROR's geographic
                # metadata contains an area outside the M49/ISO table. Mark
                # supplemental geographic labels transparently in manifest.
                continent = CONTINENT_NAMES.get(geonames.get("continent_code"))
                area = clean(geonames.get("country_name"))
                if not continent or not area:
                    raise ValueError(f"Unknown ROR country geography: {code}")
                supplement = {"code":code, "name":area, "continent":continent}
                countries[code] = supplement
                supplements[code] = supplement
            city = clean(geonames.get("name"))
            if city:
                locations[code].add(city)
            else:
                locations[code]  # retain geographic association even without city
        if not locations:
            missing_location.append(identifier)
            continue
        selected.add(identifier)
        for code, cities in locations.items():
            shards[code].append({"id":identifier,"name":name,
                                 "city":"; ".join(sorted(cities, key=lambda s:(s.casefold(),s))),
                                 "aliases":aliases})
            counts[code] += 1
    if missing_location:
        raise ValueError(f"Active education records lack usable country locations: {len(missing_location)}")
    if not (10_000 <= len(selected) <= len(records)):
        raise ValueError(f"Unexpected active education record count: {len(selected)}")
    for code in ("US", "ID", "YE", "GB", "SA", "BR"):
        if not shards[code]:
            raise ValueError(f"Active education shard empty for {code}")
    for code in countries:
        shards[code].sort(key=lambda x:(x["name"].casefold(),x["name"],x["id"]))
    return shards, counts, len(selected), list(supplements.values())

def write_json(path, object):
    path.parent.mkdir(parents=True, exist_ok=True)
    raw = (json.dumps(object, ensure_ascii=False, separators=(",", ":"))+"\n").encode("utf-8")
    path.write_bytes(raw)
    return digest(raw)

SNAPSHOT_DIR = Path(__file__).resolve().parent / "scholarship-data" / "snapshot" if "__file__" in globals() else Path("scripts/scholarship-data/snapshot")

def safe_snapshot_files(files):
    if not isinstance(files, dict):
        raise ValueError("Snapshot does not contain an object of file contents")
    expected_name = re.compile(r"^(?:manifest\.json|countries\.json|currencies\.json|institutions/[A-Z]{2}\.json)$")
    if any(not expected_name.fullmatch(k) or not isinstance(v, str) for k,v in files.items()):
        raise ValueError("Snapshot has an unexpected file path/content")
    required = {"manifest.json", "countries.json", "currencies.json"}
    if not required.issubset(files):
        raise ValueError("Snapshot missing manifest or top-level datasets")
    manifest = json.loads(files["manifest.json"])
    if manifest.get("schemaVersion") != 1 or manifest.get("ror",{}).get("release") != ROR_RELEASE:
        raise ValueError("Snapshot schema or pinned ROR release differs")
    if manifest["ror"].get("md5") != ROR_MD5 or manifest["ror"].get("recordCount") != ROR_EXPECTED_RECORDS:
        raise ValueError("Snapshot is not derived from the verified pinned archive")
    expected = manifest.get("files",{})
    if set(expected) != set(files)-{"manifest.json"}:
        raise ValueError("Snapshot manifest file roster mismatch")
    for path, sha in expected.items():
        if digest(files[path].encode("utf-8")) != sha:
            raise ValueError(f"Snapshot file digest mismatch: {path}")
    cs=json.loads(files["countries.json"])
    currencies=json.loads(files["currencies.json"])
    if len(cs)!=manifest["countryCount"] or len(currencies)!=manifest["currencyCount"]:
        raise ValueError("Snapshot reference counts differ")
    codes={r["code"] for r in cs}
    if set(expected)-{"countries.json","currencies.json"}!={f"institutions/{c}.json" for c in codes}:
        raise ValueError("Snapshot country/shard roster mismatch")
    unique=set()
    for code in sorted(codes):
        entries=json.loads(files[f"institutions/{code}.json"])
        ids={r["id"] for r in entries}
        if len(entries)!=len(ids) or len(entries)!=manifest["countsByCountry"][code]:
            raise ValueError(f"Snapshot shard count or identifier uniqueness differs: {code}")
        unique.update(ids)
    if len(unique)!=manifest["institutionCount"]:
        raise ValueError("Snapshot unique institution count differs")
    return manifest

def freeze_snapshot(target, snapshot):
    manifest=json.loads((target/"manifest.json").read_text(encoding="utf-8"))
    files={name:(target/name).read_text(encoding="utf-8") for name in sorted(set(manifest["files"])|{"manifest.json"})}
    safe_snapshot_files(files)
    uncompressed=json.dumps(files,ensure_ascii=False,separators=(",",":")).encode("utf-8")
    archive=gzip.compress(uncompressed,compresslevel=9,mtime=0)
    encoded=base64.b64encode(archive).decode("ascii")
    chunk_size=280_000
    chunks=[encoded[i:i+chunk_size] for i in range(0,len(encoded),chunk_size)]
    snapshot.mkdir(parents=True,exist_ok=True)
    # Snapshot directory is a dedicated generated-only location.
    for old in snapshot.glob("chunk-*.json"):
        old.unlink()
    for n,chunk in enumerate(chunks):
        write_json(snapshot/f"chunk-{n:03d}.json",chunk)
    index={"format":"somniel-scholarship-reference-gzip-json-v1",
           "chunks":len(chunks),"archiveBytes":len(archive),"archiveSha256":digest(archive),
           "uncompressedBytes":len(uncompressed),"manifestSha256":digest(files["manifest.json"].encode("utf-8")),
           "rorRelease":ROR_RELEASE,"rorSha256":manifest["ror"]["sha256"],
           "institutionCount":manifest["institutionCount"],"countryCount":manifest["countryCount"],"currencyCount":manifest["currencyCount"]}
    write_json(snapshot/"index.json",index)
    print("FROZEN SNAPSHOT "+json.dumps(index,separators=(",",":")))

def restore_snapshot(snapshot,target):
    index=json.loads((snapshot/"index.json").read_text(encoding="utf-8"))
    if index.get("format")!="somniel-scholarship-reference-gzip-json-v1" or index.get("rorRelease")!=ROR_RELEASE or not 1<=index.get("chunks",0)<=100:
        raise ValueError("Invalid frozen source snapshot index")
    parts=[json.loads((snapshot/f"chunk-{n:03d}.json").read_text(encoding="ascii")) for n in range(index["chunks"])]
    archive=base64.b64decode("".join(parts),validate=True)
    if len(archive)!=index["archiveBytes"] or digest(archive)!=index["archiveSha256"]:
        raise ValueError("Snapshot archive checksum/size differs")
    if not 0<index["uncompressedBytes"]<=60_000_000:
        raise ValueError("Snapshot decompressed size exceeds bound")
    with gzip.GzipFile(fileobj=io.BytesIO(archive)) as stream:
        raw=stream.read(index["uncompressedBytes"]+1)
    if len(raw)!=index["uncompressedBytes"]:
        raise ValueError("Snapshot decompressed byte count differs")
    files=json.loads(raw)
    if digest(files["manifest.json"].encode("utf-8"))!=index["manifestSha256"]:
        raise ValueError("Snapshot manifest digest differs")
    manifest=safe_snapshot_files(files)
    for key in ("institutionCount","countryCount","currencyCount"):
        if manifest[key]!=index[key]:
            raise ValueError(f"Snapshot index {key} differs")
    if manifest["ror"]["sha256"]!=index["rorSha256"]:
        raise ValueError("Snapshot source archive provenance differs")
    for relative,contents in files.items():
        path=target/relative
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_bytes(contents.encode("utf-8"))
    print("RESTORED VERIFIED PUBLIC REFERENCE DATA "+json.dumps({k:manifest[k] for k in ("institutionCount","countryCount","currencyCount")}))

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--output", type=Path, default=Path("dist/scholarship-data"))
    ap.add_argument("--cache-dir", type=Path, help="Optional local reference input cache; no applicant data")
    ap.add_argument('--from-snapshot',nargs='?',const=SNAPSHOT_DIR,type=Path,help='Restore verified frozen reference data, with no network calls')
    ap.add_argument('--freeze',type=Path,help='After validated download, write deterministic compressed reference snapshot chunks')
    args=ap.parse_args()
    if args.from_snapshot:
        if args.freeze or args.cache_dir: ap.error('--from-snapshot cannot be combined with download options')
        restore_snapshot(args.from_snapshot,args.output.resolve())
        return
    cache=args.cache_dir
    meta_raw=fetch(ROR_RECORD_URL, 2_000_000, cache and cache/"ror-metadata.json")
    meta=json.loads(meta_raw)
    f=meta.get("files") or []
    if meta.get("id") != ROR_RECORD or meta.get("metadata",{}).get("version") != ROR_RELEASE or meta.get("metadata",{}).get("publication_date") != ROR_PUBLISHED or len(f)!=1:
        raise ValueError("Pinned ROR release metadata mismatch")
    if f[0].get("key") != ROR_FILENAME or f[0].get("size") != ROR_SIZE or f[0].get("checksum") != "md5:"+ROR_MD5 or f[0].get("links",{}).get("self") != ROR_ZIP_URL:
        raise ValueError("Pinned ROR archive metadata mismatch")
    ror=fetch(ROR_ZIP_URL, ROR_SIZE, cache and cache/ROR_FILENAME)
    if len(ror)!=ROR_SIZE or hashlib.md5(ror,usedforsecurity=False).hexdigest()!=ROR_MD5:
        raise ValueError("Pinned ROR archive digest or size mismatch")
    m49=fetch(M49_URL, 8_000_000, cache and cache/"m49.html")
    six=fetch(SIX_URL, 2_000_000, cache and cache/"iso4217.xml")
    countries=parse_countries(m49)
    m49_count=len(countries)
    currencies,published,excluded=parse_currencies(six)
    shards,counts,institution_count,supplements=parse_ror(ror,countries)
    country_list=sorted(countries.values(),key=lambda x:(x["name"].casefold(),x["code"]))
    target=args.output.resolve()
    target.mkdir(parents=True,exist_ok=True)
    manifest={
        "schemaVersion":1,
        "asOf":datetime.datetime.now(datetime.timezone.utc).date().isoformat(),
        "institutionCount":institution_count,
        "countryCount":len(country_list),
        "currencyCount":len(currencies),
        "countsByCountry":{code:counts[code] for code in sorted(countries)},
        "ror":{"release":ROR_RELEASE,"published":ROR_PUBLISHED,"recordCount":ROR_EXPECTED_RECORDS,
               "source":f"https://zenodo.org/records/{ROR_RECORD}","doi":f"10.5281/zenodo.{ROR_RECORD}",
               "license":"CC0-1.0","download":ROR_ZIP_URL,"archiveBytes":ROR_SIZE,
               "md5":ROR_MD5,"sha256":digest(ror),"filter":"status=active AND types contains education",
               "scopeNote":"ROR is a research-organization registry, not a complete list of universities or evidence of accreditation."},
        "countries":{"source":M49_URL,"m49Count":m49_count,"sha256":digest(m49),
                     "supplements":supplements,"nameNote":"UN statistical areas and supplementary ROR geographic labels do not indicate political recognition. North/South America groups are derived from M49 subregions."},
        "currencies":{"source":SIX_URL,"published":published,"sha256":digest(six),
                      "scopeNote":"Current ISO 4217 currencies and funds with decimal minor units; not a list of accepted payment methods.","excludedNonmonetaryCodes":excluded},
        "files":{}
    }
    manifest["files"]["countries.json"]=write_json(target/"countries.json",country_list)
    manifest["files"]["currencies.json"]=write_json(target/"currencies.json",currencies)
    shard_dir=target/"institutions"
    shard_dir.mkdir(parents=True,exist_ok=True)
    for code in sorted(countries):
        relative=f"institutions/{code}.json"
        manifest["files"][relative]=write_json(target/relative,shards[code])
    write_json(target/"manifest.json",manifest)
    print(json.dumps({k:manifest[k] for k in ("institutionCount","countryCount","currencyCount","ror","countries","currencies")},ensure_ascii=False,indent=2))
    print(f"Generated {len(countries)} country shards, including empty arrays for areas with no active education records; {sum(counts.values())} record-country associations.")
    if args.freeze:
        freeze_snapshot(target,args.freeze)

if __name__ == "__main__":
    main()
