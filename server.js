const http = require('http');
const WebSocket = require('ws');
const midi = require('@julusian/midi');
const os = require('os');
const fs = require('fs');
const path = require('path');

// Create MIDI output
const output = new midi.Output();

// List available MIDI ports
console.log('\n=== Portas MIDI disponíveis ===');
const portCount = output.getPortCount();
if (portCount === 0) {
  console.log('Nenhuma porta MIDI encontrada. Abra o loopMIDI primeiro!');
} else {
  for (let i = 0; i < portCount; i++) {
    console.log(`[${i}] ${output.getPortName(i)}`);
  }
}

// Find loopMIDI port
let targetPort = -1;
for (let i = 0; i < portCount; i++) {
  const name = output.getPortName(i).toLowerCase();
  if (name.includes('loopmidi') || name.includes('loop')) {
    targetPort = i;
    break;
  }
}

if (targetPort === -1 && portCount > 0) {
  targetPort = 0;
}

if (targetPort >= 0) {
  output.openPort(targetPort);
  console.log(`\n✓ Conectado em: ${output.getPortName(targetPort)}`);
} else {
  console.log('\n✗ Nenhuma porta MIDI disponível. Abra o loopMIDI e reinicie o servidor.');
}

function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

const PORT = 3000;
const IP = getLocalIP();

// HTTP server — serve o controller.html
const server = http.createServer((req, res) => {
  const filePath = path.join(__dirname, 'controller.html');
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('controller.html não encontrado na mesma pasta.');
      return;
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(data);
  });
});

// WebSocket server
const wss = new WebSocket.Server({ server });

wss.on('connection', (ws, req) => {
  const clientIP = req.socket.remoteAddress;
  console.log(`\n📱 Celular conectado: ${clientIP}`);

  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(data);
      if (msg.type === 'cc' && targetPort >= 0) {
        const { channel = 0, cc, value } = msg;
        output.sendMessage([0xB0 | (channel & 0x0F), cc & 0x7F, value & 0x7F]);
      }
    } catch (e) {}
  });

  ws.on('close', () => {
    console.log(`📱 Celular desconectado: ${clientIP}`);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n=================================`);
  console.log(`✓ Servidor rodando!`);
  console.log(`\nNo celular (mesmo Wi-Fi), abra o navegador e acesse:`);
  console.log(`  http://${IP}:${PORT}`);
  console.log(`=================================\n`);
});

process.on('exit', () => {
  output.closePort();
});
