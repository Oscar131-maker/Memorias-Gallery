// Descarga real de archivos ya subidos (Data URL) usando un <a download>
// temporal -- funciona igual para fotos y videos, sin depender de un backend
// de object storage todavía.

import { extensionDesdeUrl, mediaUrl } from '../api/helpers';

/** Dispara la descarga de un único archivo (foto o video) ya subido. */
export function descargarArchivo(url: string, nombreBase: string): void {
  const enlace = document.createElement('a');
  enlace.href = mediaUrl(url);
  const ext = extensionDesdeUrl(url) ?? 'jpg';
  enlace.download = `${nombreBase}.${ext}`;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
}

/**
 * Dispara la descarga de varios archivos en secuencia. Los navegadores no
 * permiten "zipear" en el cliente sin una librería adicional, así que cada
 * foto/video se descarga como archivo individual, escalonados en el tiempo
 * para que el navegador no bloquee las descargas múltiples.
 */
export function descargarVarios(
  archivos: { url: string; nombreBase: string }[],
  onProgreso?: (completados: number, total: number) => void,
): void {
  archivos.forEach((archivo, i) => {
    setTimeout(() => {
      descargarArchivo(archivo.url, archivo.nombreBase);
      onProgreso?.(i + 1, archivos.length);
    }, i * 350);
  });
}
