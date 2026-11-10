# ALS research desk

A local workbench for **amyotrophic lateral sclerosis** research: genes and mechanisms, live clinical trials, PubMed search, public data portals, and a practical map of how a high-RAM Cisco lab node (`aimainframe`) can help.

This is computational research software. It is not medical advice.

## What it reads

- [Open Targets](https://platform.opentargets.org/disease/MONDO_0004976) for ALS gene association scores (`MONDO_0004976`)
- [ClinicalTrials.gov API v2](https://clinicaltrials.gov/) for recruiting and active ALS studies
- [PubMed E-utilities](https://www.ncbi.nlm.nih.gov/books/NBK25501/) for literature search

If an API is down, the page shows labeled sample records instead of failing blank. `/study` can freeze those three sources into one snapshot.

## Run locally

```bash
npm install
npm run dev
```

The dev server listens on [http://127.0.0.1:4317](http://127.0.0.1:4317).

## Production on aimainframe (Cisco HX240c)

One command, from a clone on the shop host (Cisco or the Latitude laptop):

```bash
./deploy/install-aimainframe.sh
```

(`deploy/aimainframe/install.sh` is the same command.)

That builds a Next.js standalone image, binds **0.0.0.0:4317**, writes the first ALS study snapshot (Open Targets + ClinicalTrials.gov + PubMed), and curls `/api/health` plus `/study`. systemd units are in `deploy/`.

```bash
docker compose up -d --build
docker compose --profile tools run --rm snapshot
```

Without Docker:

```bash
npm ci
npm run build
npm run snapshot
npm run start:lab
```

`npm start` / `npm run start:lab` bind 0.0.0.0:4317. Use `npm run start:local` for localhost-only.

This cloud agent cannot resolve or SSH to a shop host named `aimainframe`. Run the install on that box (bare-metal Ubuntu, not HyperFlex).

| Device | Job |
| --- | --- |
| Dual Xeon | All physical cores to `als-worker`; 4 cores to the desk |
| ~700 GB RAM | ~500–550 GB worker, 16 GB desk, 64 GB OS/ZFS, 32 GB GPU headroom |
| NVIDIA GPU | Riser 2 slot 5 — embeddings / classifiers |
| Cache SSD | `/scratch` |
| 24-bay SAS | `/data` mirrors |
| Dell EMC | Cold NFS archive if it boots |
| VIC 2×10G | Data plane to the 5524P |
| PowerConnect 5524P | 10G core + PoE |
| PowerConnect 6248s | Desks and storage VLAN |
| NETGEAR GS724T | CIMC / out-of-band only |

`./scripts/als-job.sh Rscript analysis.R` exports `OMP_NUM_THREADS` and `R_MAX_VSIZE` so R/Python jobs fill the worker slice.

## Using the Cisco HX240c (~700 GB RAM)

Treat the server as a **bare-metal Ubuntu compute node** for RNA-seq, single-cell, and survival analysis. Do not stand HyperFlex or VMware back up. Details are on the Lab node page in the app.

Useful public code, after you have the matching data:

- [amp-als/data-model](https://github.com/amp-als/data-model)
- [BSmithLab/ALSPatientStratification](https://github.com/BSmithLab/ALSPatientStratification)
- [yzhao80/ALS_RNA](https://github.com/yzhao80/ALS_RNA)
- [thecml/FunctionalALS](https://github.com/thecml/FunctionalALS)
- [obkz/ALS_biomarker_SRMA](https://github.com/obkz/ALS_biomarker_SRMA)

Data that usually requires an application: [ALS Knowledge Portal](https://ampals.synapse.org/), [Answer ALS](https://dataportal.answerals.org/home), [Target ALS](https://dataportal.targetals.org/), [PRO-ACT](https://ncri1.partners.org/ProACT/Data/Index/).
