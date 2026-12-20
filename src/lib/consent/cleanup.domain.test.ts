// @vitest-environment-options {"url":"https://www.example.com/"}
import { describe, expect, it } from 'vitest';
import { cleanupCategory } from './cleanup';

describe('cleanupCategory on a www host', () => {
  it('deletes analytics cookies Google scoped to the parent domain', () => {
    document.cookie = '_ga=GA1.1.1; domain=.example.com; path=/';
    document.cookie = '_ga_ABC=GS1.1.1; domain=.example.com; path=/';
    document.cookie = 'theme=dark; path=/';
    expect(document.cookie).toContain('_ga=');

    cleanupCategory('analytics');

    expect(document.cookie).not.toContain('_ga');
    expect(document.cookie).toContain('theme=dark');
  });
});
