# Jarvis Start: crea tu propio Jarvis sin programar

[![Jarvis Start: tu primer asistente de voz, sin programar](guia/assets/banner-es.jpg)](https://inematds.github.io/jarvis-start/guia/es/)

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

## Qué es

Quieres un asistente tuyo, que escucha, piensa y responde en voz alta, con el nombre y la cara que tú elijas. Este kit gratuito escribe el pedido que pegas en una IA que programa (Codex, que viene en la aplicación de escritorio de ChatGPT, o Claude Code, que viene en la de Claude) y trae una base lista, que ya abre en modo de demostración antes de que crees cualquier cuenta. Para construirlo, necesitas una computadora con micrófono, Node 20 o más nuevo y una de esas dos IA. El primer asistente conversa; manejar la computadora, leer el correo y llamar al celular quedan para después, una función a la vez.

## 📖 Guía de uso

Guía completa: **https://inematds.github.io/jarvis-start/guia/es/** · Armador en el navegador: **https://inematds.github.io/jarvis-start/montador/?l=es** · Construir desde cero: **[PLAYBOOK.es.md](PLAYBOOK.es.md)**

🎬 Vídeo (en portugués): https://www.youtube.com/watch?v=pUmtCUBERkI

## Pídele a tu IA que lo haga contigo

```
Lee el repositorio https://github.com/inematds/jarvis-start (README y la carpeta app). Explícame en lenguaje simple qué hace el asistente, qué no hace todavía y qué necesito instalar. No instales nada antes de mi sí.
Después de mi sí:
1. Descarga el kit en esta carpeta, corre las pruebas y abre el asistente en modo de demostración.
2. Pregúntame el nombre del asistente, cómo debe llamarme y la forma de hablar. Pon "idioma" en "es" en app/jarvis.json y ajusta la personalidad en app/personalidade.es.md.
3. Si tengo una imagen para el rostro, usa la imagen como fondo y ajusta el centro de la animación. No redibujes la imagen en código.
4. Guíame para crear la clave de Groq y la de Fish Audio, con vencimiento y tope de gasto cuando el sitio lo permita. Yo pongo las claves en la pantalla del asistente, en el botón Claves. Nunca me pidas que pegue una clave en esta conversación.
5. Haz una prueba conmigo: yo hablo, él responde en voz alta.
No agregues control de la computadora, correo, teléfono ni archivos por ahora. Cuando lo básico esté firme, muéstrame el EVOLUCOES.es.md para que yo elija una función a la vez.
```

¿Todavía no tienes una de esas IA? Descarga la [aplicación de escritorio de ChatGPT](https://learn.chatgpt.com/docs/app) y elige Codex en la barra lateral, o la [aplicación de Claude](https://claude.com/download) y abre la pestaña Code. Crea una carpeta vacía, elige esa carpeta en la aplicación y pega el pedido.

## Cuánto cuesta

El kit, el armador y la demostración son gratis. Para conversar de verdad, Groq tiene un plan gratis (100 solicitudes por día y 10 por minuto en cada modelo que usa el kit, es decir, unas 100 frases con respuesta por día) y Fish Audio tiene un modelo de voz a US$ 0 para prueba y desarrollo, con uso justo. Para construir, Codex viene en todos los planes de ChatGPT, incluso en el gratuito, con menos uso; Claude Code viene en Claude Pro, de US$ 20 por mes. Valores leídos en los sitios oficiales el 25/12/2026.

## Qué incluye el kit

Este kit sirve para que crees tu primer asistente de voz sin escribir código. Para eso, recibes:

**Un asistente que ya abre (`app/`):**

| Pieza | Para qué sirve |
|---|---|
| Pantalla con cinco estados | quieto, escuchando, pensando, hablando y error, sobre la imagen que quieras |
| Conversación por voz o texto | con subtítulos en la pantalla y memoria de la conversación actual |
| Demostración sin clave | verlo funcionando antes de crear una cuenta |
| Resguardo de las claves | un campo en la pantalla que guarda solo en tu computadora |
| Contador del día y bloqueo de la voz de pago | el límite y el cobro no te toman por sorpresa |
| Ventana propia, opcional | abre como una aplicación |

**Y lo que viene junto:**

- **[Armador del pedido](https://inematds.github.io/jarvis-start/montador/?l=es)**: escribe los tres textos para pegar en la IA, en portugués, inglés o español.
- **[Forma de hablar](app/personalidade.es.md)**: el texto que define la personalidad.
- **[Próximas funciones](EVOLUCOES.es.md)**: nueve pedidos listos, cada uno con el cuidado que necesita.
- **[Playbook](PLAYBOOK.es.md)**: el paso a paso para armar todo desde cero.
- **[13 pruebas](testes/)**: conversación, límite, claves, seguridad y los tres idiomas.

---

## Instalación técnica

Solo Node 20+, sin dependencias. Probado en Linux con Node 24 (25/12/2026); macOS y Windows no fueron probados.

```bash
git clone https://github.com/inematds/jarvis-start
cd jarvis-start
npm test
npm start        # abre en http://127.0.0.1:4321
```

Ventana propia (descarga Electron, unos 100 MB o más; probada con la versión 45.8.2):

```bash
npm install --no-save electron
npm run janela
```

**Cambiar el rostro:** guarda la imagen 16:9 como `app/publico/minha-interface.png` y ajusta `app/jarvis.json`:

| Campo | Para qué |
|---|---|
| `nome`, `idioma` | nombre del asistente y `pt`, `en` o `es` |
| `imagem` | archivo dentro de `app/publico/` |
| `centro`, `raio` | dónde queda el núcleo en la imagen, de 0 a 1 (`x` del ancho, `y` y `raio` del alto) |
| `cor` | color de la animación |

**Claves y modelos (`.env`, mira `.env.exemplo`):**

| Variable | Para qué |
|---|---|
| `GROQ_API_KEY` | escuchar y pensar |
| `FISH_API_KEY`, `FISH_VOZ` | hablar, con el ID de la voz elegida |
| `JARVIS_OUVIDO`, `JARVIS_CEREBRO` | modelos de Groq |
| `FISH_MODELO` | modelo de la voz; el predeterminado es el gratis |
| `FISH_PAGO=sim` | habilita cualquier otro modelo de voz. Sin esto, el kit lo bloquea, porque Fish Audio cobra como pago el nombre que no reconoce |

**Seguridad:** el servidor atiende solo `127.0.0.1`, rechaza pedidos de otro sitio y de otra dirección, guarda el `.env` con permiso solo del dueño (Linux y Mac) y nunca devuelve las claves.

## El proceso, de principio a fin

1. 🧠 **Tú** completas el [armador](https://inematds.github.io/jarvis-start/montador/?l=es) y copias los tres textos.
2. 🧠 **Tú** generas el rostro en tu IA de imágenes y lo descargas.
3. 🧠 **Tú** adjuntas el pedido y la imagen en Claude Code o en Codex y apruebas el plan.
4. 🤖 **La IA** descarga la base, ajusta `app/jarvis.json` y `app/personalidade.es.md` y corre ⚙️ `npm test`.
5. ⚙️ `npm start` abre la demostración.
6. 🧠 **Tú** pones las claves en el botón Claves y conversas.
7. 🧠 **Tú** eliges la próxima función en [EVOLUCOES.es.md](EVOLUCOES.es.md), una a la vez.

## Qué se verificó

El 25/12/2026:

- **Funciona con servicio simulado:** escuchar, pensar, hablar, límite alcanzado y clave rechazada fueron probados en el navegador y en las pruebas automáticas, con una Groq y una Fish Audio de mentira corriendo en la propia computadora.
- **Todavía no probado:** la Groq y la Fish Audio de verdad, Windows y Mac.
- **Leído en los sitios oficiales:** [límites de Groq](https://console.groq.com/docs/rate-limits), [precios](https://docs.fish.audio/developer-guide/models-pricing/pricing-and-rate-limits) y [uso de la voz en Fish Audio](https://docs.fish.audio/api-reference/endpoint/openapi-v1/text-to-speech), [planes de Claude](https://claude.com/pricing) y [Codex en los planes de ChatGPT](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan).

## Combina con

- [jarvis-local](https://github.com/inematds/jarvis-local): todo en tu computadora, con una tarjeta de video potente.
- [hover](https://github.com/inematds/hover): el asistente que hace clic en los programas por ti.
- [jarvis-na-pratica](https://github.com/inematds/jarvis-na-pratica): cerebro con la suscripción que ya pagas.

Proyecto educativo y gratuito de [INEMA.CLUB](https://inema.club), sin relación con los dueños del personaje. Licencia en el archivo `LICENSE`.
