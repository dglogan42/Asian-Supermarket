import { Link, useLocation } from "react-router-dom";
import { useCartStore } from "@/stores/cartStore";

export function Header() {
  const location = useLocation();
  const itemCount = useCartStore((s) => s.items.reduce((n, i) => n + i.quantity, 0));

  const nav = [
    { to: "/", label: "Find Stores" },
    { to: "/products", label: "Products" },
    { to: "/shopping-list", label: "Shopping List" },
    { to: "/orders", label: "Orders" },
    { to: "/cart", label: `Cart${itemCount ? ` (${itemCount})` : ""}` },
  ];

  return (
    <header className="app-header">
      <Link to="/" className="logo">
        <span className="logo-icon">🏮</span>
        <div>
          <strong>Asian Market Finder</strong>
          <small>亞洲超市 · 아시아 마트 · アジア市場</small>
        </div>
      </Link>
      <nav>
        {nav.map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            className={location.pathname === to ? "active" : ""}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}