import { useSupplierDashboard } from '../hooks/useSupplierDashboard';
import { dashboardStyles as styles } from './Dashboard.styles';

export function Dashboard() {
  const { productCount, skuCount, categoryCount } = useSupplierDashboard();

  return (
    <div style={styles.container}>
      <div style={styles.headerSection}>
        <h1 style={styles.title}>Supplier Portal Dashboard</h1>
        <p style={styles.subtitle}>
          Manage your products, variant specifications, packings, and monitor catalogue listings.
        </p>
      </div>

      <div style={styles.grid}>
        <div style={styles.card('#2563eb')}>
          <div style={styles.cardLabel}>Total Products</div>
          <div style={styles.cardValue}>{productCount}</div>
          <div style={styles.cardDesc}>Across all categories</div>
        </div>

        <div style={styles.card('#10b981')}>
          <div style={styles.cardLabel}>Active SKUs</div>
          <div style={styles.cardValue}>{skuCount}</div>
          <div style={styles.cardDesc}>Currently visible in marketplace</div>
        </div>

        <div style={styles.card('#8b5cf6')}>
          <div style={styles.cardLabel}>Active Categories</div>
          <div style={styles.cardValue}>{categoryCount}</div>
          <div style={styles.cardDesc}>Product classification categories</div>
        </div>
      </div>
    </div>
  );
}
