import { ButtonMenu } from './components/ButtonMenu.js';

document.querySelector('#reception-menu').append(
  ButtonMenu({
    titulo: 'Avisos',
    descripcion: 'Avisá por WhatsApp a un contacto desde recepción.',
    icono: '🔔',
    href: './avisos.html',
  }),
  ButtonMenu({
    titulo: 'Anticipos',
    descripcion: 'Registrá un pedido que esperás recibir.',
    icono: '📦',
    href: './anticipos.html',
  }),
);
