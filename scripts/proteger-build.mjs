// Roda no fim de `npm run build`. Se algo estiver errado, o build falha e nada é publicado.
import { existsSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const pasta = process.argv[2] ?? 'dist';
const falhar = (motivo) => {
  console.error(`\nBuild recusado: ${motivo}\n`);
  process.exit(1);
};

const endereco = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const chave = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';
if (!endereco || !chave) falhar('faltam EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY.');

const origem = URL.canParse(endereco) ? new URL(endereco) : falhar('EXPO_PUBLIC_SUPABASE_URL não é um endereço válido.');
if (origem.protocol !== 'https:' && origem.hostname !== 'localhost') falhar('o endereço do Supabase precisa usar https.');

// Tudo que é EXPO_PUBLIC_ vai para o navegador. Uma chave secreta ali daria acesso ao banco inteiro.
const papel = (jwt) => {
  try {
    return JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString()).role;
  } catch {
    return undefined;
  }
};
const secreta = (texto) => texto.startsWith('sb_secret_') || papel(texto) === 'service_role';
for (const [nome, valor] of Object.entries(process.env)) {
  if (nome.startsWith('EXPO_PUBLIC_') && secreta(valor ?? '')) falhar(`${nome} contém uma chave secreta do Supabase.`);
}
for (const arquivo of readdirSync(pasta, { recursive: true, withFileTypes: true })) {
  if (!arquivo.isFile() || !/\.(js|html|json|map)$/.test(arquivo.name)) continue;
  const texto = readFileSync(join(arquivo.parentPath, arquivo.name), 'utf8');
  if ((texto.match(/sb_secret_[\w-]{16,}|eyJ[\w-]+\.eyJ[\w-]+\.[\w-]+/g) ?? []).some(secreta)) {
    falhar(`há uma chave secreta em ${arquivo.name}.`);
  }
}

// Hospedagens costumam ignorar pastas `node_modules`, e a fonte dos ícones sai dentro de uma.
const antiga = join(pasta, 'assets/node_modules');
if (existsSync(antiga)) {
  renameSync(antiga, join(pasta, 'assets/bibliotecas'));
  const scripts = join(pasta, '_expo/static/js/web');
  for (const nome of readdirSync(scripts)) {
    const texto = readFileSync(join(scripts, nome), 'utf8');
    writeFileSync(join(scripts, nome), texto.replaceAll('/assets/node_modules/', '/assets/bibliotecas/'));
  }
}

// O vercel.json aceita qualquer projeto Supabase; aqui a conexão fica restrita ao seu.
const politica = `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' ${origem.origin}; object-src 'none'; base-uri 'none'; form-action 'self'`;
const pagina = join(pasta, 'index.html');
const html = readFileSync(pagina, 'utf8');
if (!html.includes('<meta charset="utf-8" />')) falhar('o index.html mudou de formato; revise scripts/proteger-build.mjs.');
writeFileSync(
  pagina,
  html.replace('<meta charset="utf-8" />', `$&\n    <meta http-equiv="Content-Security-Policy" content="${politica}" />`),
);
console.log('Build protegido: sem chaves secretas e com política de conteúdo.');
