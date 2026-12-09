const { Router } = require('express');
const {enviarAviso, enviarGrupos} = require('../controllers/avisos.controller');
const crearControladorWebhook = require('../controllers/webhook.controller');
const { crearPedido, listarPedidos } = require('../controllers/pedidos.controller');

module.exports = function crearRutas(wss) {
    const router = Router();
    router.post('/avisos', enviarAviso);
    router.post('/grupos', enviarGrupos);
    router.post('/webhook', crearControladorWebhook(wss));
    router.post('/pedidos', crearPedido);
    router.get('/pedidos', listarPedidos);
    return router;
};
