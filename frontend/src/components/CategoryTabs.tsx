import './CategoryTabs.css';

export interface Tab {
  id: string;
  nombre: string;
  contador: number;
}

interface CategoryTabsProps {
  tabs: Tab[];
  activo: string;
  onChange: (id: string) => void;
}

export default function CategoryTabs({ tabs, activo, onChange }: CategoryTabsProps) {
  return (
    <div className="category-tabs" role="tablist" aria-label="Categorías de la galería">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          id={`tab-${tab.id}`}
          className={`category-tabs__item ${activo === tab.id ? 'is-active' : ''}`}
          onClick={() => onChange(tab.id)}
          aria-selected={activo === tab.id}
          aria-controls={`panel-${tab.id}`}
          tabIndex={activo === tab.id ? 0 : -1}
        >
          <span className="category-tabs__label">{tab.nombre}</span>
          <span className="category-tabs__count">{String(tab.contador).padStart(2, '0')}</span>
        </button>
      ))}
    </div>
  );
}
