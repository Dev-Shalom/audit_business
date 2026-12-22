# Saved Frontend Design Skills Reference

Reusable principles distilled from the three requested design skill repositories so they can be referenced in future builds within this workspace.

## 1. Emil Kowalski (`emilkowalski/skills`)
- Keep routine UI transitions fast (150ms to 260ms) with smooth settling curves (`cubic-bezier(0.22, 1, 0.36, 1)`); avoid sluggish or bouncy default easings.
- Animate compositor-only properties (`transform`, `opacity`) rather than layout geometry (`width`, `height`, `top`, `left`).
- Give buttons subtle tactile press feedback (`active:scale-[0.985]`).
- Never enter modals or cards from `scale(0)`; use gentle opacity + subtle translation or `scale(0.97)`.
- Always respect `prefers-reduced-motion: reduce`.

## 2. Taste Skill (`Leonxlnx/taste-skill`, `design-taste-frontend`)
- Start with a one-line Design Read defining page kind, audience, tone, and visual system.
- Dial variance, motion intensity, and visual density to fit the domain rather than applying a generic template.
- Avoid repetitive "AI slop" defaults: no purple/blue gradients, no nested card-in-card boxes, no decorative pulsing dots, no fake status telemetry, no pill badge clutter.
- Use deliberate typography with clean hierarchy, balanced headlines (`text-wrap: balance`), and `tabular-nums` for figures.
- Verify the rendered app in desktop and mobile viewports before finishing.

## 3. Apple Design Skill (`dickwu/apple-design-skill`)
- Follow Human Interface Guidelines fundamentals: clarity, deference, and restraint.
- Ensure touch targets are at least 44x44px (48px+ preferred for primary mobile choices and actions).
- Maintain strong foreground/background contrast (WCAG AA minimum, 4.5:1 for body text) and never signal meaning by color alone.
- Keep navigation predictable, clear, and accessible with native HTML controls and visible focus indicators.
- Respect thumb-friendly mobile spacing, readable line lengths, and clean vertical rhythm.

## 4. Typography Rule (Saved)
Do not default to a generic serif or a generic sans. Choose a unique font pairing that matches this specific business and its character: its industry, its customers, and the feeling its brand should give. For example, an examination centre should feel institutional and trustworthy, a hotel premium and calm, a pharmacy clean and clinical, a logistics company bold and efficient. Pick real fonts with character, pair a distinctive display or heading font with a highly readable body font, and state in one line why the pairing suits this business. Tabular figures for NGN amounts. Small caps quiet labels. No default template typography.

Current audit app pairing: `Bricolage Grotesque` (headings) + `Public Sans` (body). Warm, decisive display type paired with a clean institutional sans built for plain-spoken forms and audits.
