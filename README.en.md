# Jarvis Start: build your own Jarvis without coding

[![Jarvis Start: your first voice assistant, without coding](guia/assets/banner-en.jpg)](https://inematds.github.io/jarvis-start/guia/en/)

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

## What it is

You want an assistant of your own, one that listens, thinks, and answers out loud, with the name and the face you choose. This free kit writes the request you paste into an AI that codes (Codex, which comes in the ChatGPT desktop app, or Claude Code, which comes in the Claude desktop app) and includes a ready-made base that opens in demo mode before you create any account. To build it, you need a computer with a microphone, Node 20 or newer, and one of those two AIs. The first assistant talks; controlling your computer, reading email, and calling your phone come later, one feature at a time.

## 📖 User guide

Full guide: **https://inematds.github.io/jarvis-start/guia/en/** · Builder in your browser: **https://inematds.github.io/jarvis-start/montador/?l=en** · Build from scratch: **[PLAYBOOK.en.md](PLAYBOOK.en.md)**

🎬 Video (in Portuguese): https://www.youtube.com/watch?v=pUmtCUBERkI

## Ask your AI to do it with you

```
Read the repository https://github.com/inematds/jarvis-start (the README and the app folder). Explain to me in plain language what the assistant does, what it doesn't do yet, and what I need to install. Don't install anything before I say yes.
After I say yes:
1. Download the kit into this folder, run the tests, and open the assistant in demo mode.
2. Ask me the assistant's name, what it should call me, and how it should talk. Set "idioma" to "en" in app/jarvis.json and adjust the personality in app/personalidade.en.md.
3. If I have an image for the face, use the image as the background and line up the center of the animation. Don't redraw the image in code.
4. Guide me through creating the Groq key and the Fish Audio key, with an expiration date and a spending cap when the site allows it. I'll enter the keys on the assistant's screen, using the Keys button. Never ask me to paste a key into this conversation.
5. Run a test with me: I speak, it answers out loud.
Don't add computer control, email, phone, or files right now. Once the basics are solid, show me EVOLUCOES.en.md so I can pick one feature at a time.
```

Don't have one of these AIs yet? Download the [ChatGPT desktop app](https://learn.chatgpt.com/docs/app) and choose Codex in the sidebar, or the [Claude app](https://claude.com/download) and open the Code tab. Create an empty folder, select that folder in the app, and paste the request.

## How much it costs

The kit, the builder, and the demo are free. To have real conversations, Groq has a free plan (100 requests per day and 10 per minute on each model the kit uses, which works out to about 100 spoken exchanges with a reply per day) and Fish Audio has a voice model at US$ 0 for testing and development, under fair use. To build it, Codex comes with every ChatGPT plan, even the free one, with less usage; Claude Code comes with Claude Pro, at US$ 20 per month. Prices checked on the official sites on December 25, 2026.

## What's in the kit

This kit is for creating your first voice assistant without writing code. To do that, you get:

**An assistant that already opens (`app/`):**

| Part | What it's for |
|---|---|
| Screen with five states | idle, listening, thinking, speaking, and error, on top of any image you want |
| Conversation by voice or text | with captions on screen and memory of the current conversation |
| Demo without a key | see it working before you create an account |
| Key storage | a field on the screen that saves only to your computer |
| Daily counter and paid-voice lock | the limit and the charges don't catch you by surprise |
| Its own window, optional | opens like an app |

**And what comes with it:**

- **[Request builder](https://inematds.github.io/jarvis-start/montador/?l=en)**: writes the three texts to paste into the AI, in Portuguese, English, or Spanish.
- **[Way of speaking](app/personalidade.en.md)**: the text that defines the personality.
- **[Next features](EVOLUCOES.en.md)**: nine ready-made requests, each with the care it needs.
- **[Playbook](PLAYBOOK.en.md)**: the step-by-step for building everything from scratch.
- **[13 tests](testes/)**: conversation, limit, keys, security, and the three languages.

---

## Technical installation

Just Node 20+, with no dependencies. Tested on Linux with Node 24 (December 25, 2026); macOS and Windows have not been tested.

```bash
git clone https://github.com/inematds/jarvis-start
cd jarvis-start
npm test
npm start        # opens at http://127.0.0.1:4321
```

Its own window (downloads Electron, about 100 MB or more; tested with version 45.8.2):

```bash
npm install --no-save electron
npm run janela
```

**Change the face:** save the 16:9 image as `app/publico/minha-interface.png` and adjust `app/jarvis.json`:

| Field | What it's for |
|---|---|
| `nome`, `idioma` | the assistant's name and `pt`, `en`, or `es` |
| `imagem` | a file inside `app/publico/` |
| `centro`, `raio` | where the core sits in the image, from 0 to 1 (`x` relative to the width, `y` and `raio` relative to the height) |
| `cor` | the animation color |

**Keys and models (`.env`, see `.env.exemplo`):**

| Variable | What it's for |
|---|---|
| `GROQ_API_KEY` | listening and thinking |
| `FISH_API_KEY`, `FISH_VOZ` | speaking, with the ID of the voice you chose |
| `JARVIS_OUVIDO`, `JARVIS_CEREBRO` | Groq models |
| `FISH_MODELO` | voice model; the default is the free one |
| `FISH_PAGO=sim` | unlocks any other voice model. Without it, the kit blocks them, because Fish Audio charges as paid any name it doesn't recognize |

**Security:** the server only answers on `127.0.0.1`, refuses requests from other sites and other addresses, saves the `.env` with owner-only permission (Linux and Mac), and never sends the keys back.

## The process, from start to finish

1. 🧠 **You** fill in the [builder](https://inematds.github.io/jarvis-start/montador/?l=en) and copy the three texts.
2. 🧠 **You** generate the face in your image AI and download it.
3. 🧠 **You** attach the request and the image in Claude Code or Codex and approve the plan.
4. 🤖 **The AI** downloads the base, adjusts `app/jarvis.json` and `app/personalidade.en.md`, and runs ⚙️ `npm test`.
5. ⚙️ `npm start` opens the demo.
6. 🧠 **You** enter the keys using the Keys button and start talking.
7. 🧠 **You** pick the next feature in [EVOLUCOES.en.md](EVOLUCOES.en.md), one at a time.

## What was checked

On December 25, 2026:

- **Works with a simulated service:** listening, thinking, speaking, limit reached, and key rejected were tested in the browser and in the automated tests, with a fake Groq and a fake Fish Audio running on the same computer.
- **Not tested yet:** the real Groq and Fish Audio, Windows, and Mac.
- **Read on the official sites:** [Groq limits](https://console.groq.com/docs/rate-limits), [pricing](https://docs.fish.audio/developer-guide/models-pricing/pricing-and-rate-limits) and [voice usage on Fish Audio](https://docs.fish.audio/api-reference/endpoint/openapi-v1/text-to-speech), [Claude plans](https://claude.com/pricing), and [Codex in ChatGPT plans](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan).

## Goes well with

- [jarvis-local](https://github.com/inematds/jarvis-local): everything on your own computer, with a powerful graphics card.
- [hover](https://github.com/inematds/hover): the assistant that clicks through programs for you.
- [jarvis-na-pratica](https://github.com/inematds/jarvis-na-pratica): the brain runs on the subscription you already pay for.

A free, educational project by [INEMA.CLUB](https://inema.club), with no connection to the owners of the character. License in the `LICENSE` file.
