import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

const currentDir = dirname(fileURLToPath(import.meta.url));
const indexHtml = readFileSync(resolve(currentDir, '../../../index.html'), 'utf8');

describe('index.html localization', () => {
  it('uses Chinese document metadata for the desktop window', () => {
    expect(indexHtml).toContain('<html lang="zh-CN">');
    expect(indexHtml).toContain('<title>演唱会购票助手</title>');
  });
});
