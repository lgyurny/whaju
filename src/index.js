import { loadCommands } from './messageHandler.js';
import { connectToWhatsApp } from './connection.js';

console.log('Iniciando el bot de WhatsApp con Baileys...');

async function start() {
  // Cargar comandos de forma dinámica antes de arrancar el bot
  await loadCommands();

  // Establecer conexión a WhatsApp
  await connectToWhatsApp();
}

start().catch((err) => {
  console.error('Error fatal al iniciar el bot:', err);
  process.exit(1);
});
