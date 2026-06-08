import { PackageX, Search, ShoppingCart, AlertTriangle, Fish, ImageOff } from 'lucide-react';

const iconMap = {
  cart: ShoppingCart,
  search: Search,
  package: PackageX,
  alert: AlertTriangle,
  fish: Fish,
  image: ImageOff,
};

export default function EmptyState({ icon = 'search', title, description, action }) {
  const Icon = iconMap[icon] || Search;
  return (
    <div className="empty-state">
      <div className="empty-state__icon">
        <Icon size={48} strokeWidth={1.5} />
      </div>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {action && <div className="empty-state__action">{action}</div>}
    </div>
  );
}
