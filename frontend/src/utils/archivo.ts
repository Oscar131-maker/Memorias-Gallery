// Convierte archivos subidos por el estudio (File) en Data URLs para poder
// mostrarlos de verdad en la galería y que persistan en localStorage entre
// recargas -- a diferencia de URL.createObjectURL(), que se invalida al
// recargar la página.

/** Lee un File y devuelve su contenido como Data URL (base64). */
export function archivoADataUrl(archivo: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onload = () => resolve(lector.result as string);
    lector.onerror = () => reject(lector.error);
    lector.readAsDataURL(archivo);
  });
}

/** Calcula el aspecto (ancho / alto) real de una imagen a partir de su URL. */
export function aspectoDeImagen(url: string): Promise<number> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1);
    img.onerror = () => resolve(1);
    img.src = url;
  });
}
