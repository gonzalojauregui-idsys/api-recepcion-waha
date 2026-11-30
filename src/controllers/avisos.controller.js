const axios = require('axios');

const baseUrl = process.env.WAHA_URL?.trim().replace(/\/+$/, '');
const apiKey = process.env.WAHA_API_KEY;
const session = process.env.WAHA_SESSION || 'recepcion-ids';

async function enviarGrupos(req, res) {
    const { grupos, mensaje } = req.body ?? {};

    if (!Array.isArray(grupos) || grupos.length === 0 || typeof mensaje !== 'string' || !mensaje.trim()) {
        return res.status(400).json({
            error: 'Enviá al menos un telefono y un mensaje válido',
        });
    }
    if (!baseUrl || !apiKey) {
        return res.status(500).json({
            error: 'Falta configurar WAHA_URL o WAHA_API_KEY',
        });
    }
    for (const numero of grupos) {

        if (!validarNumero(numero)) {
            return res.status(400).json({
                error: `Número inválido: ${numero}`,
            });
        }
        envioMensaje(numero, mensaje)
            .then(() => {
                res.json({ success: true });
            })
            .catch((error) => {
                res.status(500).json({
                    error: error.message,
                });
            });
    }
}

const validarNumero = (numero) => {
    const telefono = typeof numero === 'string'
        ? numero.trim().replace(/^\+/, '').replace(/[\s()-]/g, '')
        : '';

    if (!telefono) {
        return false;
    }
    if (telefono.length < 8 || telefono.length > 15) {
        return false;
    }
    if (!/^[1-9]\d{7,14}$/.test(telefono)) {
        return false;
    }
    return true;
}
const envioMensaje = async (numero, mensaje) => {
    try {
        const url = baseUrl.endsWith('/api/sendText')
            ? baseUrl
            : `${baseUrl}/api/sendText`;

        await axios.post(
            url,
            {
                session,
                chatId: `${numero}@c.us`,
                text: mensaje.trim(),
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                    'X-Api-Key': apiKey,
                },
                timeout: 15000,
            }
        );
    } catch (error) {
        const timeout =
            error.code === 'ECONNABORTED' ||
            error.code === 'ETIMEDOUT';

        console.error('Error al llamar a WAHA', {
            codigo: error.code,
            status: error.response?.status,
        });

        throw new Error(timeout
            ? 'No se pudo confirmar el envío a tiempo'
            : 'No se pudo enviar el mensaje mediante WAHA');
    }
}

async function enviarAviso(req, res) {
    const { numero, mensaje } = req.body ?? {};

    if (!validarNumero(numero)) {
        return res.status(400).json({
            error: `Número inválido: ${numero}`,
        });
    }

    if (!baseUrl || !apiKey) {
        return res.status(500).json({
            error: 'Falta configurar WAHA_URL o WAHA_API_KEY',
        });
    }

    envioMensaje(numero, mensaje)
        .then(() => {
            res.json({ success: true });
        })
        .catch((error) => {
            res.status(500).json({
                error: error.message,
            });
        });
}

module.exports = { enviarAviso , enviarGrupos };
