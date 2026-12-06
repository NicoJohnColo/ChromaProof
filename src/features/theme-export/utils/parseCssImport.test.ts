import { describe, expect, it } from 'vitest';
import { parseCssTokens } from './parseCssImport';

describe('theme-export parseCssTokens', () => {
  it('parses :root and .dark CSS variables in HEX and OKLCH', () => {
    const css = `
      :root {
        --color-bg: #FAFAFA;
        --color-surface: #FFFFFF;
        --color-primary: oklch(51.1% 0.230 277);
        --color-text: #09090B;
      }
      .dark {
        --color-bg: #09090B;
        --color-primary: #818CF8;
      }
    `;

    const parsed = parseCssTokens(css);
    expect(parsed.matchedCount).toBe(6);
    expect(parsed.derivedDark).toBe(false);
    expect(parsed.tokens.light.bg).toBe('#FAFAFA');
    expect(parsed.tokens.light.primary).toBe('#4F46E5');
    expect(parsed.tokens.dark.primary).toBe('#818CF8');
  });

  it('auto-derives dark mode when only light declarations are pasted', () => {
    const parsed = parseCssTokens('--primary: #0EA5E9; --background: #F8FAFC;');
    expect(parsed.matchedCount).toBe(2);
    expect(parsed.derivedDark).toBe(true);
    expect(parsed.tokens.light.primary).toBe('#0EA5E9');
  });
});
