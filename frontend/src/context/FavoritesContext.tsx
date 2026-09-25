import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

interface FavoritesContextValue {
  favoritos: Set<string>;
  esFavorita: (id: string) => boolean;
  alternarFavorita: (id: string) => void;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favoritos, setFavoritos] = useState<Set<string>>(new Set());

  const alternarFavorita = (id: string) => {
    setFavoritos((prev) => {
      const siguiente = new Set(prev);
      if (siguiente.has(id)) {
        siguiente.delete(id);
      } else {
        siguiente.add(id);
      }
      return siguiente;
    });
  };

  const value = useMemo(
    () => ({
      favoritos,
      esFavorita: (id: string) => favoritos.has(id),
      alternarFavorita,
    }),
    [favoritos],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites debe usarse dentro de FavoritesProvider');
  return ctx;
}
