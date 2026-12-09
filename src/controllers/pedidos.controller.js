const { randomUUID } = require('node:crypto');
const redis = require('../redis');

const SIETE_DIAS_MS = 7 * 24 * 60 * 60 * 1000;

async function crearPedido(req, res) {
    const { descripcion, empresa, responsable, fechaPrevista } = req.body ?? {};

    if (typeof descripcion !== 'string' || !descripcion.trim()) {
        return res.status(400).json({ error: 'Ingresá qué va a llegar.' });
    }

    if (typeof empresa !== 'string' || !empresa.trim()) {
        return res.status(400).json({ error: 'Ingresá el destinatario.' });
    }
    if (typeof responsable !== 'string' || !responsable.trim()) {
        return res.status(400).json({ error: 'Ingresá el responsable.' });
    }

    if (typeof fechaPrevista !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fechaPrevista)) {
        return res.status(400).json({ error: 'Usá el formato AAAA-MM-DD.' });
    }

    const fecha = new Date(`${fechaPrevista}T00:00:00-03:00`);

    if (Number.isNaN(fecha.getTime()) || fecha.toISOString().slice(0, 10) !== fechaPrevista) {
        return res.status(400).json({ error: 'Ingresá una fecha válida.' });
    }

    const vencimientoMs = fecha.getTime() + SIETE_DIAS_MS;

    if (vencimientoMs <= Date.now()) {
        return res.status(400).json({ error: 'El pedido ya estaría vencido.' });
    }

    const pedido = {
        id: randomUUID(),
        descripcion: descripcion.trim(),
        empresa: empresa.trim(),
        responsable: responsable.trim(),
        fechaPrevista,
        venceEn: new Date(vencimientoMs).toISOString(),
    };

    try {
        await redis.sendCommand([
            'SET',
            `pedidos:${pedido.id}`,
            JSON.stringify(pedido),
            'EXAT',
            String(Math.floor(vencimientoMs / 1000)),
        ]);

        return res.status(201).json(pedido);
    } catch (error) {
        console.error('Error al guardar el pedido:', error.message);
        return res.status(503).json({ error: 'No se pudo guardar el pedido.' });
    }
}

async function listarPedidos(req, res) {
    try {
        const pedidosPorId = new Map();

        for await (const claves of redis.scanIterator({ MATCH: 'pedidos:*' })) {
            if (claves.length === 0) continue;

            const valores = await redis.mGet(claves);

            for (const valor of valores) {
                // El pedido puede vencer entre el escaneo y la lectura.
                if (valor === null) continue;

                const pedido = JSON.parse(valor);
                pedidosPorId.set(pedido.id, pedido);
            }
        }

        const pedidos = [...pedidosPorId.values()].sort((a, b) =>
            a.fechaPrevista.localeCompare(b.fechaPrevista)
        );

        return res.json(pedidos);
    } catch (error) {
        console.error('Error al listar pedidos:', error.message);
        return res.status(503).json({ error: 'No se pudieron consultar los pedidos.' });
    }
}

module.exports = { crearPedido, listarPedidos };
