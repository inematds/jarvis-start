# Playbook: da pasta vazia ao assistente que conversa

Para quem quer construir do zero, com o Claude Code ou o Codex, entendendo cada parte. Quem só quer usar pode partir da pasta `app/`.

## O desenho

```mermaid
flowchart LR
  V[Você fala] --> T[Tela no navegador]
  T -->|som| S[Servidor no seu computador]
  S -->|som| G1[Ouvidos: Groq]
  G1 -->|texto| S
  S -->|texto + jeito + conversa| G2[Cérebro: Groq]
  G2 -->|resposta| S
  S -->|resposta| F[Voz: Fish Audio]
  F -->|som| T
  E[(.env: chaves)] --- S
```

O navegador nunca vê as chaves. Só o servidor, que atende apenas o seu computador, fala com os serviços.

## A pasta

```
jarvis-start/
  app/
    servidor.mjs         recebe a fala, chama os serviços, guarda as chaves
    jarvis.json          nome, idioma, imagem, centro e cor
    personalidade.md     o jeito de falar (.en.md em inglês, .es.md em espanhol)
    publico/             a tela: index.html, estilo.css, tela.js, textos.js, interface.svg
    janela/              janela própria com Electron (opcional)
  montador/              a página que escreve os pedidos
  testes/                servidor.test.mjs e textos.test.mjs
  .env.exemplo           nomes das chaves, sem valores
```

## Etapa 1: a tela com vida

```
Crie uma página que use a imagem anexada como fundo, sem redesenhar a imagem. Por cima, um canvas com anéis animados no centro da imagem, que mudam em cinco estados: parado, ouvindo, pensando, falando e erro. A janela pode mudar de tamanho e o anel continua no centro. Respeite quem pede menos movimento no sistema.
```

Pronto quando: a imagem aparece inteira e o anel fica no lugar em janela larga e no celular.

## Etapa 2: o servidor e a demonstração

```
Crie um servidor em Node 20, sem dependências, que atende só em 127.0.0.1. Rotas: estado, conversar, falar, ouvir e chaves. Sem chave, conversar devolve respostas prontas e a tela usa a voz do computador. Recuse pedido vindo de outro site (Origin) e de outro endereço (Host).
```

Pronto quando: abre sem nenhuma chave e responde.

## Etapa 3: os ouvidos e o cérebro

```
Ligue a Groq. Ouvir: grave ao clicar, pare no segundo clique ou em 30 segundos e envie para a transcrição. Pensar: envie o jeito de falar, as últimas 8 mensagens e a pergunta. Resposta em até 3 frases. Trate limite atingido, chave recusada e falta de internet com um aviso claro para cada caso.
```

Conta do limite: cada fala usa um pedido de transcrição e um de resposta, em modelos diferentes. Com 100 por dia em cada um, são cerca de 100 falas com resposta.

## Etapa 4: a voz

```
Ligue a Fish Audio com o ID da voz que eu escolher. O nome do modelo vai no cabeçalho "model"; use o modelo grátis e bloqueie qualquer outro nome até eu escrever FISH_PAGO=sim. Enquanto fala, a animação segue o volume do som. Se a voz falhar, use a do computador e avise.
```

## Etapa 5: as chaves

```
Crie um botão Chaves na tela. O servidor grava no arquivo .env, só com a permissão do dono, sem apagar as outras linhas. Nunca devolva nem registre o valor. Coloque o .env no .gitignore.
```

## Etapa 6: os testes

```
Crie testes com uma Groq e uma Fish Audio simuladas num servidor local. Cubra: demonstração sem chave, conversa completa, limite atingido, chave recusada, voz paga bloqueada, chaves guardadas sem vazar e pedido de outro site recusado.
```

```bash
npm test
npm start
```

## Etapa 7: a janela (opcional)

```bash
npm install --no-save electron
npm run janela
```

A janela só libera o microfone para o próprio assistente e abre links de fora no navegador.

## Quando algo falha

| O que acontece | O que olhar |
|---|---|
| "A porta 4321 já está em uso" | ele já está aberto em outra janela, ou use `PORTA=4322 npm start` |
| O microfone não abre | a permissão do navegador para `127.0.0.1` |
| Responde só frases prontas | falta a chave da Groq no botão Chaves |
| Fala com a voz do computador | falta a chave ou o ID da voz, ou o modelo está bloqueado; a tela diz qual |
| Avisa que o limite acabou | espere um minuto; se continuar, volte no dia seguinte |

## Manter

A cada dois ou três meses, peça à sua IA para conferir se os modelos do `.env.exemplo` ainda existem nos sites da Groq e da Fish Audio. Modelo aposentado é a causa mais comum de um assistente que funcionava parar.
