# Scholarship public reference data

The public application uses frozen, same-origin reference files, not a third-party applicant-search service. Normal builds restore the validated snapshot offline with `python3 scripts/generate-scholarship-data.py --from-snapshot`. Every output file is checked against its manifest hash. No applicant details are stored in this repository or included in data requests.

## Current reviewed snapshot

- ROR v2.17, released 2026-12-14, [Zenodo 25205091](https://zenodo.org/records/25205091), CC0. Complete source: 153,858 records; filtered to 31,566 distinct organizations classified active + education, 31,569 geographic associations. Source archive SHA-256: `7811484f69ecc2db94d1ecf2f74a7a6e82d0103722295c36094cda9c996392e8`.
- UN M49 [country/area classification](https://unstats.un.org/unsd/methodology/m49/overview/), 248 statistical areas, plus two ROR geographic labels for discoverability, explicitly not assertions of political recognition. Total 250 shards, including empty arrays.
- SIX [ISO 4217 List One](https://www.six-group.com/en/products-services/financial-information/market-reference-data/data-standards.html), published 2026-09-17, 165 alphabetic current codes/funds with numeric minor units. Not all codes necessarily support actual grant disbursements.
- Reviewed snapshot date 2027-01-02. Every case requires independent institution recognition/admission/payment review. ROR includes research-affiliated educational organizations and is not a complete university or accreditation roster. Missing institutions can be entered manually.

## Reviewed refresh

1. Compare the latest ROR official [release notes and data dump](https://ror.readme.io/docs/data-dump) with the pinned release. Verify official Zenodo record ID, archive name, checksum, source record count, and schema. Review any source/schema change before updating pinned constants.
2. Run `python3 scripts/generate-scholarship-data.py --output /tmp/scholarship-reference-review --freeze scripts/scholarship-data/snapshot`. Review source hashes, publication dates, counts and sample institutions/countries/currencies; review differences before committing refreshed snapshot.
3. Restore offline with `python3 scripts/generate-scholarship-data.py --from-snapshot --output /tmp/scholarship-reference-restore` and compare output bytes to the reviewed generation. Update explicit exact expected snapshot metadata in pre-render qualification to match verified new facts; never remove the checks.
4. Run the site build and browser qualification: no upload or applicant network traffic, country order/search, school search/reset/manual entry, currency exact arithmetic, accessible keyboard/mobile controls, and local export. Publish via reviewed GitHub PR only.

No automatic unreviewed data rollout, admissions guarantee, eligibility inference, or legal advice.
