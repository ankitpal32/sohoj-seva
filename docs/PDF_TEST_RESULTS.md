# PDF Generation & Font Test Results — Stage 4

**Test Date:** `2026-12-05`

## PDF Architecture (`client/src/lib/documents/pdfGenerator.js`)
- **Library:** `jspdf` (`v3.0.1`), A4 portrait (`210mm × 297mm`), `14mm` margins.
- **Bengali Font Strategy:** `@fontsource/noto-sans-bengali` (`400`, `600`, `700`) is bundled locally in `client/src/styles/index.css` (zero external CDN dependency).
- **Rendering:**
  - **Browser PDF Export:** Renders structured A4 pages onto a 150-DPI HTML5 `<canvas>` (`1240 × 1754` px) using explicit `#hex` colors and the browser's native OpenType/HarfBuzz text shaper (`Noto Sans Bengali`), then embeds each page into `jsPDF` with automatic multi-page slicing and page numbering (`Page X of Y` / `পৃষ্ঠা X / Y`).
  - **A4 Print-to-PDF:** `@page { size: A4; margin: 14mm; }` and `@media print` CSS in `client/src/styles/index.css` hide navigation chrome and print `.print-only-container` with native vector text.
  - **Node/Vitest Fallback:** Structural `jsPDF` pagination path used when DOM `<canvas>` is unavailable.

## Automated Test Results (`pdfGenerator.test.js`)
All 2 automated tests passed:
1. **Checklist PDF Binary Generation:** Verified `%PDF-` header, `application/pdf` Blob type, filename (`sohoj-seva-checklist-SS-PDF-BN-bn.pdf`), and `>= 1` A4 page.
2. **Multi-Page A4 Pagination:** Verified long preparation notes paginate cleanly across `> 1` A4 pages.

## Honest Verification Scope
- Automated Vitest checks verified `%PDF-` binary output and multi-page pagination via the Node structural fallback.
- Live browser Canvas Bengali conjunct rendering and interactive Print/Download buttons were not executed in Chrome DevTools in this environment because Chrome remote debugging (`DevToolsActivePort`) was unavailable.
