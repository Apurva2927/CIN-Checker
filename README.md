# Filesure CIN & LLPIN Checker

A responsive, browser-based tool for checking and decoding Indian Corporate Identity Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs). Paste one identifier per line to see its format status, decoded fields, and any validation issues.

Important:This tool checks identifier structure only. It does not contact the Ministry of Corporate Affairs (MCA), confirm that an identifier was issued, or verify a company's current status.

Features

1. Validate multiple CINs and LLPINs in one batch, up to 500 nonblank entries.
2. Explain invalid entries with field-specific messages.
3. Decode CIN listing marker, industry code, state, incorporation year, company type, and ROC registration number.
4. Normalize case and surrounding whitespace; accept LLPINs with or without a hyphen.
5. Summarize total, valid, invalid, company, and LLP counts.
6.  Filter and search results, copy them, or export the visible results to CSV.
7.  Use responsive result cards on smaller screens.
8. Process identifiers in the browser without sending them to a backend.

Run locally

Prerequisite: Node.js 20 or later and npm.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## How to use

1. Paste or type one CIN or LLPIN per line. For example:

   ```text
   L17110MH1973PLC019786
   AAA-1234
   ```

2. Click Check identifiers.
3. Review the summary and per-identifier results. Use the filters or search box to narrow the list.
4. Use Copy or Export CSV to copy or download the currently visible results.

Blank lines are ignored, surrounding whitespace is removed, and duplicate entries are kept as separate results. Use Try sample to load example input or Clear to reset the checker.

## Identifier formats checked

### CIN

A CIN is checked as a 21-character value with these positions:

| Characters | Meaning | Expected format |
| --- | --- | --- |
| 1 | Listing marker | `L` or `U` |
| 2-6 | Industry code | Five digits |
| 7-8 | State or territory code | Two recognized letters |
| 9-12 | Incorporation year | Four digits; not `0000` or a future year |
| 13-15 | Company type | Three letters |
| 16-21 | ROC registration number | Six digits |

The checker decodes recognized state and company-type codes using the tables in `src/data/mcaData.js`. It recognizes state-code variants including `TG`/`TS`, `CG`/`CT`, and `UK`/`UR`/`UT`.

Company-type validation currently checks that this segment contains three letters. An unrecognized three-letter code is displayed as `Other company type (...)` but is not, by itself, an error. A format-valid result is not proof that the code or CIN is present in MCA records.

### LLPIN

An LLPIN has three letters followed by four digits. The hyphen after the letters is optional: both `AAA1234` and `AAA-1234` are accepted. Results are displayed in the hyphenated form. LLPINs do not encode listing status, state, incorporation year, or company type.

FLLPIN is a separate MCA identifier category. Its format is not guessed or validated by this checker.

## Privacy and limitations

Validation runs in the browser; the project does not send pasted identifiers to a server or perform an MCA lookup. Do not treat the output as confirmation that a company or LLP exists, is active, or has the displayed current details. For official information, use the [MCA Master Data search](https://www.mca.gov.in/content/mca/global/en/mca/master-data/MDS.html).

## Tests and production build

Run the validator tests:

```sh
npm test
```

Create and preview a production build:

```sh
npm run build
npm run preview
```

The production files are written to `dist/`.

## Project structure

```text
src/
  components/       Input, summary, filters, and result cards
  data/             Sample input and MCA state/type code tables
  types/            TypeScript validation types
  utils/
    validator.js    Pure CIN/LLPIN validation and decoding
    export.ts       CSV download and clipboard formatting
  App.tsx           Main page and application state
tests/
  validator.test.js Node tests for the validation module
.github/
  workflows/
    deploy.yml      GitHub Pages build and deployment workflow
```

The validator and code tables have no UI dependencies, so validation rules can be tested independently from the React interface.

## Deploy to GitHub Pages

The workflow at `.github/workflows/deploy.yml` builds and deploys the site when changes are pushed to the `main` or `master` branch. It can also be started manually from the repository's Actions tab.

1. Push the project to a GitHub repository on `main` or `master`.
2. In the repository, open Settings > Pages and select GitHub Actions as the deployment source.
3. Push a change or start the deployment workflow manually.
4. When the workflow succeeds, open the Pages URL shown in the repository's Settings > Pages or in the workflow run.
