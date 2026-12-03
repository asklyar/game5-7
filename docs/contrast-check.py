#!/usr/bin/env python3
"""U01: WCAG contrast of every text/background pair used in css/main.css.
Run: python3 docs/contrast-check.py   (exit 1 if a pair fails)
Need: normal text >= 4.5, large text (>= 24px, or >= 18.66px bold) >= 3, UI outlines/icons >= 3."""
import sys

def lum(h):
    h = h.lstrip('#')
    r, g, b = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)

def ratio(a, b):
    la, lb = lum(a), lum(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)

THEMES = {
  'day': dict(bg='#F4F8FB', card='#FFFFFF', text='#1D2B44', muted='#4A5A73', outline='#1D2B44',
              star='#B7791F', info='#1F5FA8', primary='#E63946', onprimary='#FFFFFF'),
  'night': dict(bg='#14213D', card='#1D2B44', text='#F4F8FB', muted='#B9C6DA', outline='#C9D6EA',
                star='#FFD166', info='#9CC9FF', primary='#E63946', onprimary='#FFFFFF'),
}
FIXED = dict(math='#FFD166', ukr='#A8E6CF', en='#BDE0FE', nature='#CDEAC0',
             ok='#BFE8C8', wrong='#FFE2A8', hint='#FFF1B8', navy='#1D2B44')

rows = []  # (theme, name, fg, bg, kind, need)
for t, c in THEMES.items():
    rows += [
      (t, 'body text on page', c['text'], c['bg'], 'normal', 4.5),
      (t, 'body text on card', c['text'], c['card'], 'normal', 4.5),
      (t, 'muted text on page', c['muted'], c['bg'], 'normal', 4.5),
      (t, 'muted text on card', c['muted'], c['card'], 'normal', 4.5),
      (t, 'info/ability text on page (evolution stages)', c['info'], c['bg'], 'normal', 4.5),
      (t, 'info/ability text on card', c['info'], c['card'], 'normal', 4.5),
      (t, 'stars on card (large text)', c['star'], c['card'], 'large', 3.0),
      (t, 'stars on page (large text)', c['star'], c['bg'], 'large', 3.0),
      (t, 'primary button label (28px bold = large)', c['onprimary'], c['primary'], 'large', 3.0),
      (t, 'primary button vs page (UI shape)', c['primary'], c['bg'], 'ui', 3.0),
      (t, 'primary button vs card (UI shape)', c['primary'], c['card'], 'ui', 3.0),
      (t, 'secondary outline vs page', c['outline'], c['bg'], 'ui', 3.0),
      (t, 'secondary outline vs card', c['outline'], c['card'], 'ui', 3.0),
    ]
for k in ('math', 'ukr', 'en', 'nature'):
    rows.append(('both', 'tile ' + k + ' (dark text)', FIXED['navy'], FIXED[k], 'normal', 4.5))
rows += [
  ('both', 'correct tile text', FIXED['navy'], FIXED['ok'], 'normal', 4.5),
  ('both', 'wrong (amber) tile text', FIXED['navy'], FIXED['wrong'], 'normal', 4.5),
  ('both', 'hint box text', FIXED['navy'], FIXED['hint'], 'normal', 4.5),
  ('both', 'correct check mark (#1B6B35) on correct tile', '#1B6B35', FIXED['ok'], 'ui', 3.0),
  ('both', 'wrong amber border (#8A5A00) on amber', '#8A5A00', FIXED['wrong'], 'ui', 3.0),
  ('both', 'evolution-chain star 24px (#8A5A00) on done stage (large)', '#8A5A00', FIXED['ok'], 'large', 3.0),
  ('both', 'evolution-chain ability (#1F5FA8) on done stage', '#1F5FA8', FIXED['ok'], 'normal', 4.5),
  ('day', 'focus ring (#2457C5) vs card', '#2457C5', THEMES['day']['card'], 'ui', 3.0),
  ('night', 'focus ring (#FFD166) vs card', '#FFD166', THEMES['night']['card'], 'ui', 3.0),
  ('day', 'focus ring (#2457C5) vs page', '#2457C5', THEMES['day']['bg'], 'ui', 3.0),
  ('night', 'focus ring (#FFD166) vs page', '#FFD166', THEMES['night']['bg'], 'ui', 3.0),
]
bad = 0
print('%-6s %-48s %-8s %-8s %6s %5s  %s' % ('theme', 'pair', 'fg', 'bg', 'ratio', 'need', 'ok'))
for t, name, fg, bg, kind, need in rows:
    r = ratio(fg, bg)
    ok = r >= need
    bad += 0 if ok else 1
    print('%-6s %-48s %-8s %-8s %6.2f %5.1f  %s' % (t, name, fg, bg, r, need, 'PASS' if ok else 'FAIL'))
print('%d pairs, %d failing' % (len(rows), bad))
sys.exit(1 if bad else 0)
