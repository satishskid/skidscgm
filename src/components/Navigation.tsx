import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function Navigation() {
  const location = useLocation();
  const { user } = useAuth();

  const getNavItems = () => {
    const baseItems = [
      { path: '/', label: 'Home', icon: '🏠' },
      { path: '/history', label: 'History', icon: '📊' },
      { path: '/children', label: 'Children', icon: '👶' },
      { path: '/programs', label: 'Programs', icon: '📋' },
      { path: '/settings', label: 'Settings', icon: '⚙️' },
    ];

    // Add measure for CHW and Admin
    if (user?.role === 'chw' || user?.role === 'admin') {
      baseItems.splice(1, 0, { path: '/measure', label: 'Measure', icon: '📏' });
    }

    // Add admin dashboard for admin users
    if (user?.role === 'admin') {
      baseItems.push({ path: '/admin', label: 'Admin', icon: '👑' });
    }

    return baseItems;
  };

  const navItems = getNavItems();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <div className="flex justify-around items-center py-2">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex flex-col items-center py-2 px-3 rounded-lg transition-colors ${
              location.pathname === item.path
                ? 'text-blue-600 bg-blue-50'
                : 'text-gray-600 hover:text-blue-600'
            }`}
          >
            <span className="text-xl mb-1">{item.icon}</span>
            <span className="text-xs font-medium">{item.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}