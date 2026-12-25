// Servidor do jarvis-start. Só Node 20+, sem dependências. Atende apenas este computador (127.0.0.1).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const MB = 1024 * 1024;
export const LIMITE_DIA = 100;            // plano grátis da Groq, por modelo (conferido em 25/12/2026)
const HISTORICO = 8;                      // mensagens lembradas: cabe com folga em 8 mil tokens por minuto
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };

export class Aviso extends Error {
  constructor(codigo, status = 400) { super(codigo); this.codigo = codigo; this.status = status; }
}

export function lerEnv(arquivo) {
  if (!fs.existsSync(arquivo)) return {};
  const r = {};
  for (const linha of fs.readFileSync(arquivo, 'utf8').split(/\r?\n/)) {
    const m = linha.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m) r[m[1]] = m[2].replace(/^(["'])(.*)\1$/, '$2');
  }
  return r;
}

export function gravarEnv(arquivo, novos) {
  const r = { ...lerEnv(arquivo) };
  for (const [k, v] of Object.entries(novos)) {
    if (/[^\x21-\x7e]/.test(v)) throw new Aviso('chave_invalida');   // espaço, quebra de linha ou acento
    r[k] = v;
  }
  const tmp = arquivo + '.tmp';
  fs.writeFileSync(tmp, Object.entries(r).map(([k, v]) => `${k}=${v}`).join('\n') + '\n', { mode: 0o600 });
  fs.renameSync(tmp, arquivo);
}

// O nome do modelo vai num cabeçalho, e a Fish cobra como s3-pro qualquer nome que não reconhece. Por isso a trava.
export function modeloDaVoz(env) {
  const m = env.FISH_MODELO || 's3-pro-free';
  if (m !== 's3-pro-free' && (env.FISH_PAGO || '').toLowerCase() !== 'sim') throw new Aviso('voz_paga_bloqueada');
  return m;
}

const DEMO = {
  pt: ['Tudo pronto por aqui. Esta é a demonstração: eu ainda não tenho cérebro, só respostas ensaiadas.',
       'Boa pergunta. Assim que você colocar a chave do cérebro, eu respondo de verdade.',
       'Anotado. Na demonstração eu só repito falas prontas, mas a voz e a tela já funcionam.'],
  en: ['All set. This is the demo: I have no brain yet, only rehearsed lines.',
       'Good question. Add the brain key and I will answer for real.',
       'Noted. In the demo I only repeat ready-made lines, but the voice and the screen already work.'],
  es: ['Todo listo. Esta es la demostración: todavía no tengo cerebro, solo respuestas ensayadas.',
       'Buena pregunta. Cuando pongas la clave del cerebro, te respondo de verdad.',
       'Anotado. En la demostración solo repito frases listas, pero la voz y la pantalla ya funcionan.'],
};

export function criarServidor(op = {}) {
  const pasta = op.pasta || AQUI;
  const arqEnv = op.env || path.join(AQUI, '..', '.env');
  const arqUso = path.join(op.dados || path.join(AQUI, 'dados'), 'uso.json');
  const groq = op.groq || 'https://api.groq.com/openai/v1';
  const fish = op.fish || 'https://api.fish.audio/v1';
  const buscar = op.fetch || fetch;
  const hoje = op.hoje || (() => new Date().toISOString().slice(0, 10));
  let historico = [], demo = 0;

  const config = () => JSON.parse(fs.readFileSync(path.join(pasta, 'jarvis.json'), 'utf8'));
  const uso = () => { try { const u = JSON.parse(fs.readFileSync(arqUso, 'utf8')); if (u.dia === hoje()) return u; } catch {} return { dia: hoje(), conversas: 0 }; };
  const contar = () => { const u = uso(); u.conversas++; fs.mkdirSync(path.dirname(arqUso), { recursive: true }); fs.writeFileSync(arqUso, JSON.stringify(u)); };

  async function chamar(url, opcoes, quem) {
    let r;
    try { r = await buscar(url, { ...opcoes, signal: AbortSignal.timeout(op.prazo || 30000) }); }
    catch { throw new Aviso(`${quem}_sem_resposta`, 502); }
    if (r.ok) return r;
    if (r.status === 401 || r.status === 403) throw new Aviso(`${quem}_chave_recusada`, 502);
    if (r.status === 429) throw new Aviso(`${quem}_limite`, 429);
    throw new Aviso(`${quem}_erro`, 502);
  }

  const rotas = {
    'GET /api/estado': () => {
      const e = lerEnv(arqEnv), c = config();
      return { ...c, cerebro: !!e.GROQ_API_KEY, voz: !!(e.FISH_API_KEY && e.FISH_VOZ), conversas: uso().conversas, limite: LIMITE_DIA };
    },
    'POST /api/chaves': async (req) => {
      const d = await json(req), novos = {};
      for (const [campo, nome] of [['groq', 'GROQ_API_KEY'], ['fish', 'FISH_API_KEY'], ['voz', 'FISH_VOZ']])
        if (typeof d[campo] === 'string' && d[campo].trim()) novos[nome] = d[campo].trim();
      if (!Object.keys(novos).length) throw new Aviso('nada_para_guardar');
      gravarEnv(arqEnv, novos);
      return { ok: true };
    },
    'POST /api/ouvir': async (req) => {
      const e = lerEnv(arqEnv);
      if (!e.GROQ_API_KEY) throw new Aviso('sem_cerebro');
      const audio = await corpo(req, 20 * MB);
      if (audio.length < 1000) throw new Aviso('audio_curto');
      const tipo = (req.headers['content-type'] || 'audio/webm').split(';')[0];
      const ext = { 'audio/mp4': 'm4a', 'audio/ogg': 'ogg', 'audio/wav': 'wav' }[tipo] || 'webm';
      const f = new FormData();
      f.set('file', new Blob([audio], { type: tipo }), `fala.${ext}`);
      f.set('model', e.JARVIS_OUVIDO || 'whisper-large-v3-turbo');
      f.set('language', config().idioma);
      const r = await chamar(`${groq}/audio/transcriptions`, { method: 'POST', headers: { Authorization: `Bearer ${e.GROQ_API_KEY}` }, body: f }, 'cerebro');
      const texto = ((await r.json()).text || '').trim();
      if (!texto) throw new Aviso('nao_entendi');
      return { texto };
    },
    'POST /api/conversar': async (req) => {
      const texto = String((await json(req)).texto || '').trim().slice(0, 2000);
      if (!texto) throw new Aviso('nao_entendi');
      const e = lerEnv(arqEnv), c = config();
      if (!e.GROQ_API_KEY) { const falas = DEMO[c.idioma] || DEMO.pt; return { resposta: falas[demo++ % falas.length], demo: true }; }
      const doIdioma = path.join(pasta, `personalidade.${c.idioma}.md`);   // en e es têm o próprio arquivo; pt usa o padrão
      const jeito = fs.readFileSync(fs.existsSync(doIdioma) ? doIdioma : path.join(pasta, 'personalidade.md'), 'utf8').slice(0, 6000);
      const messages = [{ role: 'system', content: `${{ en: 'Your name is', es: 'Te llamas' }[c.idioma] || 'Seu nome é'} ${c.nome}.\n${jeito}` }, ...historico, { role: 'user', content: texto }];
      const r = await chamar(`${groq}/chat/completions`, { method: 'POST',
        headers: { Authorization: `Bearer ${e.GROQ_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: e.JARVIS_CEREBRO || 'openai/gpt-oss-120b', messages, reasoning_effort: 'low', max_completion_tokens: 700 }) }, 'cerebro');
      const resposta = ((await r.json()).choices?.[0]?.message?.content || '').trim();
      if (!resposta) throw new Aviso('cerebro_erro', 502);
      historico = [...historico, { role: 'user', content: texto }, { role: 'assistant', content: resposta }].slice(-HISTORICO);
      contar();
      return { resposta, conversas: uso().conversas };
    },
    'POST /api/falar': async (req) => {
      const texto = String((await json(req)).texto || '').trim().slice(0, 1200);
      const e = lerEnv(arqEnv);
      if (!e.FISH_API_KEY || !e.FISH_VOZ) throw new Aviso('sem_voz');
      const r = await chamar(`${fish}/tts`, { method: 'POST',
        headers: { Authorization: `Bearer ${e.FISH_API_KEY}`, 'Content-Type': 'application/json', model: modeloDaVoz(e) },
        body: JSON.stringify({ text: texto, reference_id: e.FISH_VOZ, format: 'mp3' }) }, 'voz');
      return Buffer.from(await r.arrayBuffer());
    },
    'POST /api/esquecer': () => { historico = []; return { ok: true }; },
  };

  return http.createServer(async (req, res) => {
    const responder = (status, dado) => {
      const audio = Buffer.isBuffer(dado);
      res.writeHead(status, { 'Content-Type': audio ? 'audio/mpeg' : 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
      res.end(audio ? dado : JSON.stringify(dado));
    };
    try {
      // Só este computador: barra outro site aberto no navegador que tente falar com o assistente.
      const host = (req.headers.host || '').replace(/:\d+$/, '');
      if (!['127.0.0.1', 'localhost'].includes(host)) throw new Aviso('so_neste_computador', 403);
      if (req.method === 'POST' && req.headers.origin !== `http://${req.headers.host}`) throw new Aviso('so_neste_computador', 403);
      const url = new URL(req.url, 'http://local');
      const rota = rotas[`${req.method} ${url.pathname}`];
      if (rota) return responder(200, await rota(req));
      if (req.method !== 'GET') throw new Aviso('nao_existe', 404);
      const base = path.join(pasta, 'publico');
      const arq = path.join(base, url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname));
      if (!arq.startsWith(base + path.sep) || !TIPOS[path.extname(arq)] || !fs.existsSync(arq)) throw new Aviso('nao_existe', 404);
      res.writeHead(200, { 'Content-Type': TIPOS[path.extname(arq)], 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'self'; media-src 'self' blob:; img-src 'self' data:; frame-ancestors 'none'" });
      fs.createReadStream(arq).pipe(res);
    } catch (e) {
      if (!(e instanceof Aviso)) console.error('[jarvis] erro:', e.message);
      responder(e.status || 500, { erro: e.codigo || 'erro_interno' });
    }
  });
}

async function corpo(req, max) {
  const partes = []; let n = 0;
  for await (const p of req) { n += p.length; if (n > max) throw new Aviso('grande_demais', 413); partes.push(p); }
  return Buffer.concat(partes);
}
async function json(req) {
  if (!(req.headers['content-type'] || '').startsWith('application/json')) throw new Aviso('formato', 415);
  try { return JSON.parse((await corpo(req, 64 * 1024)).toString('utf8')) || {}; }
  catch (e) { throw e instanceof Aviso ? e : new Aviso('formato'); }
}

const chamado = process.argv[1];   // na janela (Electron) pode ser uma opção, não um arquivo
if (chamado && fs.existsSync(chamado) && import.meta.url === pathToFileURL(fs.realpathSync(chamado)).href) {
  const porta = Number(process.env.PORTA) || 4321;
  const s = criarServidor();
  s.on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `A porta ${porta} já está em uso. O assistente já está aberto? Senão, use PORTA=4322 npm start` : e.message); process.exit(1); });
  s.listen(porta, '127.0.0.1', () => console.log(`Assistente no ar: http://127.0.0.1:${porta}  (Ctrl+C para fechar)`));
}
