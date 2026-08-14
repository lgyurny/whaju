# WhatsApp Bot con Baileys para Node.js

Un bot de WhatsApp completamente funcional, modular, escalable y moderno construido con la librería **Baileys** (`@whiskeysockets/baileys`) en Node.js usando **ES Modules (ESM)**.

## 🚀 Características

- **Modularidad:** Estructura limpia y desacoplada de comandos, configuración y lógica de conexión.
- **Detección Automática de Comandos (Carga Dinámica):** ¡Ya no tienes que registrar tus comandos manualmente! El sistema lee el directorio `src/commands` al iniciar y carga de forma dinámica cualquier comando que coloques allí automáticamente.
- **Doble Método de Conexión (Menú Interactivo):** Permite elegir en la terminal al iniciar si deseas conectar mediante un **Código QR** o mediante un **Código de Vinculación (Pairing Code)** de 8 dígitos sin usar cámara.
- **Auto-reconexión:** Sistema inteligente de reconexión automática si el socket se cierra de manera inesperada.
- **Guardado de Sesión:** Guarda el estado de autenticación en una carpeta local (`auth_info_baileys`) para evitar escanear el QR o reintroducir el código en cada inicio.
- **Soporte para Alias:** Los comandos pueden ejecutarse tanto por su nombre completo como por sus alias configurados.
- **Mensajería Inteligente:** Filtra mensajes propios y responde citando el mensaje original para mayor claridad.
- **Pruebas Automatizadas:** Suite de pruebas unitarias implementadas usando el test runner nativo de Node.js (`node:test`).

---

## 🛠️ Estructura del Proyecto

```text
├── src/
│   ├── index.js              # Punto de entrada principal
│   ├── config.js             # Configuración del bot (prefijos, nombres, etc.)
│   ├── connection.js         # Lógica de conexión, menú de vinculación (QR/Pairing Code)
│   ├── messageHandler.js     # Procesamiento y enrutamiento dinámico de mensajes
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
- Un teléfono con la aplicación de WhatsApp instalada y conexión a internet.

---

## 📥 Instalación

1. Clona o descarga el repositorio en tu máquina local.
2. Instala las dependencias requeridas ejecutando:
   ```bash
   npm install
   ```

---

## 🚦 Uso y Vinculación

### 1. Iniciar el bot

Para arrancar el bot, ejecuta el siguiente comando:

```bash
npm start
```

### 2. Elegir el método de conexión

Si el bot no tiene credenciales guardadas, la terminal mostrará de manera interactiva el siguiente menú:

```text
==============================================
   MÉTODO DE CONEXIÓN A WHATSAPP
==============================================
1. Escanear Código QR (Recomendado)
2. Conectar mediante Código de Vinculación (Pairing Code)
==============================================
Seleccione una opción (1 o 2):
```

---

#### **Opción 1: Vincular mediante Código QR**
1. Selecciona la opción `1`.
2. Se imprimirá un **código QR** en tu terminal.
3. Abre la aplicación de WhatsApp en tu teléfono.
4. Ve a **Ajustes / Configuración** > **Dispositivos vinculados** > **Vincular un dispositivo**.
5. Escanea el código QR impreso en la terminal.
6. ¡Listo! El bot se conectará.

---

#### **Opción 2: Vincular mediante Código de Vinculación (Pairing Code)**
*Ideal para servidores VPS, entornos headless sin interfaz o teléfonos con cámara rota.*

1. Selecciona la opción `2`.
2. La terminal te solicitará ingresar tu número de teléfono:
   ```text
   Por favor ingrese su número de teléfono de WhatsApp
   (Incluya código de país, solo números, sin espacios ni símbolos, ej: 34600000000 o 5215500000000):
   ```
3. Introduce el número. En consola se generará y mostrará un código alfanumérico de 8 caracteres separado por un guión:
   ```text
   🔑 TU CÓDIGO DE VINCULACIÓN ES: ABCD-EFGH
   ```
4. Abre WhatsApp en tu teléfono.
5. Ve a **Dispositivos vinculados** > **Vincular un dispositivo**.
6. En lugar de escanear la cámara, toca en la parte inferior donde dice: **"Vincular con el número de teléfono en su lugar"** (o "Link with phone number instead").
7. Introduce el código de 8 caracteres que se mostró en tu terminal.
8. ¡Listo! El bot se vinculará de manera segura.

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

¡Gracias al nuevo sistema de carga automática, agregar comandos es increíblemente sencillo!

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
3. **¡Eso es todo!** No necesitas tocar ningún otro archivo. Al arrancar el bot, el archivo se detectará, se importará automáticamente y se incluirá en el menú de `!help` de inmediato.
