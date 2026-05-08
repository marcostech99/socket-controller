# MIDI WebSocket Server

Servidor que recebe comandos MIDI do celular via WebSocket e envia pro loopMIDI → Ableton.

## Requisitos

- Node.js instalado no PC (https://nodejs.org)
- loopMIDI aberto com pelo menos uma porta criada
- PC e celular na mesma rede Wi-Fi

## Instalação (só na primeira vez)

1. Abra o terminal/cmd nessa pasta
2. Execute:
   ```
   npm install
   ```

## Como usar

### PC
1. Abra o loopMIDI e deixe rodando
2. No terminal, execute:
   ```
   npm start
   ```
3. Anote o IP que aparecer (ex: 192.168.1.105)

### Celular
1. Abra o arquivo `controller.html` no navegador do celular
   - OU hospede ele em algum lugar e acesse pela URL
2. Digite o IP do PC e clique em Conectar
3. Use normalmente!

## Observações

- PC e celular precisam estar no mesmo Wi-Fi
- O Ableton precisa ter o loopMIDI Port ativo em Preferences → MIDI → Input Ports
