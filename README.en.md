# BeanDesk · Business Ledger (Secondary Development)

[![Upstream](https://img.shields.io/badge/upstream-SuperDaniel--cn%2FBeanDesk-6e7681?logo=github)](https://github.com/SuperDaniel-cn/BeanDesk)
[![License](https://img.shields.io/badge/license-AGPL--3.0-blue.svg)](./LICENSE)

> A local-first Beancount desktop workbench for individuals, independent creators, and one-person companies.

**Download: [Releases v0.3.0](https://github.com/moc2216/BeanDesk/releases/tag/v0.3.0)** (macOS Apple Silicon / Windows x64; unsigned, first launch needs a manual override)

[简体中文](README.md) | English

## Origin and relationship

This project is a derivative of [SuperDaniel-cn/BeanDesk](https://github.com/SuperDaniel-cn/BeanDesk).

- Original author: **SuperDaniel-cn**
- Original license: **AGPL-3.0**
- This repository is not an official release by the original author and does not represent them
- The original copyright, design notes, and handbook chapters are retained; changes in this branch are also released under **AGPL-3.0**
- See [SECONDARY-DEVELOPMENT.md](./SECONDARY-DEVELOPMENT.md) for the change scope

## What this branch changes

The local ledger, Fava reports, documents, query console, and backup workflow from the original project remain intact. This branch focuses on three areas: **Windows desktop fixes, report reading experience, and interface legibility**.

![BeanDesk overview: trial balance and operating data](./docs/images/readme/overview.png)

### Windows desktop fixes

Upstream already ships macOS, Windows, and Linux packages plus a Windows x64 installer. This branch fixes the Windows-specific issues found on real hardware:

- Removed the unlocalized native menu bar (File/Edit/View/Window/Help); macOS keeps a localized View/zoom menu
- Full-color tray icon so it stays visible on grey taskbars; `Ctrl + / - / 0` handled in the frontend
- Added Job Object process-tree management so exit stops only the engine this session started
- Added a Windows CI job that builds the installer, performs a silent install, and verifies the bundled engine and restic

### Report reading experience

- Two-column balance sheet with asset and liability composition in the right rail
- KPI summaries on the income statement and cash flow statement
- Chinese, full-pinyin, and initials search in the trial balance; expand/collapse
- Consistent card and summary treatment across the four statements
- Improved prior-period comparison and period switching

![Income statement: KPI summary and prior-period comparison](./docs/images/readme/income.png)

### Charts and portfolio

- Charts page covering net worth, cash flow, savings rate, composition, and payees
- Asset allocation by asset class, group, or account
- Portfolio targets with quick selection
- Stable category colors, plus empty, failure, and unconverted-currency states
- Keyboard-readable chart details

![Charts: net-worth trend, asset allocation, and spending mix](./docs/images/readme/charts.png)

### Periods, amounts, and empty states

- Year, quarter, month, and custom date ranges
- Select first, then apply; one-click clear
- Separate true zero, no data, and missing FX instead of treating failures as zero
- Crypto precision by unit
- Consistent amount formatting between the UI and CSV export

### Legibility and accessibility

- Warm canvas and high-chroma data colors instead of muddy tones
- Comfortable and compact density modes
- 70%–250% interface zoom with shortcuts
- Focus trapping in the period dialog, reduced motion, and chart contrast fixes
- Toggle between localized account names and raw account paths

### Brand, docs, and engineering

- Bean-and-ledger app icon, tray icon, and About page
- Original author and upstream repository placed prominently in the handbook
- Bilingual handbook and secondary-development notes
- Backs up changed `policies/base` files before a ledger upgrade and shows them in Settings
- 196 web tests and 155 Rust tests
- macOS and Windows CI; lazy-loaded report and settings pages

## Retained from the original project

The local Beancount / Fava workflow, document preview, BQL query and CSV export, local MCP, Git snapshots, and restic encrypted backups come from the original project and are retained. They are not claimed as new work here.

This branch does not add cloud sync or online collaboration; the ledger remains a local Beancount file.

## Who it is for

- People who want their ledger to stay on their own machine without a cloud account
- People using Beancount for personal or one-person-company books
- People who want more readable reports, charts, and period comparisons than plain text

## Quick start

The current development version is **0.3.0**. Official installers will be published on this repository's Releases page.

From source:

```bash
git clone https://github.com/moc2216/BeanDesk.git
cd BeanDesk
make install
make desktop
```

Checks:

```bash
make test
```

## Docs and license

- Handbook: [docs/content/docs](./docs/content/docs)
- Secondary development: [SECONDARY-DEVELOPMENT.md](./SECONDARY-DEVELOPMENT.md)
- Notices: [NOTICE](./NOTICE)
- License: [AGPL-3.0](./LICENSE)
