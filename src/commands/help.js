import { config } from '../config.js';
import { commands } from '../messageHandler.js';

export const help = {
  name: 'help',
  aliases: ['h', 'ayuda'],
  description: 'Muestra la lista de comandos disponibles.',
  async execute(sock, msg, args) {
    let menu = `🤖 *MENÚ DE COMANDOS - ${config.botName.toUpperCase()}* 🤖\n\n`;
    menu += `Creado por: ${config.ownerName}\n`;
    menu += `Prefijo actual: \`${config.prefix}\`\n\n`;
    menu += `*Comandos disponibles:*\n\n`;

    // Recorrer los comandos registrados para construir el mensaje de ayuda
    const uniqueCommands = Array.from(new Map(commands.map(cmd => [cmd.name, cmd])).values());

    uniqueCommands.forEach(cmd => {
      const aliasesStr = cmd.aliases && cmd.aliases.length > 0
        ? ` (alias: ${cmd.aliases.map(a => config.prefix + a).join(', ')})`
        : '';
      menu += `• *${config.prefix}${cmd.name}*${aliasesStr}\n  _${cmd.description}_\n\n`;
    });

    menu += `_Usa estos comandos escribiendo el prefijo antes del nombre del comando (ej. ${config.prefix}ping)_`;

    await sock.sendMessage(msg.key.remoteJid, { text: menu }, { quoted: msg });
  }
};
