/* Monta os três textos que a pessoa cola na IA. Usado pela página e pelos testes. Nada sai do navegador. */
(function (raiz) {
  const REPO = 'https://github.com/inematds/jarvis-start';
  const CHAVE = /\b(gsk_|sk-|sk_|AIza|ghp_|xai-)[A-Za-z0-9_-]{8,}|\b[a-f0-9]{32,}\b/g;
  const limpa = (s, max = 400) => String(s || '').replace(CHAVE, '').replace(/\s+/g, ' ').trim().slice(0, max);
  const temChave = (s) => { CHAVE.lastIndex = 0; return CHAVE.test(String(s || '')); };

  const L = {
    pt: {
      jeitos: { calmo: 'calmo, educado, com humor seco e discreto; avisa quando um plano meu tem um problema', animado: 'animado, direto e encorajador, sem exagero', professor: 'paciente, explica com exemplos do dia a dia e confere se eu entendi' },
      itens: { relogio: 'relógio e data num canto', legenda: 'espaço livre embaixo para a legenda do que ele fala', painel: 'um painel lateral pequeno para tarefas', nada: '' },
      sis: { windows: 'Windows', mac: 'Mac', linux: 'Linux' }, idioma: 'português do Brasil',
      imagem: (d) => `Crie uma imagem 16:9 da tela de um assistente de voz futurista chamado "${d.nome}". Fundo escuro, ${d.cor}, um núcleo circular luminoso no centro com anéis finos em volta, visual limpo, com poucos elementos.${d.tela ? ` Inclua: ${d.tela}.` : ''} Só o nome "${d.nome}" escrito, sem nenhum outro texto. Não copie a tela, o logotipo nem personagem de nenhum filme.`,
      base: `Parta da base pronta em ${REPO} (pasta app/). Leia o README antes. Ela já tem tela com animação, conversa por voz, chaves guardadas no .env e testes.`,
      zero: 'Construa do zero, com o mínimo de dependências. Atenda só em 127.0.0.1.',
      janela: 'Abra numa janela própria, com Electron.', navegador: 'Abra no navegador, com um comando simples para ligar.',
      construir: (d, base, abrir) => `# Pedido: construa o meu assistente de voz "${d.nome}"

Não sei programar. Trabalhe em etapas, explique cada uma em linguagem simples e só siga quando a etapa anterior estiver funcionando.

## Ponto de partida
${base}
Meu computador: ${d.sistema}. ${abrir}

## Jeito dele
- Nome: ${d.nome}. ${d.dono ? `Me chama de ${d.dono}.` : ''} Fala ${d.idioma}.
- Personalidade: ${d.jeito}.
- Responde em até 3 frases curtas, porque a resposta é falada.
- Nunca finge que fez ou consultou algo.

## Rosto
- A imagem anexada É a interface. Use a imagem como fundo e ponha por cima só animação, áreas de clique e legenda.
- Não redesenhe a imagem em HTML ou CSS.
- Mostre cinco estados: parado, ouvindo, pensando, falando e erro. Falando, a animação segue o volume da voz.

## Voz, ouvidos e cérebro
- Ouvidos: Groq, modelo whisper-large-v3-turbo.
- Cérebro: Groq, modelo openai/gpt-oss-120b.
- Voz: Fish Audio, modelo s3-pro-free, com o ID da voz que eu escolher. Confira a grafia: nome errado é cobrado como o modelo de pago.
- Sem chave de voz, use a voz do computador.
- Antes de escrever código, confira na documentação oficial se esses modelos ainda existem.

## Chaves
- Eu NÃO vou colar chave nenhuma nesta conversa. Crie um campo na tela do assistente que guarde as chaves no arquivo .env deste computador.
- Nunca mostre, registre em log nem envie as chaves para o GitHub.

## Limite grátis
- O plano grátis da Groq permite 10 pedidos por minuto e 100 por dia em cada um desses modelos. Só chame quando eu falar, nunca em segundo plano.
- Mostre quantas falas já usei hoje e avise em português quando o limite acabar.

## Fora desta primeira versão
Nada de controlar o computador, ler e-mail, ligar para telefone ou mexer em arquivos. Isso vem depois, uma função por vez.

## Pronto quando
1. Abro, clico no círculo, falo e ele responde em voz alta.
2. Sem chave, ele abre em modo de demonstração.
3. Os testes passam e você me mostra o resultado.
4. Você me explica como ligar, desligar e trocar a imagem.
`,
      abertura: (d) => `Leia o pedido anexado e olhe a imagem da interface. Construa o meu assistente "${d.nome}" em etapas e me guie para colocar as chaves só no final, na tela do próprio assistente. Antes de começar, me diga em até 10 linhas o que vai fazer e o que preciso instalar. Espere o meu sim.`,
    },
    en: {
      jeitos: { calmo: 'calm, polite, with dry and discreet humor; tells me when a plan of mine has a problem', animado: 'upbeat, direct and encouraging, never over the top', professor: 'patient, explains with everyday examples and checks that I understood' },
      itens: { relogio: 'a clock and date in one corner', legenda: 'free space at the bottom for captions of what it says', painel: 'a small side panel for tasks', nada: '' },
      sis: { windows: 'Windows', mac: 'Mac', linux: 'Linux' }, idioma: 'English',
      imagem: (d) => `Create a 16:9 image of the screen of a futuristic voice assistant called "${d.nome}". Dark background, ${d.cor}, a glowing circular core in the center with thin rings around it, clean look with few elements.${d.tela ? ` Include: ${d.tela}.` : ''} Only the name "${d.nome}" written, no other text. Do not copy the screen, logo or character of any movie.`,
      base: `Start from the ready-made base at ${REPO} (app/ folder). Read the README first. It already has an animated screen, voice chat, keys stored in .env and tests. Set "idioma" to "en" in app/jarvis.json and adjust the personality in app/personalidade.en.md.`,
      zero: 'Build it from scratch, with as few dependencies as possible. Listen on 127.0.0.1 only.',
      janela: 'Open it in its own window, with Electron.', navegador: 'Open it in the browser, with one simple command to start.',
      construir: (d, base, abrir) => `# Request: build my voice assistant "${d.nome}"

I cannot code. Work in steps, explain each one in plain language, and only move on when the previous step works.

## Starting point
${base}
My computer: ${d.sistema}. ${abrir}

## Who it is
- Name: ${d.nome}. ${d.dono ? `It calls me ${d.dono}.` : ''} It speaks ${d.idioma}.
- Personality: ${d.jeito}.
- Answers in up to 3 short sentences, because the answer is spoken.
- Never pretends it did or looked up something.

## Face
- The attached image IS the interface. Use it as the background and add only animation, click areas and captions on top.
- Do not redraw the image in HTML or CSS.
- Show five states: idle, listening, thinking, speaking and error. While speaking, the animation follows the voice volume.

## Voice, ears and brain
- Ears: Groq, model whisper-large-v3-turbo.
- Brain: Groq, model openai/gpt-oss-120b.
- Voice: Fish Audio, model s3-pro-free, with the ID of the voice I choose. Check the spelling: a wrong name is billed as the paid model.
- Without a voice key, use the computer's voice.
- Before writing code, check in the official docs that these models still exist.

## Keys
- I will NOT paste any key in this chat. Create a field on the assistant's screen that stores the keys in the .env file on this computer.
- Never show the keys, write them to a log or send them to GitHub.

## Free limit
- The free Groq plan allows 10 requests a minute and 100 a day on each of these models. Call it only when I speak, never in the background.
- Show how many questions I asked today and tell me clearly when the limit is reached.

## Not in this first version
No computer control, email, phone calls or file changes. Those come later, one feature at a time.

## Done when
1. I open it, click the circle, speak, and it answers out loud.
2. Without keys, it opens in demo mode.
3. The tests pass and you show me the result.
4. You explain how to start it, stop it and change the image.
`,
      abertura: (d) => `Read the attached request and look at the interface image. Build my assistant "${d.nome}" in steps and guide me to enter the keys only at the end, on the assistant's own screen. Before you start, tell me in up to 10 lines what you will do and what I need to install. Wait for my yes.`,
    },
    es: {
      jeitos: { calmo: 'tranquilo, educado, con humor seco y discreto; me avisa cuando un plan mío tiene un problema', animado: 'animado, directo y alentador, sin exagerar', professor: 'paciente, explica con ejemplos de todos los días y confirma si entendí' },
      itens: { relogio: 'reloj y fecha en una esquina', legenda: 'espacio libre abajo para los subtítulos de lo que dice', painel: 'un panel lateral pequeño para tareas', nada: '' },
      sis: { windows: 'Windows', mac: 'Mac', linux: 'Linux' }, idioma: 'español',
      imagem: (d) => `Crea una imagen 16:9 de la pantalla de un asistente de voz futurista llamado "${d.nome}". Fondo oscuro, ${d.cor}, un núcleo circular luminoso en el centro con anillos finos alrededor, aspecto limpio y con pocos elementos.${d.tela ? ` Incluye: ${d.tela}.` : ''} Solo el nombre "${d.nome}" escrito, sin ningún otro texto. No copies la pantalla, el logotipo ni un personaje de ninguna película.`,
      base: `Parte de la base lista en ${REPO} (carpeta app/). Lee antes el README. Ya tiene pantalla con animación, conversación por voz, claves guardadas en .env y pruebas. Pon "idioma" en "es" en app/jarvis.json y ajusta la personalidad en app/personalidade.es.md.`,
      zero: 'Constrúyelo desde cero, con el mínimo de dependencias. Atiende solo en 127.0.0.1.',
      janela: 'Ábrelo en una ventana propia, con Electron.', navegador: 'Ábrelo en el navegador, con un comando simple para encenderlo.',
      construir: (d, base, abrir) => `# Pedido: construye mi asistente de voz "${d.nome}"

No sé programar. Trabaja por etapas, explica cada una en lenguaje simple y sigue solo cuando la etapa anterior funcione.

## Punto de partida
${base}
Mi computadora: ${d.sistema}. ${abrir}

## Su forma de ser
- Nombre: ${d.nome}. ${d.dono ? `Me llama ${d.dono}.` : ''} Habla ${d.idioma}.
- Personalidad: ${d.jeito}.
- Responde en hasta 3 frases cortas, porque la respuesta se escucha.
- Nunca finge que hizo o consultó algo.

## Rostro
- La imagen adjunta ES la interfaz. Úsala como fondo y pon encima solo animación, áreas de clic y subtítulos.
- No redibujes la imagen en HTML ni CSS.
- Muestra cinco estados: en espera, escuchando, pensando, hablando y error. Al hablar, la animación sigue el volumen de la voz.

## Voz, oídos y cerebro
- Oídos: Groq, modelo whisper-large-v3-turbo.
- Cerebro: Groq, modelo openai/gpt-oss-120b.
- Voz: Fish Audio, modelo s3-pro-free, con el ID de la voz que yo elija. Revisa la escritura: un nombre equivocado se cobra como el modelo de pago.
- Sin clave de voz, usa la voz de la computadora.
- Antes de escribir código, confirma en la documentación oficial que esos modelos siguen existiendo.

## Claves
- NO voy a pegar ninguna clave en esta conversación. Crea un campo en la pantalla del asistente que guarde las claves en el archivo .env de esta computadora.
- Nunca muestres las claves, ni las registres en un log, ni las envíes a GitHub.

## Límite gratis
- El plan gratis de Groq permite 10 solicitudes por minuto y 100 por día en cada uno de esos modelos. Llama solo cuando yo hable, nunca en segundo plano.
- Muestra cuántas preguntas hice hoy y avísame con claridad cuando se acabe el límite.

## Fuera de esta primera versión
Nada de controlar la computadora, leer correos, llamar por teléfono ni tocar archivos. Eso viene después, una función a la vez.

## Listo cuando
1. Lo abro, hago clic en el círculo, hablo y responde en voz alta.
2. Sin claves, abre en modo de demostración.
3. Las pruebas pasan y me muestras el resultado.
4. Me explicas cómo encenderlo, apagarlo y cambiar la imagen.
`,
      abertura: (d) => `Lee el pedido adjunto y mira la imagen de la interfaz. Construye mi asistente "${d.nome}" por etapas y guíame para poner las claves solo al final, en la pantalla del propio asistente. Antes de empezar, dime en hasta 10 líneas qué vas a hacer y qué necesito instalar. Espera mi sí.`,
    },
  };

  function montar(e, lang = 'pt') {
    const t = L[lang] || L.pt;
    const d = {
      nome: limpa(e.nome, 30).replace(/["`#]/g, '') || 'Jarvis', dono: limpa(e.dono, 30).replace(/["`#]/g, ''), idioma: t.idioma,
      cor: limpa(e.cor, 60) || { pt: 'luz azul', en: 'blue light', es: 'luz azul' }[lang], sistema: t.sis[e.sistema] || t.sis.windows,
      jeito: limpa(e.jeitoLivre) || t.jeitos[e.jeito] || t.jeitos.calmo,
      tela: [...(e.itens || []).map((i) => t.itens[i]).filter(Boolean), limpa(e.telaLivre, 200)].filter(Boolean).join('; '),
    };
    return { imagem: t.imagem(d), pedido: t.construir(d, e.partida === 'zero' ? t.zero : t.base, e.abrir === 'navegador' ? t.navegador : t.janela), abertura: t.abertura(d),
      chaveApagada: ['nome', 'dono', 'cor', 'jeitoLivre', 'telaLivre'].some((k) => temChave(e[k])) };
  }
  raiz.PEDIDO = { montar, idiomas: Object.keys(L) };
})(globalThis);
