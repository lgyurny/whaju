# WhatsApp Bot con Baileys para Node.js

Un bot de WhatsApp completamente funcional, modular, escalable y moderno construido con la librería **Baileys** (`@whiskeysockets/baileys`) en Node.js usando **ES Modules (ESM)**.

## 🚀 Características

- **Modularidad:** Estructura limpia y desacoplada de comandos, configuración y lógica de conexión.
- **Auto-reconexión:** Sistema inteligente de reconexión automática si el socket se cierra de manera inesperada.
- **Guardado de Sesión:** Guarda el estado de autenticación en una carpeta local (`auth_info_baileys`) para evitar escanear el QR en cada inicio.
- **Comandos Dinámicos:** Sistema fácil de extender para añadir comandos nuevos en segundos.
- **Soporte para Alias:** Los comandos pueden ejecutarse tanto por su nombre completo como por sus alias configurados.
- **Mensajería Inteligente:** Filtra mensajes propios y responde citando el mensaje original para mayor claridad.
- **Pruebas Automatizadas:** Suite de pruebas unitarias implementadas usando el test runner nativo de Node.js (`node:test`).

---

## 🛠️ Estructura del Proyecto

```text
├── src/
│   ├── index.js              # Punto de entrada principal
│   ├── config.js             # Configuración del bot (prefijos, nombres, etc.)
│   ├── connection.js         # Lógica de conexión, reconexión y QR
│   ├── messageHandler.js     # Procesamiento y enrutamiento de mensajes
│   └── commands/             # Directorio de comandos modulares
│       ├── ping.js           # Comando !ping (latencia)
│       ├── help.js           # Comando !help (menú interactivo)
│       ├── joke.js           # Comando !joke (chiste aleatorio)
│       └── info.js           # Comando !info (acerca del bot)
├── test/
│   └── bot.test.js           # Suite de pruebas unitarias
├── package.json              # Metadatos del proyecto y dependencias
└── .gitignore                # Ignora node_modules y archivos de sesión
```

---

## 📦 Requisitos Previos

- **Node.js** >= 20.0.0
- Un teléfono con la aplicación de WhatsApp instalada y conexión a internet para escanear el código QR.

---

## 📥 Instalación

1. Clona o descarga el repositorio en tu máquina local.
2. Instala las dependencias requeridas ejecutando:
   ```bash
   npm install
   ```

---

## 🚦 Uso

### 1. Iniciar el bot

Para arrancar el bot, ejecuta el siguiente comando:

```bash
npm start
```

### 2. Conectar tu cuenta de WhatsApp

1. Al iniciar el bot, se imprimirá un **código QR** en tu terminal.
2. Abre la aplicación de WhatsApp en tu teléfono.
3. Ve a **Ajustes** (o Configuración) > **Dispositivos vinculados** > **Vincular un dispositivo**.
4. Escanea el código QR impreso en la terminal.
5. ¡Listo! El bot mostrará un mensaje confirmando la conexión y estará listo para recibir comandos.

---

## 🤖 Comandos Disponibles

El bot utiliza el prefijo `!` por defecto. Los comandos incluidos listos para usar son:

- `!ping` (alias `!p`): Mide la velocidad de respuesta del bot y verifica su estado.
- `!help` (alias `!h`, `!ayuda`): Despliega un menú interactivo listando todos los comandos cargados de manera automática.
- `!joke` (alias `!chiste`): Responde con un chiste aleatorio y divertido.
- `!info` (alias `!bot`, `!about`): Muestra detalles informativos sobre la tecnología y arquitectura del bot.

---

## 🧪 Pruebas Unitarias

Para garantizar la estabilidad y la calidad del código, puedes correr las pruebas unitarias integradas utilizando el test runner nativo de Node.js:

```bash
npm test
```

---

## 🔧 Agregar Nuevos Comandos

Agregar comandos es extremadamente sencillo gracias al diseño modular:

1. Crea un nuevo archivo `.js` dentro del directorio `src/commands/` (por ejemplo, `hello.js`).
2. Exporta el objeto de comando siguiendo esta estructura:
   ```javascript
   export const hello = {
     name: 'hello',
     aliases: ['hola'],
     description: 'Saluda amigablemente.',
     async execute(sock, msg, args) {
       await sock.sendMessage(msg.key.remoteJid, { text: '¡Hola! ¿Cómo puedo ayudarte hoy? 👋' }, { quoted: msg });
     }
   };
   ```
3. Impórtalo y agrégalo al array de `commands` dentro de `src/messageHandler.js`:
   ```javascript
   import { hello } from './commands/hello.js';
   // ...
   export const commands = [ping, help, joke, info, hello];
   ```
4. ¡Eso es todo! El nuevo comando se cargará y listará automáticamente en el menú de `!help`.
