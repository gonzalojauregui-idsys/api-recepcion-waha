export function ButtonMenu({ titulo, descripcion, icono, onClick, href, className }) {
  const item = document.createElement(href ? 'a' : 'button');
  item.className = 'button-menu';
  if (className) item.className += ` ${className}`;

  if (href) {
    item.href = href;
  } else {
    item.type = 'button';
  }
  if (onClick) item.addEventListener('click', onClick);

  const icon = document.createElement('span');
  icon.className = 'button-menu__icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.append(icono);

  const text = document.createElement('span');
  text.className = 'button-menu__text';

  const title = document.createElement('span');
  title.className = 'button-menu__title';
  title.textContent = titulo;

  const description = document.createElement('span');
  description.className = 'button-menu__description';
  description.textContent = descripcion;

  text.append(title, description);
  item.append(icon, text);
  return item;
}
