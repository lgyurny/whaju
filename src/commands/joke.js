export const joke = {
  name: 'joke',
  aliases: ['chiste'],
  description: 'Muestra un chiste gracioso (o no tanto).',
  async execute(sock, msg, args) {
    const jokes = [
      "¿Qué le dice un jaguar a otro jaguar? - Jaguar you.",
      "¿Por qué los pájaros no usan Facebook? - Porque ya tienen Twitter.",
      "¿Qué hace una abeja en el gimnasio? - ¡Zum-ba!",
      "¿Cómo se despide un químico? - Ácido un placer.",
      "¿Cuál es el café más peligroso del mundo? - El ex-preso.",
      "¿Qué le dice una impresora a otra? - ¿Esa copia es tuya o es una impresión mía?",
      "¿Por qué el libro de matemáticas estaba triste? - Porque tenía demasiados problemas."
    ];

    const randomJoke = jokes[Math.floor(Math.random() * jokes.length)];

    await sock.sendMessage(msg.key.remoteJid, {
      text: `😂 *Chiste del día:*\n\n"${randomJoke}"`
    }, { quoted: msg });
  }
};
