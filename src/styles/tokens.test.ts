// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { designTokens } from '@/config/design-tokens';
import {
  BREAKPOINTS_SCSS_PATH,
  TOKENS_CSS_PATH,
  renderBreakpointsScss,
  renderTokensCss,
} from '../../scripts/generate-tokens';

describe('generated design tokens', () => {
  it('tokens.css is in sync with design-tokens.ts (run `npm run tokens`)', () => {
    expect(readFileSync(TOKENS_CSS_PATH, 'utf8')).toBe(renderTokensCss());
  });

  it('_breakpoints.scss is in sync with design-tokens.ts (run `npm run tokens`)', () => {
    expect(readFileSync(BREAKPOINTS_SCSS_PATH, 'utf8')).toBe(renderBreakpointsScss());
  });

  it('detects a breakpoint change that was not regenerated', () => {
    const changed = {
      ...designTokens,
      breakpoint: { ...designTokens.breakpoint, md: '60rem' },
    };
    expect(renderBreakpointsScss(changed)).not.toBe(readFileSync(BREAKPOINTS_SCSS_PATH, 'utf8'));
    expect(renderTokensCss(changed)).not.toBe(readFileSync(TOKENS_CSS_PATH, 'utf8'));
  });
});
