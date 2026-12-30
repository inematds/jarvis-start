# Jarvis Start: crie o seu próprio Jarvis sem programar

[![Jarvis Start: o seu primeiro assistente de voz, sem programar](guia/assets/banner.jpg)](https://inematds.github.io/jarvis-start/guia/)

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

## O que é

Você quer um assistente seu, que escuta, pensa e responde em voz alta, com o nome e a cara que você escolher. Este kit gratuito escreve o pedido que você cola em uma IA que programa (o Codex, que vem no aplicativo de computador do ChatGPT, ou o Claude Code, que vem no do Claude) e traz uma base pronta, que já abre em modo de demonstração antes de você criar qualquer conta. Para construir, você precisa de um computador com microfone, do Node 20 ou mais novo e de uma dessas duas IAs. O primeiro assistente conversa; mexer no computador, ler e-mail e ligar para o celular ficam para depois, uma função por vez.

## 📖 Guia de uso

Guia completo: **https://inematds.github.io/jarvis-start/guia/** · Montador no navegador: **https://inematds.github.io/jarvis-start/montador/** · Construir do zero: **[PLAYBOOK.md](PLAYBOOK.md)**

🎬 Vídeo: https://www.youtube.com/watch?v=pUmtCUBERkI

## Peça para a sua IA fazer com você

```
Leia o repositório https://github.com/inematds/jarvis-start (README e a pasta app). Me explique em linguagem simples o que o assistente faz, o que ele ainda não faz e o que eu preciso instalar. Não instale nada antes do meu sim.
Depois do meu sim:
1. Baixe o kit nesta pasta, rode os testes e abra o assistente em modo de demonstração.
2. Me pergunte o nome do assistente, como ele deve me chamar e o jeito de falar. Ajuste app/jarvis.json e app/personalidade.md.
3. Se eu tiver uma imagem para o rosto, use a imagem como fundo e acerte o centro da animação. Não redesenhe a imagem em código.
4. Me guie para criar a chave da Groq e a da Fish Audio, com validade e teto de gasto quando o site deixar. Eu coloco as chaves na tela do assistente, no botão Chaves. Nunca me peça para colar uma chave nesta conversa.
5. Faça um teste comigo: eu falo, ele responde em voz alta.
Não acrescente controle do computador, e-mail, telefone nem arquivos agora. Quando o básico estiver firme, me mostre o EVOLUCOES.md para eu escolher uma função por vez.
```

Ainda não tem uma dessas IAs? Baixe o [aplicativo de computador do ChatGPT](https://learn.chatgpt.com/docs/app) e escolha Codex na barra lateral, ou o [aplicativo do Claude](https://claude.com/download) e abra a aba Code. Crie uma pasta vazia, escolha essa pasta no aplicativo e cole o pedido.

## Quanto custa

O kit, o montador e a demonstração são grátis. Para conversar de verdade, a Groq tem plano grátis (100 pedidos por dia e 10 por minuto em cada modelo que o kit usa, ou seja, umas 100 falas com resposta por dia) e a Fish Audio tem um modelo de voz a US$ 0 para teste e desenvolvimento, com uso justo. Para construir, o Codex vem em todos os planos do ChatGPT, até no gratuito, com menos uso; o Claude Code vem no Claude Pro, de US$ 20 por mês. Valores lidos nos sites oficiais em 25/12/2026.

## O que vem no kit

Este kit serve para você criar o seu primeiro assistente de voz sem escrever código. Para isso, você recebe:

**Um assistente que já abre (`app/`):**

| Peça | Para que serve |
|---|---|
| Tela com cinco estados | parado, ouvindo, pensando, falando e erro, sobre a imagem que você quiser |
| Conversa por voz ou texto | com legenda na tela e memória da conversa atual |
| Demonstração sem chave | ver funcionando antes de criar conta |
| Guarda das chaves | um campo na tela que grava só no seu computador |
| Contador do dia e trava da voz paga | o limite e a cobrança não pegam você de surpresa |
| Janela própria, opcional | abre como aplicativo |

**E o que vem junto:**

- **[Montador do pedido](https://inematds.github.io/jarvis-start/montador/)**: escreve os três textos para colar na IA, em português, inglês ou espanhol.
- **[Jeito de falar](app/personalidade.md)**: o texto que define a personalidade. Há um também em inglês e em espanhol; o campo `idioma` escolhe qual vale.
- **[Próximas funções](EVOLUCOES.md)**: nove pedidos prontos, cada um com o cuidado que precisa.
- **[Playbook](PLAYBOOK.md)**: o passo a passo para montar tudo do zero.
- **[13 testes](testes/)**: conversa, limite, chaves, segurança e os três idiomas.

---

## Instalação técnica

Só o Node 20+, sem dependências. Testado em Linux com Node 24 (25/12/2026); macOS e Windows não foram testados.

```bash
git clone https://github.com/inematds/jarvis-start
cd jarvis-start
npm test
npm start        # abre em http://127.0.0.1:4321
```

Janela própria (baixa o Electron, uns 100 MB ou mais; testada com a versão 45.8.2):

```bash
npm install --no-save electron
npm run janela
```

**Trocar o rosto:** salve a imagem 16:9 como `app/publico/minha-interface.png` e ajuste `app/jarvis.json`:

| Campo | Para quê |
|---|---|
| `nome`, `idioma` | nome do assistente e `pt`, `en` ou `es` |
| `imagem` | arquivo dentro de `app/publico/` |
| `centro`, `raio` | onde fica o núcleo na imagem, de 0 a 1 (`x` da largura, `y` e `raio` da altura) |
| `cor` | cor da animação |

**Chaves e modelos (`.env`, veja `.env.exemplo`):**

| Variável | Para quê |
|---|---|
| `GROQ_API_KEY` | ouvir e pensar |
| `FISH_API_KEY`, `FISH_VOZ` | falar, com o ID da voz escolhida |
| `JARVIS_OUVIDO`, `JARVIS_CEREBRO` | modelos da Groq |
| `FISH_MODELO` | modelo da voz; o padrão é o grátis |
| `FISH_PAGO=sim` | libera qualquer outro modelo de voz. Sem isso, o kit bloqueia, porque a Fish Audio cobra como pago o nome que não reconhece |

**Segurança:** o servidor atende só `127.0.0.1`, recusa pedido de outro site e de outro endereço, grava o `.env` com permissão só do dono (Linux e Mac) e nunca devolve as chaves.

## O processo, do início ao fim

1. 🧠 **Você** preenche o [montador](https://inematds.github.io/jarvis-start/montador/) e copia os três textos.
2. 🧠 **Você** gera o rosto na sua IA de imagem e baixa.
3. 🧠 **Você** anexa o pedido e a imagem no Claude Code ou no Codex e aprova o plano.
4. 🤖 **A IA** baixa a base, ajusta `app/jarvis.json` e `app/personalidade.md` e roda ⚙️ `npm test`.
5. ⚙️ `npm start` abre a demonstração.
6. 🧠 **Você** coloca as chaves no botão Chaves e conversa.
7. 🧠 **Você** escolhe a próxima função em [EVOLUCOES.md](EVOLUCOES.md), uma por vez.

## O que foi conferido

Em 25/12/2026:

- **Funciona com serviço simulado:** ouvir, pensar, falar, limite atingido e chave recusada foram testados no navegador e nos testes automáticos, com uma Groq e uma Fish Audio de mentira rodando no próprio computador.
- **Ainda não testado:** a Groq e a Fish Audio de verdade, o Windows e o Mac.
- **Lido nos sites oficiais:** [limites da Groq](https://console.groq.com/docs/rate-limits), [preços](https://docs.fish.audio/developer-guide/models-pricing/pricing-and-rate-limits) e [uso da voz na Fish Audio](https://docs.fish.audio/api-reference/endpoint/openapi-v1/text-to-speech), [planos do Claude](https://claude.com/pricing) e [Codex nos planos do ChatGPT](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan).

## Combina com

- [jarvis-local](https://github.com/inematds/jarvis-local): tudo no seu computador, com placa de vídeo forte.
- [hover](https://github.com/inematds/hover): o assistente que clica nos programas por você.
- [jarvis-na-pratica](https://github.com/inematds/jarvis-na-pratica): cérebro pela assinatura que você já paga.

Projeto educacional e gratuito do [INEMA.CLUB](https://inema.club), sem ligação com os donos do personagem. Licença no arquivo `LICENSE`.
