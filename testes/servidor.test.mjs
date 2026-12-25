// Groq e Fish Audio são SIMULADAS aqui, num servidor local. Nenhuma chamada sai do computador.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { criarServidor, lerEnv, gravarEnv, modeloDaVoz } from '../app/servidor.mjs';

const ouvir = (s) => new Promise((ok) => s.listen(0, '127.0.0.1', () => ok(s.address().port)));
async function montar(t, { chaves = {}, status = 200 } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jarvis-'));
  const env = path.join(dir, '.env'), vistos = [];
  if (Object.keys(chaves).length) gravarEnv(env, chaves);
  const falso = http.createServer(async (req, res) => {
    const p = []; for await (const x of req) p.push(x);
    vistos.push({ url: req.url, h: req.headers, corpo: Buffer.concat(p).toString('latin1') });
    if (status !== 200) { res.writeHead(status); return res.end('{}'); }
    if (req.url.endsWith('/tts')) { res.writeHead(200, { 'Content-Type': 'audio/mpeg' }); return res.end('MP3FALSO'); }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(req.url.includes('transcriptions') ? { text: ' que horas são ' } : { choices: [{ message: { content: 'Tudo certo.' } }] }));
  });
  const pf = await ouvir(falso);
  const s = criarServidor({ env, dados: path.join(dir, 'dados'), groq: `http://127.0.0.1:${pf}`, fish: `http://127.0.0.1:${pf}` });
  const p = await ouvir(s), casa = `http://127.0.0.1:${p}`;
  t.after(() => { s.close(); s.closeAllConnections(); falso.close(); falso.closeAllConnections(); fs.rmSync(dir, { recursive: true, force: true }); });
  const post = (rota, corpo, h = {}) => fetch(casa + rota, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: casa, ...h }, body: Buffer.isBuffer(corpo) ? corpo : JSON.stringify(corpo) });
  return { casa, env, vistos, post, porta: p };
}
const TUDO = { GROQ_API_KEY: 'gsk_teste', FISH_API_KEY: 'fish_teste', FISH_VOZ: 'voz123' };

