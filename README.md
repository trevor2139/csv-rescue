# CSV Rescue
Copy the folder and open index.html in a modern browser. No server or install.
Click Try sample or select sample.csv. Toggle Trim edges and watch the duplicate
decision change. Apply with defaults and download a three-row copy including header.
Open tests.html for automated checks.

[OpenRefine](https://openrefine.org/) supports extensive data transformation.
Here every row has an immediate before/after view including deletion reasons,
and any option change invalidates the export. First row is protected from deletion.
Exact case-sensitive deduplication follows cleanup. Normalize uses NFC and collapses
spaces and tabs. UTF-8 comma files only, held in memory. Uneven rows are flagged,
not padded. Quoting is rewritten. Formula values are preserved, so use text import
for untrusted spreadsheet data.
