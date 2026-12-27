// @vitest-environment node
import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';

const modules = globSync('src/**/*.module.css');
const components = globSync('src/**/*.tsx').map(file => ({
  file,
  code: readFileSync(file, 'utf8'),
}));

test('hay módulos que revisar', () => {
  expect(modules.length).toBeGreaterThan(10);
});

test.each(modules)('%s no tiene clases sin usar', file => {
  const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\/|url\([^)]*\)/g, '');
  const classes = new Set([...css.matchAll(/\.([a-zA-Z][\w-]*)/g)].map(match => match[1]!));
  const code = components
    .filter(component => {
      const from = path.relative(path.dirname(component.file), file);
      return component.code.includes(`'${from.startsWith('.') ? from : `./${from}`}'`);
    })
    .map(component => component.code)
    .join('\n');
  const isUsed = (name: string) =>
    code.includes(`styles.${name}`) || (code.includes('styles[') && code.includes(`'${name}'`));
  expect([...classes].filter(name => !isUsed(name))).toEqual([]);
});

test('cada variable de tokens.css se usa', () => {
  const css = globSync('src/**/*.css')
    .map(file => readFileSync(file, 'utf8'))
    .join('\n');
  const tokens = [
    ...readFileSync('src/styles/tokens.css', 'utf8').matchAll(/^ {2}(--[\w-]+):/gm),
  ].map(match => match[1]!);
  expect(tokens.length).toBeGreaterThan(10);
  expect(tokens.filter(token => !css.includes(`var(${token})`))).toEqual([]);
});
