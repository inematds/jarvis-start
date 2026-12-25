# Playbook: de la carpeta vacía al asistente que conversa

Para quien quiere construirlo desde cero, con Claude Code o Codex, entendiendo cada parte. Quien solo quiere usarlo puede empezar desde la carpeta `app/`.

## El diseño

```mermaid
flowchart LR
  V[Tú hablas] --> T[Pantalla en el navegador]
  T -->|sonido| S[Servidor en tu computadora]
  S -->|sonido| G1[Oídos: Groq]
  G1 -->|texto| S
  S -->|texto + estilo + conversación| G2[Cerebro: Groq]
  G2 -->|respuesta| S
  S -->|respuesta| F[Voz: Fish Audio]
  F -->|sonido| T
  E[(.env: claves)] --- S
```

El navegador nunca ve las claves. Solo el servidor, que atiende únicamente a tu computadora, habla con los servicios.

## La carpeta

```
jarvis-start/
  app/
    servidor.mjs         recibe lo que dices, llama a los servicios, guarda las claves
    jarvis.json          nombre, idioma, imagen, centro y color
    personalidade.es.md  la manera de hablar (un archivo por idioma)
    publico/             la pantalla: index.html, estilo.css, tela.js, textos.js, interface.svg
    janela/              ventana propia con Electron (opcional)
  montador/              la página que escribe los pedidos
  testes/                servidor.test.mjs y textos.test.mjs
  .env.exemplo           nombres de las claves, sin valores
```

## Etapa 1: la pantalla con vida

```
Crea una página que use la imagen adjunta como fondo, sin redibujar la imagen. Por encima, un canvas con anillos animados en el centro de la imagen, que cambian en cinco estados: inactivo, escuchando, pensando, hablando y error. La ventana puede cambiar de tamaño y el anillo sigue en el centro. Respeta a quien pide menos movimiento en el sistema.
```

Listo cuando: la imagen aparece completa y el anillo queda en su lugar tanto en una ventana ancha como en el celular.

## Etapa 2: el servidor y la demostración

```
Crea un servidor en Node 20, sin dependencias, que atienda solo en 127.0.0.1. Rutas: estado, conversar, hablar, escuchar y claves. Sin clave, conversar devuelve respuestas ya preparadas y la pantalla usa la voz de la computadora. Rechaza cualquier pedido que venga de otro sitio (Origin) y de otra dirección (Host).
```

Listo cuando: abre sin ninguna clave y responde.

## Etapa 3: los oídos y el cerebro

```
Conecta Groq. Escuchar: graba al hacer clic, detente con el segundo clic o a los 30 segundos y envía el audio a la transcripción. Pensar: envía la manera de hablar, los últimos 8 mensajes y la pregunta. Respuesta de hasta 3 frases. Maneja el límite alcanzado, la clave rechazada y la falta de internet con un aviso claro para cada caso.
```

La cuenta del límite: cada vez que hablas se usa un pedido de transcripción y uno de respuesta, en modelos diferentes. Con 100 por día en cada uno, son cerca de 100 intervenciones con respuesta.

## Etapa 4: la voz

```
Conecta Fish Audio con el ID de la voz que yo elija. El nombre del modelo va en el encabezado "model"; usa el modelo gratuito y bloquea cualquier otro nombre hasta que yo escriba FISH_PAGO=sim. Mientras habla, la animación sigue el volumen del sonido. Si la voz falla, usa la de la computadora y avisa.
```

## Etapa 5: las claves

```
Crea un botón Claves en la pantalla. El servidor guarda en el archivo .env, solo con permiso del dueño, sin borrar las otras líneas. Nunca devuelvas ni registres el valor. Agrega el .env al .gitignore.
```

## Etapa 6: las pruebas

```
Crea pruebas con una Groq y una Fish Audio simuladas en un servidor local. Cubre: demostración sin clave, conversación completa, límite alcanzado, clave rechazada, voz de pago bloqueada, claves guardadas sin filtrarse y pedido de otro sitio rechazado.
```

```bash
npm test
npm start
```

## Etapa 7: la ventana (opcional)

```bash
npm install --no-save electron
npm run janela
```

La ventana solo le da acceso al micrófono al propio asistente y abre los enlaces externos en el navegador.

## Cuando algo falla

| Qué pasa | Qué revisar |
|---|---|
| "A porta 4321 já está em uso" (el puerto 4321 ya está en uso) | ya está abierto en otra ventana, o usa `PORTA=4322 npm start` |
| El micrófono no se abre | el permiso del navegador para `127.0.0.1` |
| Responde solo con frases ya preparadas | falta la clave de Groq en el botón Claves |
| Habla con la voz de la computadora | falta la clave o el ID de la voz, o el modelo está bloqueado; la pantalla te dice cuál |
| Avisa que se acabó el límite | espera un minuto; si sigue igual, vuelve al día siguiente |

## Mantenimiento

Cada dos o tres meses, pídele a tu IA que revise si los modelos del `.env.exemplo` todavía existen en los sitios de Groq y de Fish Audio. Un modelo retirado es la causa más común de que un asistente que funcionaba deje de hacerlo.
