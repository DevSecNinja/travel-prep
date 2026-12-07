import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { parseYaml } from '../src/yaml.js';

describe('parseYaml', () => {
  it('parses two-category list format', () => {
    const text = `
must-have:
  - passport
  - toothbrush
nice-to-have:
  - umbrella
`;
    expect(parseYaml(text)).toEqual({
      'must-have': ['passport', 'toothbrush'],
      'nice-to-have': ['umbrella'],
    });
  });

  it('ignores comments and blank lines', () => {
    const text = `
# top-comment
must-have:
  - passport  # trailing comment

  - socks
nice-to-have:
`;
    const out = parseYaml(text);
    expect(out['must-have']).toEqual(['passport', 'socks']);
    expect(out['nice-to-have']).toEqual([]);
  });

  it('strips surrounding quotes', () => {
    expect(parseYaml(`must-have:\n  - "tooth paste"\n  - 'socks'\n`)).toEqual({
      'must-have': ['tooth paste', 'socks'],
    });
  });

  it('throws on unsupported lines', () => {
    expect(() => parseYaml('foo: bar\n')).toThrow();
  });

  it('skips a document-start marker', () => {
    expect(parseYaml(`---\nmust-have:\n  - passport\n`)).toEqual({
      'must-have': ['passport'],
    });
  });

  it('parses the seed file', () => {
    const text = readFileSync(new URL('../data/items.yaml', import.meta.url), 'utf8');
    const out = parseYaml(text);
    expect(Object.keys(out).length).toBeGreaterThan(0);
    for (const items of Object.values(out)) {
      expect(items.length).toBeGreaterThan(0);
    }
  });
});
