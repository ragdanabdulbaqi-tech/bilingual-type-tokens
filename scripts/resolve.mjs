// A small resolver for this repo: file references, one level of modifiers, aliases.
// It covers what these tokens use, not the whole 2025.10 specification.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const read = (path) => JSON.parse(readFileSync(path, 'utf8'));

function merge(target, source) {
  for (const [key, value] of Object.entries(source)) {
    const isGroup = value && typeof value === 'object' && !Array.isArray(value) && !('$value' in value);
    target[key] = isGroup && !key.startsWith('$') ? merge(target[key] ?? {}, value) : value;
  }
  return target;
}

function flatten(node, path = [], type, out = {}) {
  const ownType = node.$type ?? type;
  if ('$value' in node) {
    out[path.join('.')] = { type: ownType, value: node.$value };
    return out;
  }
  for (const [key, child] of Object.entries(node)) {
    if (!key.startsWith('$')) flatten(child, [...path, key], ownType, out);
  }
  return out;
}

export function resolve(file, input = {}) {
  const doc = read(file);
  const base = dirname(file);

  for (const [name, context] of Object.entries(input)) {
    if (!doc.modifiers[name]) throw new Error(`Unknown modifier "${name}"`);
    if (!doc.modifiers[name].contexts[context]) throw new Error(`Unknown context "${context}" for "${name}"`);
  }

  const tree = {};
  for (const { $ref } of doc.resolutionOrder) {
    const [, kind, name] = $ref.split('/');
    const item = doc[kind][name];
    const sources = kind === 'sets' ? item.sources : item.contexts[input[name] ?? item.default];
    for (const source of sources) merge(tree, read(join(base, source.$ref)));
  }

  // Aliases are resolved last, once the order is settled.
  const tokens = flatten(tree);
  const unalias = (value, seen = []) => {
    if (typeof value === 'string' && /^\{.+\}$/.test(value)) {
      const key = value.slice(1, -1);
      if (!tokens[key]) throw new Error(`Alias to a missing token: ${key}`);
      if (seen.includes(key)) throw new Error(`Circular alias: ${key}`);
      return unalias(tokens[key].value, [...seen, key]);
    }
    if (Array.isArray(value)) return value.map((v) => unalias(v, seen));
    if (value && typeof value === 'object') {
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, unalias(v, seen)]));
    }
    return value;
  };
  return Object.fromEntries(
    Object.entries(tokens).map(([key, t]) => [key, { type: t.type, value: unalias(t.value) }]),
  );
}
