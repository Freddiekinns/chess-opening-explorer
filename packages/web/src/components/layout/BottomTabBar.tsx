import { NavLink, useLocation } from 'react-router-dom';
import { Compass, BarChart3 } from 'lucide-react';
import styles from './BottomTabBar.module.css';

// Search is a persistent icon in the app bar, and the home page has what's saved
// and the way to all of it, so neither needs a tab.
const tabItems = [
  { to: '/', label: 'Explore', icon: Compass, end: true },
  { to: '/analyse', label: 'Analyse', icon: BarChart3, end: false },
];

export default function BottomTabBar() {
  const { pathname } = useLocation();
  // Openings and the repertoire are reached from Explore.
  const underExplore = pathname.startsWith('/opening/') || pathname === '/repertoire';

  return (
    <nav className={styles.bottomTabBar}>
      {tabItems.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `${styles.tab} ${isActive || (to === '/' && underExplore) ? styles.tabActive : ''}`
          }
        >
          <Icon size={20} />
          <span className={styles.tabLabel}>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
