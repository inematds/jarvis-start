# Playbook: from an empty folder to an assistant that talks

For anyone who wants to build from scratch, with Claude Code or Codex, understanding each part. If you just want to use it, you can start from the `app/` folder.

## The design

```mermaid
flowchart LR
  V[You speak] --> T[Screen in the browser]
  T -->|sound| S[Server on your computer]
  S -->|sound| G1[Ears: Groq]
  G1 -->|text| S
  S -->|text + style + conversation| G2[Brain: Groq]
  G2 -->|reply| S
  S -->|reply| F[Voice: Fish Audio]
  F -->|sound| T
  E[(.env: keys)] --- S
```

The browser never sees the keys. Only the server, which answers only to your own computer, talks to the services.

## The folder

```
jarvis-start/
  app/
    servidor.mjs         receives your speech, calls the services, keeps the keys
    jarvis.json          name, language, image, center, and color
    personalidade.en.md  the way it talks (one file per language)
    publico/             the screen: index.html, estilo.css, tela.js, textos.js, interface.svg
    janela/              its own window with Electron (optional)
  montador/              the page that writes the requests
  testes/                servidor.test.mjs and textos.test.mjs
  .env.exemplo           names of the keys, without values
```

## Step 1: the screen comes alive

```
Create a page that uses the attached image as the background, without redrawing the image. On top of it, a canvas with animated rings at the center of the image, which change across five states: idle, listening, thinking, speaking, and error. The window can change size and the ring stays in the center. Respect people who ask for reduced motion in their system settings.
```

Done when: the whole image shows up and the ring stays in place in a wide window and on a phone.

## Step 2: the server and the demo

```
Create a server in Node 20, with no dependencies, that listens only on 127.0.0.1. Routes: status, chat, speak, listen, and keys. Without a key, chat returns canned replies and the screen uses the computer's voice. Reject any request coming from another site (Origin) or from another address (Host).
```

Done when: it opens without any key and replies.

## Step 3: the ears and the brain

```
Connect Groq. Listening: start recording on click, stop on the second click or after 30 seconds, and send it for transcription. Thinking: send the way of talking, the last 8 messages, and the question. Reply in up to 3 sentences. Handle limit reached, key rejected, and no internet connection with a clear message for each case.
```

Doing the math on the limit: each thing you say uses one transcription request and one reply request, on different models. With 100 per day on each, that's about 100 spoken messages with a reply.

## Step 4: the voice

```
Connect Fish Audio with the voice ID I choose. The model name goes in the "model" header; use the free model and block any other name until I write FISH_PAGO=sim. While it speaks, the animation follows the volume of the sound. If the voice fails, use the computer's voice and let me know.
```

## Step 5: the keys

```
Create a Keys button on the screen. The server saves to the .env file, with owner-only permission, without deleting the other lines. Never return or log the value. Add .env to .gitignore.
```

## Step 6: the tests

```
Create tests with a simulated Groq and a simulated Fish Audio on a local server. Cover: demo without a key, full conversation, limit reached, key rejected, paid voice blocked, keys saved without leaking, and a request from another site rejected.
```

```bash
npm test
npm start
```

## Step 7: the window (optional)

```bash
npm install --no-save electron
npm run janela
```

The window only allows the microphone for the assistant itself and opens outside links in the browser.

## When something fails

| What happens | What to check |
|---|---|
| "A porta 4321 já está em uso" (port 4321 is already in use) | it's already open in another window, or use `PORTA=4322 npm start` |
| The microphone won't open | the browser's permission for `127.0.0.1` |
| It only answers with canned phrases | the Groq key is missing in the Keys button |
| It speaks with the computer's voice | the key or the voice ID is missing, or the model is blocked; the screen tells you which |
| It says the limit has run out | wait a minute; if it keeps happening, come back the next day |

## Maintenance

Every two or three months, ask your AI to check whether the models in `.env.exemplo` still exist on the Groq and Fish Audio websites. A retired model is the most common reason an assistant that used to work stops working.
