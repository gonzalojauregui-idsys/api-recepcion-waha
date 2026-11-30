require('dotenv').config();

const express = require('express');
const { createServer } = require('node:http');
const configurarWebSocket = require('./websocket');
const crearRutas = require('./routes');
const path = require('node:path');

const app = express();
const port = process.env.PORT || 8080;
const server = createServer(app);
const wss = configurarWebSocket(server);

app.use(express.json({ limit: '16kb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(crearRutas(wss));

server.listen(port, '0.0.0.0', () => {
    console.log(
        `Servidor corriendo en http://localhost:${port}`
    );
});