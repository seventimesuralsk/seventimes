// Свой обфускатор: 1) все строки уезжают в зашифрованный массив (подстановка символов — в отличие
// от base64 почти не раздувает файл и хорошо сжимается); 2) terser убирает пробелы и переименовывает
// все внутренние переменные. Глобальные имена НЕ трогаем — на них держатся onclick и другие файлы.
// node tools/obfuscate.mjs <вход.js> <выход.js>
import { createRequire } from 'module';
import { execSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
const require = createRequire(import.meta.url);
const ts = require('/opt/node22/lib/node_modules/typescript');
// terser ставим один раз во временную папку — в репозиторий он не попадает
const TD = path.join(os.tmpdir(), 'st-terser');
if (!fs.existsSync(path.join(TD, 'node_modules/terser'))) {
  fs.mkdirSync(TD, { recursive: true });
  execSync('npm i terser@5 --prefix ' + JSON.stringify(TD) + ' --ignore-scripts --no-audit --no-fund --silent', { stdio: 'inherit' });
}
const { minify } = require(path.join(TD, 'node_modules/terser'));

const [inPath, outPath] = process.argv.slice(2);
const code = fs.readFileSync(inPath, 'utf8');
const sf = ts.createSourceFile(inPath, code, ts.ScriptTarget.ES2017, true);

// ключ зависит от имени файла: одинаковый исходник → одинаковый результат, лишних версий файла не плодим
let seed = [...path.resolve(outPath).split('/').slice(-3).join('/')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 2166136261);
const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
const rnd = () => { let n; do n = '_0x' + Math.floor(rand() * 0xfffff).toString(16).padStart(5, '0'); while (code.includes(n)); return n; };
const ARR = rnd(), CACHE = rnd(), DEC = rnd();
// ASCII 35..126 без «\» сдвигаем по кругу внутри списка, кириллицу — xor внутри её блока
const LO = 35, N = 92, SH = 11 + Math.floor(rand() * 70), X = 1 + Math.floor(rand() * 254);
const enc = (t) => [...Array(t.length).keys()].map((i) => {
  const c = t.charCodeAt(i);
  return String.fromCharCode(c >= LO && c < LO + N ? LO + (c - LO + SH) % N : c >= 0x400 && c < 0x500 ? c ^ X : c);
}).join('');

const strings = [], seen = new Map();
const f = ts.factory;
const isDirective = (n) => n.parent && ts.isExpressionStatement(n.parent) && n.parent.expression === n && n.text === 'use strict';
const isPropName = (n) => {
  const p = n.parent;
  return p && (ts.isPropertyAssignment(p) || ts.isMethodDeclaration(p) || ts.isPropertyDeclaration(p)
    || ts.isGetAccessorDeclaration(p) || ts.isSetAccessorDeclaration(p) || ts.isEnumMember(p)) && p.name === n;
};
const transformer = (ctx) => (root) => {
  const visit = (node) => {
    if (ts.isStringLiteral(node) && node.text.length > 2 && !isDirective(node) && !isPropName(node)) {
      let i = seen.get(node.text);
      if (i === undefined) { i = strings.push(enc(node.text)) - 1; seen.set(node.text, i); }
      return f.createCallExpression(f.createIdentifier(DEC), undefined, [f.createNumericLiteral(i)]);
    }
    return ts.visitEachChild(node, visit, ctx);
  };
  return ts.visitNode(root, visit);
};
const result = ts.transform(sf, [transformer]);
const body = ts.createPrinter({ removeComments: true, newLine: ts.NewLineKind.LineFeed }).printFile(result.transformed[0]);
result.dispose();

// расшифровка с кешем: каждая строка — один раз (без просадки на слабых телефонах)
const header = 'var ' + ARR + '=' + JSON.stringify(strings) + ',' + CACHE + '=[];\n'
  + 'function ' + DEC + '(i){var r=' + CACHE + '[i];if(r!==undefined)return r;var s=' + ARR + '[i],c,k;r="";for(k=0;k<s.length;k++){c=s.charCodeAt(k);'
  + 'r+=String.fromCharCode(c>=' + LO + '&&c<' + (LO + N) + '?' + LO + '+(c-' + LO + '+' + (N - SH) + ')%' + N + ':c>=1024&&c<1280?c^' + X + ':c)}return ' + CACHE + '[i]=r}\n';

const out = await minify(header + body, {
  ecma: 2017, toplevel: false, compress: { ecma: 2017, booleans: false, passes: 1 }, mangle: { toplevel: false }, format: { ecma: 2017, comments: false },
});
fs.writeFileSync(outPath, out.code + '\n');
console.error('ok', inPath.split('/').slice(-2).join('/'), '→ строк:', strings.length, '· размер:', code.length, '→', out.code.length);
