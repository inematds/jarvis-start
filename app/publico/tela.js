/* A imagem é a interface. Este arquivo só põe animação, clique e legenda por cima dela. */
const $ = (id) => document.getElementById(id);
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
let cfg, T, estado = 'parado', nivel = 0, analisador, contexto, gravador, corte;

const muda = (e, texto) => { estado = e; document.body.dataset.estado = e; $('situacao').textContent = texto ?? T[e]; };
const falhou = (codigo) => muda('erro', T.erros[codigo] || T.erros.erro_interno);

async function pedir(rota, dado, tipo = 'application/json') {
  let r;
  try { r = await fetch('/api/' + rota, dado === undefined ? {} : { method: 'POST', headers: { 'Content-Type': tipo }, body: tipo === 'application/json' ? JSON.stringify(dado) : dado }); }
  catch { throw new Error('desligado'); }
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).erro);
  return r.headers.get('content-type').startsWith('audio') ? r.blob() : r.json();
}

async function carregar() {
  cfg = await pedir('estado');
  T = TEXTOS[cfg.idioma] || TEXTOS.pt;
  document.documentElement.lang = { pt: 'pt-BR', en: 'en', es: 'es' }[cfg.idioma] || 'pt-BR';
  document.title = $('nome').textContent = cfg.nome;
  document.documentElement.style.setProperty('--cor', cfg.cor);
  $('fundo').style.backgroundImage = `url("${encodeURI(cfg.imagem)}")`;
  $('modo').textContent = cfg.cerebro ? '' : T.demo;
  $('nucleo').setAttribute('aria-label', T.falar);
  $('texto').placeholder = T.escreva; $('texto').setAttribute('aria-label', T.escreva);
  $('enviar').textContent = T.enviar; $('abrir').textContent = T.chaves; $('esquecer').textContent = T.esquecer;
  document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = T[e.dataset.t]; });
  mostrarUso(cfg.conversas);
}
const mostrarUso = (n) => { $('uso').textContent = cfg.cerebro ? T.uso.replace('{n}', n).replace('{max}', cfg.limite) : ''; };

async function conversar(texto) {
  $('voce').textContent = texto; $('resposta').textContent = '';
  muda('pensando');
  const r = await pedir('conversar', { texto });
  if (r.conversas) mostrarUso(r.conversas);
  $('resposta').textContent = r.resposta;
  await falar(r.resposta);
}

async function falar(texto) {
  muda('falando');
  if (cfg.voz) {
    try { await tocar(await pedir('falar', { texto })); return muda('parado'); }
    catch (e) { await vozDoNavegador(texto); return falhou(e.message); }   // sem a voz paga ou grátis, a do computador responde
  }
  await vozDoNavegador(texto);
  muda('parado');
}

async function tocar(blob) {
  contexto ??= new AudioContext();
  await contexto.resume();
  const fonte = contexto.createBufferSource();
  fonte.buffer = await contexto.decodeAudioData(await blob.arrayBuffer());
  analisador = contexto.createAnalyser(); analisador.fftSize = 512;
  fonte.connect(analisador).connect(contexto.destination);
  await new Promise((ok) => { fonte.onended = ok; fonte.start(); });
  analisador = null;
}

function vozDoNavegador(texto) {
  return new Promise((ok) => {
    if (!window.speechSynthesis) return ok();
    const f = new SpeechSynthesisUtterance(texto);
    f.lang = { pt: 'pt-BR', en: 'en-US', es: 'es-MX' }[cfg.idioma] || 'pt-BR';
    const v = speechSynthesis.getVoices().find((x) => x.lang.replace('_', '-').startsWith(f.lang.slice(0, 2)));
    if (v) f.voice = v;
    const teto = setTimeout(ok, 1500 + texto.length * 90);   // computador sem voz instalada não prende a tela
    f.onend = f.onerror = () => { clearTimeout(teto); ok(); };
    speechSynthesis.cancel(); speechSynthesis.speak(f);
  });
}

