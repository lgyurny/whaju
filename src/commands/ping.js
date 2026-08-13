import { config } from '../config.js';

export const ping = {
  name: 'ping',
  aliases: ['p'],
  description: 'Comprueba el estado del bot.',
  async execute(sock, msg, args) {
    const start = Date.now();

    // Primero enviamos un mensaje de carga
    const response = await sock.sendMessage(msg.key.remoteJid, { text: 'Calculando latencia...' }, { quoted: msg });
    const end = Date.now();

    // Editamos o enviamos un nuevo mensaje con la latencia aproximada
    await sock.sendMessage(msg.key.remoteJid, {
      text: `🏓 ¡Pong!\n\n• *Latencia:* ~${end - start}ms\n• *Estado del Bot:* Activo 🟢`
    }, { quoted: msg });
  }
};
