import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ESLint, Linter } from 'eslint';
import parser from '@angular-eslint/template-parser';
import rule from './no-raw-class-values.mjs';

const linter = new Linter();
const config = [
  {
    files: ['**/*.html'],
    languageOptions: { parser },
    plugins: { local: { rules: { tokens: rule } } },
    rules: { 'local/tokens': 'error' }
  }
];
const lint = (html) => linter.verify(html, config, { filename: 'test.html' });

test('detects raw values in static and bound classes', () => {
  for (const html of [
    `<div class='bg-[#fff]'></div>`,
    `<div class="text-primary\n w-[1920px]"></div>`,
    `<div [class]="active ? 'bg-[#fff]' : 'bg-primary'"></div>`,
    `<div class="{{ active ? 'bg-[#fff]' : 'bg-primary' }}"></div>`,
    `<div class="w-[12px] {{ extraClass }}"></div>`,
    `<div class="{{ extraClass }} bg-[#fff]"></div>`,
    `<div [ngClass]="{'w-[12px]': active}"></div>`,
    `<div [ngClass]="['text-primary', 'bg-[rgb(1,2,3)]']"></div>`,
    `<div [class]="active && 'w-[12px]'"></div>`,
    `<div [class]="prefix + ' w-[12px]'"></div>`,
    `<div [class.w-[12px]]="active"></div>`
  ]) {
    assert.equal(lint(html).filter((message) => message.ruleId === 'local/tokens').length, 1, html);
  }
});

test('checks inline Angular component templates', async () => {
  const eslint = new ESLint();
  const [result] = await eslint.lintText(
    `import { Component } from '@angular/core';\n@Component({ selector: 'x-test', template: '<div class="w-[10px]"></div>' })\nexport class TestComponent {}`,
    { filePath: 'src/inline-token-test.ts' }
  );
  assert.ok(result.messages.some((message) => message.ruleId === 'local/no-raw-class-values'));
});

test('allows tokens, dynamic expressions and unrelated attributes', () => {
  for (const html of [
    `<div class="max-w-(--task-progress-max-width) text-primary"></div>`,
    `<div [class]="className" [class.active]="active"></div>`,
    `<div [class]="color === '#fff' ? 'text-primary' : 'text-secondary'"></div>`,
    `<div [ngClass]="{'text-primary': color === '#fff'}"></div>`,
    `<div [class]="color === '#fff' && 'text-primary'"></div>`,
    `<div class="{{ color === '#fff' ? 'text-primary' : 'text-secondary' }}"></div>`,
    `<div [ngClass]="{'text-primary': active}"></div>`,
    `<div title="bg-[#fff]"></div>`
  ]) {
    assert.deepEqual(lint(html), [], html);
  }
});