async function escutar() {
  if (estado === 'ouvindo') return gravador?.stop();
  if (estado === 'pensando' || estado === 'falando') return;
  if (!cfg.cerebro) return conversar(T.exemplo);
  let mic;
  try { mic = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { throw new Error('sem_microfone'); }
  const tipo = ['audio/webm', 'audio/mp4'].find((t) => MediaRecorder.isTypeSupported(t));
  const partes = [];
  gravador = new MediaRecorder(mic, tipo ? { mimeType: tipo } : {});
  gravador.ondataavailable = (e) => partes.push(e.data);
  gravador.onstop = seguro(async () => {
    clearTimeout(corte); mic.getTracks().forEach((t) => t.stop());
    muda('pensando');
    const audio = new Blob(partes, { type: gravador.mimeType });
    await conversar((await pedir('ouvir', audio, gravador.mimeType || 'audio/webm')).texto);
  });
  gravador.start(); muda('ouvindo');
  corte = setTimeout(() => gravador.state === 'recording' && gravador.stop(), 30000);
}
const seguro = (f) => async (...a) => { try { await f(...a); } catch (e) { falhou(e.message); } };

$('nucleo').onclick = seguro(escutar);
$('escrever').onsubmit = seguro(async (e) => {
  e.preventDefault();
  const t = $('texto').value.trim();
  if (!t || ['pensando', 'falando', 'ouvindo'].includes(estado)) return;
  $('texto').value = ''; await conversar(t);
});
$('esquecer').onclick = seguro(async () => { await pedir('esquecer', {}); $('voce').textContent = $('resposta').textContent = ''; muda('parado', T.esqueci); });
$('abrir').onclick = () => { $('aviso').textContent = ''; $('chaves').showModal(); };
$('fechar').onclick = () => $('chaves').close();
$('guardar').onsubmit = async (e) => {
  e.preventDefault();
  try { await pedir('chaves', Object.fromEntries(new FormData(e.target))); e.target.reset(); await carregar(); $('chaves').close(); muda('parado', T.guardado); }
  catch (x) { $('aviso').textContent = T.erros[x.message] || T.erros.erro_interno; }
};

function desenhar(ms) {
  const c = $('anel'), g = c.getContext('2d'), dpr = devicePixelRatio || 1, w = innerWidth, h = innerHeight, t = quieto ? 0 : ms / 1000;
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
  // mesma conta do "cover" do fundo (16:9), para o anel cair no centro da imagem em qualquer janela
  const esc = Math.max(w / 1600, h / 900), x = w / 2 + (cfg.centro.x - .5) * 1600 * esc, y = h / 2 + (cfg.centro.y - .5) * 900 * esc, r = cfg.raio * 900 * esc;
  Object.assign($('nucleo').style, { left: x + 'px', top: y + 'px', width: 2 * r + 'px', height: 2 * r + 'px' });
  let alvo = { parado: .12 + .05 * Math.sin(t * 1.6), ouvindo: .5 + .2 * Math.sin(t * 7), pensando: .35, falando: .5 + .3 * Math.sin(t * 11) * Math.sin(t * 3.1), erro: .2 }[estado];
  if (analisador) { const d = new Uint8Array(analisador.fftSize); analisador.getByteTimeDomainData(d); alvo = Math.min(1, 4 * Math.sqrt(d.reduce((s, v) => s + ((v - 128) / 128) ** 2, 0) / d.length)); }
  nivel += (alvo - nivel) * .2;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); g.translate(x, y);
  g.strokeStyle = g.fillStyle = g.shadowColor = estado === 'erro' ? '#ff7a66' : cfg.cor; g.shadowBlur = 18; g.lineCap = 'round';
  const giro = t * (estado === 'pensando' ? 2.6 : .35);
  g.lineWidth = r * .045;
  for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(0, 0, r * (1.02 + nivel * .12), giro + i * 2.094, giro + i * 2.094 + 1.1 + nivel * .5); g.stroke(); }
  g.lineWidth = 2; g.globalAlpha = .7;
  for (let i = 0; i < 72; i++) { const a = i * Math.PI / 36, f = nivel * (.35 + .65 * Math.abs(Math.sin(i * 1.7 + t * 6))); g.beginPath(); g.moveTo(Math.cos(a) * r * 1.2, Math.sin(a) * r * 1.2); g.lineTo(Math.cos(a) * r * (1.22 + f * .3), Math.sin(a) * r * (1.22 + f * .3)); g.stroke(); }
  g.globalAlpha = .25 + nivel * .5; g.beginPath(); g.arc(0, 0, r * (.3 + nivel * .22), 0, 7); g.fill(); g.globalAlpha = 1;
  requestAnimationFrame(desenhar);
}
carregar().then(() => { muda('parado'); requestAnimationFrame(desenhar); }).catch(() => { $('situacao').textContent = 'O servidor não respondeu. Rode npm start.'; });
