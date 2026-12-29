# Toolbox · Pure Offline Local Utility Suite

[English](./README.en.md) | [简体中文](./README.md)

A **pure static, 100% offline, zero-upload, zero-persistence** collection of everyday developer & security utilities running entirely inside the browser. No build step, no backend, and no CDN dependencies — double-click `index.html` locally or deploy directly to any static host.

---

## Key Features

- **100% Offline Execution**: Protected by a strict Content Security Policy (`connect-src 'none'`), with zero external requests, analytics, or CDNs. Works fully without an internet connection.
- **Zero Persistence Privacy**: Never reads or writes `localStorage`, `sessionStorage`, `IndexedDB`, or cookies. All secrets, inputs, hashes, and decoded QR images stay strictly in volatile page memory and are cleared on reset or tab close.
- **Bilingual UI (English & 简体中文)**: Automatically detects browser language (`navigator.languages`) on load, with a synchronized language dropdown across the Home portal, Tool topbar, and `404.html` that preserves in-memory work when switching.
- **5 UI Themes × Light / Dark Mode**: Includes **Soft Azure**, **Minimal Swiss**, **Warm Paper**, **Nordic Mint**, and **Aurora Glass**, with automatic time-based Light/Dark styling and manual toggle.
- **Collapsible Tool Sidebar & 4-Way Workspace**: Inside any tool, a persistent left sidebar lets you jump directly between tools without returning Home (collapses into a compact icon rail on desktop and turns into a slide-over drawer on mobile); switch between **Left / Right / Top / Bottom** input layouts on the fly. All dimensions and positions use relative units (`% / vw / vh / em / rem / fr`) with zero fixed `px` widths, heights, or offsets.
- **Standalone Bilingual 404 Page**: Self-contained `404.html` with inline SVG favicon, Day/Night themes, and language dropdown.

---

## Built-in Tools

| Tool | Route | Capabilities |
| --- | --- | --- |
| **Hash Calculator** | `#hash` | **Unified auto-detect input for text & files** (type, page-wide `Ctrl+V` paste of text/screenshots/files, or drag & drop any file size); supports `MD5`, `SHA-1`, `SHA-256`, `SHA-384`, `SHA-512`, and **HMAC** mode; 3-tier speed engine (**Web Crypto hardware acceleration** up to `64 MB`, **multi-core Web Worker + 2 MB double-buffered streaming** for huge files, automatic `file://` fallback) plus per-algorithm incremental caching; lowercase/uppercase Hex, Base64 output & checksum verification. |
| **2FA / TOTP** | `#totp` | RFC 6238 TOTP generator (defaults to standard `SHA-1 · 6d · 30s` with collapsible "Advanced" settings); clean zero-nesting multi-line secret input (one per line, plain secret / `Name: Secret` / `otpauth://` + one-click key masking), circular countdown ring, `-30s / Live / +30s` offset, Stacked/Split view; **offline QR-to-text & secret decoder** via page-wide `Ctrl+V` screenshot paste, drag & drop, or file picker; **Clear All** wipes both secret rows and decoded QR text/preview. |
| **Timestamp Converter** | `#timestamp` | Powered by the browser's native `Intl.DateTimeFormat` IANA timezone engine (automatic DST): live **Beijing (`Asia/Shanghai`)** primary clock + **UTC, New York, Los Angeles, London, Paris/Berlin, Tokyo, Seoul, Singapore, and Sydney** (pause/resume or sync with input timestamp); bidirectional Unix timestamp (`10`-digit s / `13`-digit ms / `16`-digit μs) ↔ multi-timezone datetime conversion & relative time. |
| **Base64 Codec** | `#base64` | Full UTF-8 (CJK & Emoji) text encode/decode with standard Base64, URL-safe **Base64URL**, 76-char wrapping, and one-click swap; **File → Base64 / Data URI** (20 MB cap with 32 KB smooth textarea preview while copy & `.txt` download export the full string) and **Base64 → File / Image** restoration with safe raster-only image preview. |
| **Random Generator** | `#random` | Unbiased offline CSPRNG (`crypto.getRandomValues` + rejection sampling & Fisher-Yates shuffle) for strong passwords, alphanumeric tokens, Hex keys, and **UUID v4**; configurable length (`1–512`), batch count (`1–100`), character sets, ambiguous-char filter (`0O1lI`), custom include/exclude rules, and live Shannon entropy & strength meter. |

---

## Quick Start

### 1. Open Directly Offline (Zero Setup)
Clone or download this repository and open [`index.html`](./index.html) directly in any modern browser.

### 2. Local Static Server Preview (Optional)
```bash
# Python 3
python -m http.server 8080

# Or with Node.js
npx serve .
```
Then open `http://localhost:8080`.

### 3. Static Hosting Deployment
Deploy the folder directly as static files — no build command needed:
- **GitHub Pages / Gitee Pages**
- **Cloudflare Pages / Vercel / Netlify**
- **Nginx / Caddy / Apache** (point `error_page 404` to `404.html`)

> Note: The main app and all 4 tools use relative `./` asset paths and `#hash` routing, so the same repository works cleanly on root domains, subdomains (e.g. `https://tools.example.com/`), subpaths, and local `file://`.

---

## Project Structure

```text
.
├── index.html                   # Main entry (strict offline CSP + inline SVG favicon)
├── 404.html                     # Standalone bilingual 404 page (Light/Dark + language dropdown)
├── README.md                    # Chinese documentation
├── README.en.md                 # English documentation
├── assets/
│   └── portal.png               # Home portal illustration
├── css/
│   └── style.css                # 5 themes × Light/Dark × relative-unit responsive styles
└── js/
    ├── app.js                   # Hash router, theme/layout manager, bilingual i18n core
    ├── hash-worker.js           # Same-origin multi-core Web Worker for large file hashing
    ├── tools/
    │   ├── hash.js              # Hash calculator (unified auto-detect + 3-tier speed engine)
    │   ├── totp.js              # 2FA / TOTP generator & offline QR decoder
    │   ├── timestamp.js         # Timestamp converter & 10-zone world clock
    │   ├── base64.js            # Bidirectional Base64 text & file/image codec
    │   └── random.js            # Unbiased CSPRNG random string, password & UUID v4 generator
    └── vendor/                  # Locally bundled offline libraries (zero CDN)
        ├── jsQR.js
        ├── md5.min.js
        ├── otpauth.umd.min.js
        ├── sha1.min.js
        ├── sha256.min.js
        └── sha512.min.js
```

---

## Security & Privacy Architecture

1. **Strict Network Isolation**: Both `index.html` and `404.html` enforce `<meta http-equiv="Content-Security-Policy">` blocking `connect-src`, `object-src`, and `form-action`. Neither application code nor vendored libraries call `fetch`, `XMLHttpRequest`, or `WebSocket`.
2. **Ephemeral Memory-Only State**: Secrets, decoded QR previews (`blob:` URLs), and conversion results live only in page memory and are actively revoked/cleared on reset, route leave, or tab close.
3. **XSS Defense**: Dynamic output is escaped or written via `textContent`; Base64 image previews restrict rendering to safe raster formats (excluding scriptable SVG).

---

## Credits (Bundled Offline Libraries)

- [js-md5](https://github.com/emn178/js-md5) / [js-sha1](https://github.com/emn178/js-sha1) / [js-sha256](https://github.com/emn178/js-sha256) / [js-sha512](https://github.com/emn178/js-sha512)
- [otpauth](https://github.com/hectorm/otpauth)
- [jsQR](https://github.com/cozmo/jsQR)
