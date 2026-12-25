const UI = {
  pt: { guia: 'Guia', titulo: 'Monte o seu Jarvis', sub: 'Escolha à esquerda. À direita saem os três textos para colar na IA. Nada do que você escreve sai desta página.',
    quem: 'Quem é ele', nome: 'Nome do assistente', dono: 'Como ele chama você (opcional)', jeito: 'Jeito de falar', jeitoLivre: 'Ou descreva o jeito com as suas palavras',
    calmo: 'Calmo, com humor discreto', animado: 'Animado e direto', professor: 'Professor paciente', rosto: 'O rosto', cor: 'Cor da luz (ex.: luz verde)', legenda: 'Espaço para legenda', relogio: 'Relógio e data', painel: 'Painel de tarefas', telaLivre: 'Outra coisa na tela',
    onde: 'Onde ele vai morar', sistema: 'Seu computador', partida: 'Começar de onde', base: 'Da base pronta deste kit (mais rápido)', zero: 'Do zero', abrir: 'Como ele abre', janela: 'Numa janela própria (baixa mais uns 100 MB)', navegador: 'No navegador (mais simples)', instala: 'Ainda não tem o Codex ou o Claude Code? Veja como instalar.',
    t1: '1. Peça o rosto', e1: 'Cole no ChatGPT ou em outra IA que cria imagem. Ajuste até gostar e baixe.', t2: '2. Guarde o pedido de construção', e2: 'Leia antes de usar. É ele que diz à IA o que fazer e o que não fazer.', t3: '3. Comece a construir', e3: 'No Claude Code ou no Codex, anexe o pedido e a imagem, cole este texto e envie. Sem chaves.',
    copiar: 'Copiar', copiado: 'Copiado', baixar: 'Baixar arquivo', alerta: 'Parece que você colou uma chave. Ela foi retirada do texto. Chave só entra na tela do assistente.', arq: 'pedido-do-assistente.md', html: 'pt-BR' },
  en: { guia: 'Guide', titulo: 'Put your Jarvis together', sub: 'Choose on the left. On the right you get the three texts to paste into the AI. Nothing you type leaves this page.',
    quem: 'Who it is', nome: 'Assistant name', dono: 'What it calls you (optional)', jeito: 'Way of speaking', jeitoLivre: 'Or describe it in your own words',
    calmo: 'Calm, with discreet humor', animado: 'Upbeat and direct', professor: 'Patient teacher', rosto: 'The face', cor: 'Light color (e.g. green light)', legenda: 'Room for captions', relogio: 'Clock and date', painel: 'Task panel', telaLivre: 'Anything else on screen',
    onde: 'Where it will live', sistema: 'Your computer', partida: 'Starting point', base: 'The ready-made base in this kit (faster)', zero: 'From scratch', abrir: 'How it opens', janela: 'In its own window (downloads about 100 MB more)', navegador: 'In the browser (simpler)', instala: 'No Codex or Claude Code yet? See how to install.',
    t1: '1. Ask for the face', e1: 'Paste it into ChatGPT or another AI that makes images. Adjust until you like it, then download.', t2: '2. Save the build request', e2: 'Read it before you use it. It tells the AI what to do and what not to do.', t3: '3. Start building', e3: 'In Claude Code or Codex, attach the request and the image, paste this text and send. No keys.',
    copiar: 'Copy', copiado: 'Copied', baixar: 'Download file', alerta: 'It looks like you pasted a key. It was removed from the text. Keys only go on the assistant screen.', arq: 'assistant-request.md', html: 'en' },
  es: { guia: 'Guía', titulo: 'Arma tu Jarvis', sub: 'Elige a la izquierda. A la derecha salen los tres textos para pegar en la IA. Nada de lo que escribes sale de esta página.',
    quem: 'Quién es', nome: 'Nombre del asistente', dono: 'Cómo te llama (opcional)', jeito: 'Forma de hablar', jeitoLivre: 'O descríbela con tus palabras',
    calmo: 'Tranquilo, con humor discreto', animado: 'Animado y directo', professor: 'Profesor paciente', rosto: 'El rostro', cor: 'Color de la luz (ej.: luz verde)', legenda: 'Espacio para subtítulos', relogio: 'Reloj y fecha', painel: 'Panel de tareas', telaLivre: 'Otra cosa en la pantalla',
    onde: 'Dónde va a vivir', sistema: 'Tu computadora', partida: 'Punto de partida', base: 'La base lista de este kit (más rápido)', zero: 'Desde cero', abrir: 'Cómo se abre', janela: 'En una ventana propia (descarga unos 100 MB más)', navegador: 'En el navegador (más simple)', instala: '¿Aún no tienes Codex o Claude Code? Mira cómo instalarlos.',
    t1: '1. Pide el rostro', e1: 'Pégalo en ChatGPT o en otra IA que cree imágenes. Ajusta hasta que te guste y descárgala.', t2: '2. Guarda el pedido de construcción', e2: 'Léelo antes de usarlo. Le dice a la IA qué hacer y qué no hacer.', t3: '3. Empieza a construir', e3: 'En Claude Code o Codex, adjunta el pedido y la imagen, pega este texto y envía. Sin claves.',
    copiar: 'Copiar', copiado: 'Copiado', baixar: 'Descargar archivo', alerta: 'Parece que pegaste una clave. Se quitó del texto. Las claves solo van en la pantalla del asistente.', arq: 'pedido-del-asistente.md', html: 'es' },
};
const pedido = (new URLSearchParams(location.search).get('l') || '').slice(0, 2);
const lang = UI[pedido] ? pedido : 'pt', t = UI[lang], f = document.getElementById('f');
document.documentElement.lang = t.html; document.title = t.titulo + ' | INEMA.CLUB';
document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = t[e.dataset.t]; });
document.querySelectorAll('option').forEach((o) => { if (t[o.value]) o.textContent = t[o.value]; });
document.querySelectorAll('nav .l a').forEach((a) => a.classList.toggle('on', a.search === '?l=' + lang));
document.getElementById('guia').href = '../guia/' + (lang === 'pt' ? '' : lang + '/');
document.getElementById('baixa').textContent = t.baixar;
document.getElementById('instala').href = document.getElementById('guia').href + '#comecar';
let r;
function montar() {
  const d = Object.fromEntries(new FormData(f)); d.itens = new FormData(f).getAll('itens');
  r = PEDIDO.montar(d, lang);
  for (const k of ['imagem', 'pedido', 'abertura']) document.getElementById(k).textContent = r[k];
  document.getElementById('alerta').textContent = r.chaveApagada ? t.alerta : '';
}
f.oninput = montar; f.onsubmit = (e) => e.preventDefault(); montar();
document.querySelectorAll('[data-copia]').forEach((b) => {
  b.textContent = t.copiar;
  b.onclick = async () => {
    const pre = document.getElementById(b.dataset.copia);
    try { await navigator.clipboard.writeText(pre.textContent); b.textContent = t.copiado; setTimeout(() => { b.textContent = t.copiar; }, 1600); }
    catch { getSelection().selectAllChildren(pre); }   // sem permissão de copiar: deixa o texto selecionado
  };
});
document.getElementById('baixa').onclick = () => {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([r.pedido], { type: 'text/markdown' })); a.download = t.arq; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
