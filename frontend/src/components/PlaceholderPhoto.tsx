import './PlaceholderPhoto.css';
import type { Tono } from '../data/mockGallery';

// No hay fotos reales del cliente todavía: en su lugar, cada tarjeta se
// representa como luz de bokeh fuera de foco -- velas, luces de recepción,
// cielo nocturno -- el mismo vocabulario visual de una boda, generado por
// tono de categoría en vez de fotografías falsas.

const PALETAS: Record<Tono, string[]> = {
  vela: ['#f2c879', '#c79a56', '#7a4f2a', '#2a1d12'],
  vino: ['#d98b83', '#b4635a', '#5c2a29', '#1f1213'],
  noche: ['#8fa3c9', '#4c5a86', '#232c4a', '#12141f'],
};

function pseudoRandom(seed: number, salt: number) {
  const x = Math.sin(seed * 999 + salt * 57.13) * 10000;
  return x - Math.floor(x);
}

interface PlaceholderPhotoProps {
  seed: number;
  tono: Tono;
  className?: string;
}

export default function PlaceholderPhoto({ seed, tono, className }: PlaceholderPhotoProps) {
  const paleta = PALETAS[tono];
  const blobs = Array.from({ length: 4 }).map((_, i) => {
    const x = Math.round(pseudoRandom(seed, i + 1) * 100);
    const y = Math.round(pseudoRandom(seed, i + 11) * 100);
    const size = Math.round(30 + pseudoRandom(seed, i + 21) * 55);
    const color = paleta[i % paleta.length];
    return `radial-gradient(circle at ${x}% ${y}%, ${color}${i === 0 ? 'ff' : 'b3'} 0%, transparent ${size}%)`;
  });

  const style = {
    backgroundColor: paleta[3],
    backgroundImage: blobs.join(', '),
  };

  return <div className={`placeholder-photo ${className ?? ''}`} style={style} aria-hidden="true" />;
}
