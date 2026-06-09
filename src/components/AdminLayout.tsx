import React from 'react';
import { NavLink, Outlet, Navigate } from 'react-router-dom';
import { 
  LayoutDashboard, PackageSearch, ShoppingBag, FolderTree, 
  Users, Tag, MessageSquareHeart, Mail, Truck, LayoutTemplate,
  LogOut, Settings, BarChart3, ClipboardList, Sparkles, RefreshCcw
} from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/admin' },
  { label: 'AI Insights', icon: Sparkles, path: '/admin/ai-insights' },
  { label: 'Analytics', icon: BarChart3, path: '/admin/analytics' },
  { label: 'Orders', icon: ShoppingBag, path: '/admin/orders' },
  { label: 'Returns', icon: RefreshCcw, path: '/admin/returns' },
  { label: 'Products', icon: PackageSearch, path: '/admin/products' },
  { label: 'Inventory', icon: ClipboardList, path: '/admin/inventory' },
  { label: 'Categories', icon: FolderTree, path: '/admin/categories' },
  { label: 'Customers', icon: Users, path: '/admin/customers' },
  { label: 'Coupons', icon: Tag, path: '/admin/coupons' },
  { label: 'Reviews', icon: MessageSquareHeart, path: '/admin/reviews' },
  { label: 'Newsletters', icon: Mail, path: '/admin/newsletters' },
  { label: 'Shipping', icon: Truck, path: '/admin/shipping' },
  { label: 'Settings', icon: Settings, path: '/admin/settings' },
];

// MOCK: Auth Role
const MOCK_USER_ROLE = 'ADMIN';

export default function AdminLayout() {
  if (MOCK_USER_ROLE !== 'ADMIN') {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-charcoal/5 font-sans overflow-hidden">
      {/* Sidebar / Topnav on mobile */}
      <aside className="w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-charcoal/10 flex flex-col lg:h-full shrink-0">
        <div className="p-4 lg:p-6 border-b border-charcoal/10 flex justify-between items-center lg:block">
          <NavLink to="/" className="flex items-center gap-2 text-burgundy group">
            <LayoutTemplate className="w-6 h-6 lg:w-8 lg:h-8 group-hover:rotate-12 transition-transform" />
            <span className="font-serif text-lg lg:text-xl font-bold tracking-tight">Admin Portal</span>
          </NavLink>
        </div>

        <nav className="flex lg:flex-col lg:flex-1 overflow-x-auto lg:overflow-y-auto py-2 lg:py-4 px-2 lg:px-3 space-x-2 lg:space-x-0 lg:space-y-1 hide-scrollbar">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.label}
              to={item.path}
              end={item.path === '/admin'}
              className={({ isActive }) => `
                flex items-center gap-2 lg:gap-3 px-3 py-2 lg:py-2.5 rounded-sm text-xs lg:text-sm font-semibold transition-colors shrink-0
                ${isActive 
                  ? 'bg-burgundy text-white shadow-md shadow-burgundy/20' 
                  : 'text-charcoal/70 hover:bg-charcoal/5 hover:text-burgundy'
                }
              `}
            >
              <item.icon className="w-4 h-4 lg:w-5 lg:h-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-2 lg:p-4 border-t border-charcoal/10 hidden lg:block">
          <button className="flex items-center gap-3 px-3 py-2.5 w-full text-left rounded-sm text-sm font-semibold text-charcoal/70 hover:bg-charcoal/5 hover:text-burgundy transition-colors">
            <LogOut className="w-5 h-5" />
            Log Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-charcoal/10 px-8 py-4 flex justify-between items-center shrink-0">
          <h2 className="font-serif text-2xl font-bold text-charcoal">Neelu Vora Fashion</h2>
          <div className="flex items-center gap-4">
             <div className="text-right hidden sm:block">
               <p className="text-sm font-bold text-charcoal">Neelu Vora</p>
               <p className="text-[10px] font-bold uppercase tracking-widest text-charcoal/50">Administrator</p>
             </div>
             <div className="w-10 h-10 bg-burgundy rounded-full text-white flex items-center justify-center font-bold text-sm">
               NV
             </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