test('sem chave abre em demonstração e não chama ninguém', async (t) => {
  const { casa, post, vistos } = await montar(t);
  const e = await (await fetch(casa + '/api/estado')).json();
  assert.equal(e.cerebro, false); assert.equal(e.voz, false);
  assert.equal((await (await post('/api/conversar', { texto: 'oi' })).json()).demo, true);
  assert.equal(vistos.length, 0);
});
test('conversa completa: ouvir, pensar e falar', async (t) => {
  const { post, vistos } = await montar(t, { chaves: TUDO });
  const o = await post('/api/ouvir', Buffer.alloc(4000, 1), { 'Content-Type': 'audio/webm;codecs=opus' });
  assert.equal((await o.json()).texto, 'que horas são');
  const c = await (await post('/api/conversar', { texto: 'que horas são' })).json();
  assert.deepEqual([c.resposta, c.conversas], ['Tudo certo.', 1]);
  const f = await post('/api/falar', { texto: c.resposta });
  assert.equal(f.headers.get('content-type'), 'audio/mpeg'); assert.equal(await f.text(), 'MP3FALSO');
  assert.match(vistos[0].corpo, /whisper-large-v3-turbo/); assert.match(vistos[1].corpo, /openai\/gpt-oss-120b/);
  assert.equal(vistos[2].h.model, 's3-pro-free'); assert.match(vistos[2].corpo, /voz123/);
});
test('lembra da conversa, com teto, e esquece quando pedem', async (t) => {
  const { post, vistos } = await montar(t, { chaves: TUDO });
  for (let i = 0; i < 7; i++) await post('/api/conversar', { texto: 'fala ' + i });
  assert.equal(JSON.parse(vistos.at(-1).corpo).messages.length, 10);   // jeito + 8 lembradas + a de agora
  await post('/api/esquecer', {}); await post('/api/conversar', { texto: 'nova' });
  assert.equal(JSON.parse(vistos.at(-1).corpo).messages.length, 2);
});
test('voz paga só com autorização escrita', () => {
  assert.equal(modeloDaVoz({}), 's3-pro-free');
  assert.throws(() => modeloDaVoz({ FISH_MODELO: 's3-pro-fre' }), /voz_paga_bloqueada/);
  assert.throws(() => modeloDaVoz({ FISH_MODELO: 's3-pro' }), /voz_paga_bloqueada/);
  assert.equal(modeloDaVoz({ FISH_MODELO: 's3-pro', FISH_PAGO: 'sim' }), 's3-pro');
});
test('limite e chave recusada viram aviso, sem contar conversa', async (t) => {
  const a = await montar(t, { chaves: TUDO, status: 429 });
  const r = await a.post('/api/conversar', { texto: 'oi' });
  assert.equal(r.status, 429); assert.equal((await r.json()).erro, 'cerebro_limite');
  assert.equal((await (await fetch(a.casa + '/api/estado')).json()).conversas, 0);
  const b = await montar(t, { chaves: TUDO, status: 401 });
  assert.equal((await (await b.post('/api/falar', { texto: 'oi' })).json()).erro, 'voz_chave_recusada');
});
test('chaves: guarda sem apagar as outras, arquivo fechado e nunca devolve', async (t) => {
  const { casa, env, post } = await montar(t, { chaves: { FISH_VOZ: 'antiga' } });
  assert.equal((await post('/api/chaves', { groq: ' gsk_nova ' })).status, 200);
  assert.deepEqual(lerEnv(env), { FISH_VOZ: 'antiga', GROQ_API_KEY: 'gsk_nova' });
  if (process.platform !== 'win32') assert.equal(fs.statSync(env).mode & 0o777, 0o600);
  assert.ok(!(await (await fetch(casa + '/api/estado')).text()).includes('gsk_nova'));
  assert.equal((await (await post('/api/chaves', { groq: 'a\nFISH_PAGO=sim' })).json()).erro, 'chave_invalida');
});
test('outro site e outro endereço são barrados', async (t) => {
  const { post, porta } = await montar(t);
  assert.equal((await post('/api/chaves', { groq: 'x' }, { Origin: 'https://site-ruim.com' })).status, 403);
  const status = await new Promise((ok) => http.get({ port: porta, host: '127.0.0.1', path: '/api/estado', headers: { Host: 'site-ruim.com' } }, (r) => { r.resume(); ok(r.statusCode); }));
  assert.equal(status, 403);
});
test('arquivos: entrega a tela e não entrega o que é de dentro', async (t) => {
  const { casa, porta } = await montar(t);
  assert.equal((await fetch(casa + '/')).status, 200);
  for (const p of ['/../jarvis.json', '/..%2fservidor.mjs', '/%2e%2e/%2e%2e/.env', '/nada.js']) {
    const s = await new Promise((ok) => http.get({ port: porta, host: '127.0.0.1', path: p }, (r) => { r.resume(); ok(r.statusCode); }));
    assert.equal(s, 404, p);
  }
});
test('cada idioma usa o próprio jeito de falar', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jarvis-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const app = new URL('../app/', import.meta.url);
  for (const f of ['personalidade.md', 'personalidade.en.md', 'personalidade.es.md']) fs.copyFileSync(new URL(f, app), path.join(dir, f));
  gravarEnv(path.join(dir, '.env'), TUDO);
  const cfg = JSON.parse(fs.readFileSync(new URL('jarvis.json', app), 'utf8'));
  for (const [idioma, frase] of [['pt', /Seu nome é Jarvis[^]*português do Brasil/], ['en', /Your name is Jarvis[^]*in English/], ['es', /Te llamas Jarvis[^]*en español/]]) {
    fs.writeFileSync(path.join(dir, 'jarvis.json'), JSON.stringify({ ...cfg, idioma }));
    let visto;
    const s = criarServidor({ pasta: dir, env: path.join(dir, '.env'), dados: path.join(dir, 'dados'), fetch: async (u, o) => { visto = JSON.parse(o.body); return new Response('{"choices":[{"message":{"content":"ok"}}]}'); } });
    const casa = `http://127.0.0.1:${await ouvir(s)}`;
    await fetch(casa + '/api/conversar', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: casa }, body: '{"texto":"oi"}' });
    s.close(); s.closeAllConnections();
    assert.match(visto.messages[0].content, frase);
  }
});
