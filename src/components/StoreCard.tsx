import type { Store } from "@/types";
import { CUISINE_LABELS } from "@/types";

interface Props {
  store: Store;
  selected: boolean;
  onSelect: () => void;
}

export function StoreCard({ store, selected, onSelect }: Props) {
  return (
    <article
      className={`store-card ${selected ? "selected" : ""}`}
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onSelect()}
    >
      <div className="store-card-header">
        <div>
          <h3>{store.name}</h3>
          <p className="native-name">{store.nameNative}</p>
        </div>
        <span className="rating">★ {store.rating.toFixed(1)}</span>
      </div>
      <p className="store-address">
        {store.address}, {store.suburb}, {store.city}
      </p>
      <p className="store-hours">{store.hours}</p>
      <div className="store-tags">
        {store.cuisines.map((c) => (
          <span key={c} className={`tag tag-${c}`}>
            {CUISINE_LABELS[c]}
          </span>
        ))}
      </div>
      <div className="store-actions">
        <a
          href={store.directionsUrl}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
        >
          Directions
        </a>
        {store.hungryPandaUrl && (
          <a
            href={store.hungryPandaUrl}
            target="_blank"
            rel="noreferrer"
            className="hp-link"
            onClick={(e) => e.stopPropagation()}
          >
            🐼 Hungry Panda
          </a>
        )}
      </div>
    </article>
  );
}