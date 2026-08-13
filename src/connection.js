import makeWASocket, { DisconnectReason, useMultiFileAuthState } from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import qrcode from 'qrcode-terminal';
import pino from 'pino';
import { config } from './config.js';
import { handleMessage } from './messageHandler.js';

export async function connectToWhatsApp() {
  // Crear logger pino con el nivel especificado en config
  const logger = pino({ level: config.logLevel });

  // Cargar o crear el estado de autenticación multiarchivo
  const { state, saveCreds } = await useMultiFileAuthState(config.authFolder);

  // Inicializar la conexión socket con Baileys
  const sock = makeWASocket({
    auth: state,
    printQRInTerminal: false, // Desactivamos el QR por defecto para dibujarlo con qrcode-terminal
    logger,
    browser: [config.botName, 'Chrome', '1.0.0'],
  });

  // Escuchar actualizaciones de la conexión
  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;

    // Si hay un código QR disponible, lo imprimimos en la terminal
    if (qr) {
      console.log('\n--- ESCANEA ESTE CÓDIGO QR PARA CONECTAR EL BOT ---');
      qrcode.generate(qr, { small: true });
    }

    // Manejar el cambio de estado de la conexión
    if (connection === 'close') {
      const statusCode = (lastDisconnect?.error instanceof Boom)
        ? lastDisconnect.error.output?.statusCode
        : null;

      const shouldReconnect = statusCode !== DisconnectReason.loggedOut;

      console.log(`Conexión cerrada. Razón: ${lastDisconnect?.error || 'Desconocida'}. Reconectando: ${shouldReconnect}`);

      if (shouldReconnect) {
        // Volver a conectar en caso de pérdida de conexión
        setTimeout(() => {
          connectToWhatsApp();
        }, 3000);
      } else {
        console.log('Bot desconectado. Las credenciales fueron invalidadas o cerraste sesión.');
      }
    } else if (connection === 'open') {
      console.log(`\n==============================================`);
      console.log(`¡Bot de WhatsApp '${config.botName}' conectado con éxito!`);
      console.log(`==============================================\n`);
    }
  });

  // Guardar credenciales cada vez que se actualizan
  sock.ev.on('creds.update', saveCreds);

  // Escuchar mensajes entrantes
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    // Solo manejamos mensajes de tipo 'notify' (mensajes nuevos en tiempo real)
    if (type !== 'notify') return;

    for (const msg of messages) {
      try {
        await handleMessage(sock, msg);
      } catch (error) {
        console.error('Error al manejar el mensaje:', error);
      }
    }
  });

  return sock;
}
