import { config } from '../config.js';

export const info = {
  name: 'info',
  aliases: ['bot', 'about'],
  description: 'Muestra información sobre el bot.',
  async execute(sock, msg, args) {
    const infoText = `ℹ️ *INFORMACIÓN DEL BOT*\n\n` +
      `• *Nombre del Bot:* ${config.botName}\n` +
      `• *Desarrollador:* ${config.ownerName}\n` +
      `• *Librería:* @whiskeysockets/baileys\n` +
      `• *Entorno:* Node.js (ES Module)\n` +
      `• *Función:* Un bot modular, rápido y eficiente que responde a comandos interactivos en tus chats.\n\n` +
      `¡Escribe *${config.prefix}help* para ver lo que puedo hacer!`;

    await sock.sendMessage(msg.key.remoteJid, { text: infoText }, { quoted: msg });
  }
};
