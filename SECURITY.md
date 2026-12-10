# Security

## Reporting

Please report security issues privately to the maintainer instead of opening a
public issue with exploit details.

## Data and privacy

- Learning data is stored locally under the DSH home directory
  (`%DSH_HOME%/homebody-university`) or in the browser IndexedDB fallback.
- The Kokoro helper listens on `127.0.0.1` only and does not upload text.
- The plugin never asks for or stores third-party API keys.
- Imported books and exported backups can contain personal study data; review
  them before attaching to an issue or committing them.
