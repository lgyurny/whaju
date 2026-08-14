import { test, before } from 'node:test';
import assert from 'node:assert';
import readline from 'readline';
import { extractText, handleMessage, commands, loadCommands } from '../src/messageHandler.js';
import { askQuestion } from '../src/connection.js';
import { config } from '../src/config.js';

// Cargar los comandos dinámicamente antes de comenzar las pruebas
before(async () => {
  await loadCommands();
});

test('extractText should extract message content properly', () => {
  const msg1 = {
    message: {
      conversation: 'Hola'
    }
  };
  assert.strictEqual(extractText(msg1), 'Hola');

  const msg2 = {
    message: {
      extendedTextMessage: {
        text: '¡Mundo!'
      }
    }
  };
  assert.strictEqual(extractText(msg2), '¡Mundo!');

  const msg3 = {
    message: {
      imageMessage: {
        caption: 'Una foto'
      }
    }
  };
  assert.strictEqual(extractText(msg3), 'Una foto');

  const msg4 = {
    message: {
      videoMessage: {
        caption: 'Un video'
      }
    }
  };
  assert.strictEqual(extractText(msg4), 'Un video');

  const emptyMsg = {
    message: {}
  };
  assert.strictEqual(extractText(emptyMsg), '');
});

test('handleMessage should ignore self messages', async () => {
  let executed = false;
  const mockSock = {};
  const mockMsg = {
    key: { fromMe: true, remoteJid: '12345@s.whatsapp.net' },
    message: { conversation: `${config.prefix}ping` }
  };

  const pingCmd = commands.find(c => c.name === 'ping');
  assert.ok(pingCmd, 'Ping command should be dynamically loaded');

  // Temporarily replace ping command execute to check if it gets run
  const originalExecute = pingCmd.execute;
  pingCmd.execute = async () => {
    executed = true;
  };

  await handleMessage(mockSock, mockMsg);

  // Restore original
  pingCmd.execute = originalExecute;

  assert.strictEqual(executed, false, 'Should not execute commands for self messages');
});

test('handleMessage should route command and execute it', async () => {
  let executedArgs = null;
  const mockSock = {
    sendMessage: async (jid, content, options) => {
      return { key: { id: 'test' } };
    }
  };
  const mockMsg = {
    key: { fromMe: false, remoteJid: '12345@s.whatsapp.net' },
    message: { conversation: `${config.prefix}ping arg1 arg2` }
  };

  const pingCmd = commands.find(c => c.name === 'ping');
  assert.ok(pingCmd, 'Ping command should be dynamically loaded');

  const originalExecute = pingCmd.execute;
  pingCmd.execute = async (sock, msg, args) => {
    executedArgs = args;
  };

  await handleMessage(mockSock, mockMsg);

  // Restore original
  pingCmd.execute = originalExecute;

  assert.deepStrictEqual(executedArgs, ['arg1', 'arg2'], 'Command should execute with proper arguments');
});

test('handleMessage should support command aliases', async () => {
  let executed = false;
  const mockSock = {
    sendMessage: async () => ({})
  };
  const mockMsg = {
    key: { fromMe: false, remoteJid: '12345@s.whatsapp.net' },
    message: { conversation: `${config.prefix}p` } // alias for ping
  };

  const pingCmd = commands.find(c => c.name === 'ping');
  assert.ok(pingCmd, 'Ping command should be dynamically loaded');

  const originalExecute = pingCmd.execute;
  pingCmd.execute = async () => {
    executed = true;
  };

  await handleMessage(mockSock, mockMsg);

  // Restore original
  pingCmd.execute = originalExecute;

  assert.strictEqual(executed, true, 'Command alias should be resolved and executed');
});

test('askQuestion should prompt using readline and return trimmed answer', async () => {
  const originalCreateInterface = readline.createInterface;
  let closed = false;
  let questionAsked = '';

  readline.createInterface = () => {
    return {
      question: (query, callback) => {
        questionAsked = query;
        callback('  test-response  ');
      },
      close: () => {
        closed = true;
      }
    };
  };

  const response = await askQuestion('some question?');

  // Restore original
  readline.createInterface = originalCreateInterface;

  assert.strictEqual(response, 'test-response');
  assert.strictEqual(questionAsked, 'some question?');
  assert.strictEqual(closed, true);
});
