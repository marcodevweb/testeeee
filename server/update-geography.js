import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = 'https://www.anatel.gov.br/dadosabertos/PDA/Codigo_Nacional/PGCN.csv';
const response = await fetch(source, { signal: AbortSignal.timeout(20_000) });
if (!response.ok) throw new Error(`ANATEL respondeu HTTP ${response.status}`);
const csv = new TextDecoder('windows-1252').decode(await response.arrayBuffer());
const lines = csv.replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean);
const header = lines.shift().split(';').map(value => value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase());
const column = name => header.indexOf(name);
const ix = { ibge: column('CODIGO IBGE'), uf: column('UF'), municipality: column('MUNICIPIO'), ddd: column('CODIGO_NACIONAL') };
if (Object.values(ix).some(index => index < 0)) throw new Error(`Cabeçalho inesperado na tabela ANATEL: ${header.join(';')}`);

const records = lines.map(line => {
  const fields = line.split(';');
  return { codigoIbge: fields[ix.ibge]?.trim(), uf: fields[ix.uf]?.trim().toUpperCase(), municipio: fields[ix.municipality]?.trim(), ddd: fields[ix.ddd]?.trim() };
}).filter(row => ['RJ', 'RS', 'SC'].includes(row.uf) && row.codigoIbge && row.municipio && /^\d{2}$/.test(row.ddd))
  .sort((a, b) => a.uf.localeCompare(b.uf) || a.municipio.localeCompare(b.municipio, 'pt-BR'));

if (records.length < 800 || new Set(records.map(row => row.codigoIbge)).size !== records.length) {
  throw new Error(`A tabela ANATEL parece incompleta ou duplicada (${records.length} municípios).`);
}
await fs.mkdir(path.join(root, 'config'), { recursive: true });
await fs.writeFile(path.join(root, 'config', 'municipalities-ddd.json'), `${JSON.stringify(records, null, 2)}\n`, 'utf8');
console.log(`Atualizados ${records.length} municípios de RJ, RS e SC a partir da tabela oficial da ANATEL.`);
