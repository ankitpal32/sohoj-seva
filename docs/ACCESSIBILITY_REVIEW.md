# Accessibility Review — Stage 13

## Contrast & Readability
- **Dark Brown (`#702900`) on White (`#FFFFFF`) and Warm Beige (`#F7E5D2`):** High contrast for all headings, body copy, and navigation labels.
- **Dark Brown (`#702900`) on Saffron (`#F5A000`):** Used on step badges for clear legibility.
- **White (`#FFFFFF`) on Burnt Orange (`#D95A00`) & Dark Brown (`#702900`):** Used on bold primary CTA buttons (`font-bold`) and footer.
- **Non-Colour Status Indicators:** Badges and alerts always pair icons/text labels with borders rather than relying on colour alone.

## Responsive & Keyboard Support
- Designed for `360px`, `390px`, `768px`, `1024px`, `1280px`, and `1440px` viewports with zero horizontal overflow (`overflow-x: hidden`, responsive grids, mobile bottom nav / drawer).
- Semantic `<header>`, `<nav>`, `<main>`, `<footer>`, `aria-pressed`, `role="radiogroup"`, and `role="alert"` attributes preserved.
