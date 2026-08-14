import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { config } from './config.js';

// Registro de comandos en memoria
export const commands = [];

// Función para cargar los comandos dinámicamente del directorio commands
export async function loadCommands() {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const commandsDir = path.join(__dirname, 'commands');

  // Limpiar comandos si ya existen para evitar duplicados en recargas
  commands.length = 0;

  try {
    const files = fs.readdirSync(commandsDir).filter(file => file.endsWith('.js'));

    for (const file of files) {
      const filePath = pathToFileURL(path.join(commandsDir, file)).href;
      const module = await import(filePath);

      // Buscar objetos de comandos válidos exportados en el módulo
      for (const key of Object.keys(module)) {
        const cmd = module[key];
        if (cmd && cmd.name && typeof cmd.execute === 'function') {
          commands.push(cmd);
        }
      }
    }

    console.log(`[Commands] Cargados con éxito ${commands.length} comandos del directorio.`);
  } catch (err) {
    console.error('Error al cargar los comandos dinámicamente:', err);
    throw err;
  }
}

// Función para extraer texto de un mensaje de Baileys de forma segura
export function extractText(msg) {
  if (!msg.message) return '';

  // Extraer texto de diferentes tipos de mensajes (conversación simple, mensaje extendido, etc.)
  const conversation = msg.message.conversation;
  const extendedText = msg.message.extendedTextMessage?.text;
  const imageText = msg.message.imageMessage?.caption;
  const videoText = msg.message.videoMessage?.caption;

  return conversation || extendedText || imageText || videoText || '';
}

// Función principal para manejar los mensajes de WhatsApp
export async function handleMessage(sock, msg) {
  // Ignorar si el mensaje no tiene contenido o si fue enviado por el propio bot
  if (!msg.message || msg.key.fromMe) return;

  const text = extractText(msg).trim();

  // Comprobar si el mensaje empieza con el prefijo configurado
  if (!text.startsWith(config.prefix)) return;

  // Separar el comando de los argumentos
  const args = text.slice(config.prefix.length).trim().split(/ +/);
  const commandName = args.shift().toLowerCase();

  // Buscar el comando por su nombre o alias
  const command = commands.find(cmd =>
    cmd.name === commandName || (cmd.aliases && cmd.aliases.includes(commandName))
  );

  // Si no se encuentra el comando, ignoramos
  if (!command) return;

  try {
    // Ejecutar el comando pasándole la instancia del socket, el mensaje y los argumentos
    await command.execute(sock, msg, args);
  } catch (error) {
    console.error(`Error al ejecutar el comando ${commandName}:`, error);
    try {
      await sock.sendMessage(msg.key.remoteJid, {
        text: `❌ Ocurrió un error al ejecutar el comando *${config.prefix}${commandName}*.`
      }, { quoted: msg });
    } catch (sendError) {
      console.error('Error al enviar mensaje de error:', sendError);
    }
  }
}
