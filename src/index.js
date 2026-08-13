import { connectToWhatsApp } from './connection.js';

console.log('Iniciando el bot de WhatsApp con Baileys...');

connectToWhatsApp()
  .catch((err) => {
    console.error('Error fatal al iniciar el bot:', err);
    process.exit(1);
  });
