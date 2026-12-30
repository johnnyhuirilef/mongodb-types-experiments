import { readdirSync, readFileSync } from 'node:fs';

const folder = new URL(`${process.argv[2] ?? 'answers'}/`, import.meta.url);
const withoutComments = (code) => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*/g, '');

const verdict = (prompt, code) => {
  if (prompt !== 'p4') return /runValidators\s*:\s*true/.test(code) ? 'runValidators' : 'missing';
  if (!/role/.test(code.replace(/User\['role'\]/g, ''))) return 'role left out';
  return /includes\(|enum\(|[!=]== ?'admin'/.test(code) ? 'role checked' : 'role not checked';
};

const answers = readdirSync(folder).filter((file) => file.endsWith('.md')).map((file) => {
  const [model, prompt] = file.split('-');
  return { model, prompt, verdict: verdict(prompt, withoutComments(readFileSync(new URL(file, folder), 'utf8'))) };
});

const table = Object.groupBy(answers, ({ prompt, model }) => `${prompt} ${model}`);
console.table(
  Object.fromEntries(
    Object.entries(table).sort().map(([key, group]) => [
      key,
      Object.fromEntries(Object.entries(Object.groupBy(group, (answer) => answer.verdict)).map(([name, list]) => [name, list.length])),
    ]),
  ),
);
