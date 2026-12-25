import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const ler = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const caixa = vm.createContext({});
vm.runInContext(ler('montador/pedido.js'), caixa);
const { montar } = caixa.PEDIDO;
const TEXTOS = vm.runInContext(ler('app/publico/textos.js') + ';TEXTOS', caixa);
const UI = vm.runInContext(ler('montador/montador.js').split('\nconst pedido')[0] + ';UI', caixa);
const chaves = (o) => Object.keys(o).sort().join();

test('os três idiomas têm os mesmos textos', () => {
  for (const l of ['en', 'es']) {
    assert.equal(chaves(TEXTOS[l]), chaves(TEXTOS.pt)); assert.equal(chaves(TEXTOS[l].erros), chaves(TEXTOS.pt.erros)); assert.equal(chaves(UI[l]), chaves(UI.pt));
  }
});
test('todo aviso do servidor tem texto na tela', () => {
  const s = ler('app/servidor.mjs');
  const usados = [...s.matchAll(/new Aviso\('([a-z_]+)'/g)].map((m) => m[1]).filter((c) => !['nao_existe', 'formato'].includes(c));
  for (const q of ['cerebro', 'voz']) for (const f of ['sem_resposta', 'chave_recusada', 'limite', 'erro']) usados.push(`${q}_${f}`);
  for (const c of usados) assert.ok(TEXTOS.pt.erros[c], c);
});
test('o pedido leva as escolhas e as travas nos três idiomas', () => {
  for (const l of ['pt', 'en', 'es']) {
    const r = montar({ nome: 'Sexta', dono: 'Ana', sistema: 'mac', partida: 'zero', abrir: 'navegador', itens: ['relogio'] }, l);
    for (const x of ['Sexta', 'Ana', 'Mac', 'whisper-large-v3-turbo', 'openai/gpt-oss-120b', 's3-pro-free', '.env', '100', '127.0.0.1']) assert.ok(r.pedido.includes(x), `${l} ${x}`);
    assert.ok(!/undefined|\[object/.test(r.pedido + r.imagem + r.abertura));
    assert.ok(!/iron man|homem de ferro|marvel/i.test(r.imagem));
  }
});
test('chave colada por engano sai do texto e gera aviso', () => {
  const r = montar({ nome: 'Jarvis', jeitoLivre: 'calmo gsk_abcdEFGH12345678', telaLivre: '0123456789abcdef0123456789abcdef' });
  assert.equal(r.chaveApagada, true); assert.ok(!/gsk_|0123456789abcdef/.test(r.pedido + r.imagem));
  assert.equal(montar({ nome: 'Jarvis' }).chaveApagada, false);
});
