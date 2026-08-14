import makeWASocket, { DisconnectReason, useMultiFileAuthState } from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import qrcode from 'qrcode-terminal';
import pino from 'pino';
import readline from 'readline';
import { config } from './config.js';
import { handleMessage } from './messageHandler.js';

// Función helper para solicitar información en la terminal de forma asíncrona
export function askQuestion(query) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(query, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

export async function connectToWhatsApp() {
  // Crear logger pino con el nivel especificado en config
  const logger = pino({ level: config.logLevel });

  // Cargar o crear el estado de autenticación multiarchivo
  const { state, saveCreds } = await useMultiFileAuthState(config.authFolder);

  let usePairingCode = false;

  // Si no está registrado en el sistema de autenticación de Baileys, preguntar por el método preferido
  if (!state.creds || !state.creds.registered) {
    console.log('\n==============================================');
    console.log('   MÉTODO DE CONEXIÓN A WHATSAPP');
    console.log('==============================================');
    console.log('1. Escanear Código QR (Recomendado)');
    console.log('2. Conectar mediante Código de Vinculación (Pairing Code)');
    console.log('==============================================');

    const option = await askQuestion('Seleccione una opción (1 o 2): ');
    if (option === '2') {
      usePairingCode = true;
    }
  }

  // Inicializar la conexión socket con Baileys
  const sock = makeWASocket({
    auth: state,
    printQRInTerminal: false, // Desactivamos el QR por defecto para dibujarlo de forma controlada o usar Pairing Code
    logger,
    browser: [config.botName, 'Chrome', '1.0.0'],
  });

  // Escuchar actualizaciones de la conexión
  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;

    // Si elegimos usar QR y hay un código QR disponible, lo imprimimos en la terminal
    if (qr && !usePairingCode) {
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

  // Si el usuario eligió Pairing Code y la cuenta no está registrada, solicitar el número de teléfono
  if (usePairingCode && (!sock.authState.creds || !sock.authState.creds.registered)) {
    let phoneNumber = '';
    while (!phoneNumber) {
      phoneNumber = await askQuestion('\nPor favor ingrese su número de teléfono de WhatsApp\n(Incluya código de país, solo números, sin espacios ni símbolos, ej: 34600000000 o 5215500000000):\n');
      phoneNumber = phoneNumber.replace(/[^0-9]/g, '');
      if (!phoneNumber) {
        console.log('❌ El número de teléfono ingresado no es válido. Inténtelo de nuevo.');
      }
    }

    try {
      // Solicitar el código de vinculación de 8 caracteres
      const code = await sock.requestPairingCode(phoneNumber);
      const formattedCode = code?.match(/.{1,4}/g)?.join('-') || code;

      console.log(`\n🔑 TU CÓDIGO DE VINCULACIÓN ES: ${formattedCode}`);
      console.log('----------------------------------------------');
      console.log('Instrucciones para vincular:');
      console.log('1. Abre WhatsApp en tu teléfono.');
      console.log('2. Ve a Dispositivos vinculados > Vincular un dispositivo.');
      console.log('3. Selecciona "Vincular con el número de teléfono en su lugar".');
      console.log('4. Introduce el código mostrado arriba.\n');
    } catch (err) {
      console.error('Error al generar el código de vinculación:', err);
    }
  }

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
