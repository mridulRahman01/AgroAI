'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import AppLogo from '@/components/ui/AppLogo';
import { LayoutDashboard, Leaf, MessageCircle, Users, ChevronLeft, ChevronRight, Shield, LogOut, HelpCircle, Home, Loader2, Settings, X, Bell, UserCircle, BookOpen, Calculator, FlaskConical, Library } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import PageLoader from '@/components/PageLoader';
import { toast } from 'sonner';

const farmerNavItems = [
  { href: '/farmer-dashboard', icon: LayoutDashboard, label: 'Dashboard', badge: null },
  { href: '/crop-analysis-page', icon: Leaf, label: 'Crop Analysis', badge: null },
  { href: '/ai-chat-page', icon: MessageCircle, label: 'AI Chat', badge: null },
  { href: '/farming-guide', icon: BookOpen, label: 'Farming Guide', badge: null },
  { href: '/disease-library', icon: Library, label: 'Disease Library', badge: null },
  { href: '/fertilizer-calculator', icon: FlaskConical, label: 'Fertilizer Calc', badge: null },
  { href: '/profit-calculator', icon: Calculator, label: 'Profit Calc', badge: null },
  { href: '/farmer-profile', icon: UserCircle, label: 'My Profile', badge: null },
  { href: '/notifications', icon: Bell, label: 'Notifications', badge: null },
  { href: '/settings', icon: Settings, label: 'Settings', badge: null },
  { href: '/home-page', icon: Home, label: 'Home', badge: null },
];

const adminNavItems = [
  { href: '/admin-dashboard', icon: LayoutDashboard, label: 'Overview', badge: null },
  { href: '/admin-user-management', icon: Users, label: 'User Management', badge: null },
  { href: '/notifications', icon: Bell, label: 'Notifications', badge: null },
  { href: '/settings', icon: Settings, label: 'Settings', badge: null },
];

interface DashboardSidebarProps {
  role?: 'farmer' | 'admin';
  mobileOpen?: boolean;
  setMobileOpen?: (open: boolean) => void;
}

export default function DashboardSidebar({ role = 'farmer', mobileOpen = false, setMobileOpen }: DashboardSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, signOut } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [showLoader, setShowLoader] = useState(false);
  const navItems = role === 'admin' ? adminNavItems : farmerNavItems;

  const handleSignOut = async () => {
    setSigningOut(true);
    setShowLoader(true);
    try {
      await signOut();
      toast.success('সফলভাবে লগআউট হয়েছে।');
      router.push('/login');
      router.refresh();
    } catch {
      toast.error('লগআউট ব্যর্থ হয়েছে।');
      setShowLoader(false);
    } finally {
      setSigningOut(false);
    }
  };

  const displayName = profile?.full_name || user?.user_metadata?.full_name || (role === 'admin' ? 'Admin User' : 'Farmer');
  const displayEmail = profile?.email || user?.email || '';
  const initials = displayName?.charAt(0)?.toUpperCase() || (role === 'admin' ? 'A' : 'F');

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => (
    <>
      {/* Logo */}
      <div className={`flex items-center h-16 px-3 border-b border-green-100 ${(!isMobile && collapsed) ? 'justify-center' : 'gap-2.5 px-4'}`}>
        <AppLogo size={32} />
        {(isMobile || !collapsed) && (
          <span className="font-bold text-base text-green-800 tracking-tight truncate">AgroGuard AI</span>
        )}
        {isMobile && (
          <button
            onClick={() => setMobileOpen?.(false)}
            className="ml-auto min-w-[48px] min-h-[48px] flex items-center justify-center rounded-lg hover:bg-green-50 transition-colors"
            aria-label="Close menu"
          >
            <X size={18} className="text-gray-600" />
          </button>
        )}
      </div>

      {/* Role badge */}
      {(isMobile || !collapsed) && (
        <div className="px-4 py-3">
          <div className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold ${
            role === 'admin' ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-green-50 text-green-700 border border-green-200'
          }`}>
            {role === 'admin' ? <Shield size={13} /> : <Leaf size={13} />}
            {role === 'admin' ? 'Admin Panel' : 'Farmer Portal'}
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-2 py-2 space-y-0.5">
        {(isMobile || !collapsed) && (
          <p className="px-3 py-1.5 text-xs font-semibold uppercase tracking-widest text-gray-400">
            {role === 'admin' ? 'Management' : 'My Farm'}
          </p>
        )}
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => isMobile && setMobileOpen?.(false)}
              title={(!isMobile && collapsed) ? item.label : undefined}
              className={`${isActive ? 'sidebar-item-active' : 'sidebar-item'} ${(!isMobile && collapsed) ? 'justify-center px-2' : ''} relative group min-h-[48px] transition-all duration-200 ${isActive ? '' : 'hover:translate-x-1'} active:scale-95`}
            >
              <item.icon size={18} className={`shrink-0 transition-transform duration-200 ${isActive ? '' : 'group-hover:scale-110'}`} />
              {(isMobile || !collapsed) && <span className="truncate">{item.label}</span>}
              {!isMobile && collapsed && (
                <div className="absolute left-full ml-2 px-2.5 py-1.5 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50 scale-in">
                  {item.label}
                </div>
              )}
            </Link>
          );
        })}

        {(isMobile || !collapsed) && (
          <p className="px-3 py-1.5 mt-3 text-xs font-semibold uppercase tracking-widest text-gray-400">Support</p>
        )}
        <Link
          href="/about-page"
          onClick={() => isMobile && setMobileOpen?.(false)}
          title={(!isMobile && collapsed) ? 'Help' : undefined}
          className={`sidebar-item ${(!isMobile && collapsed) ? 'justify-center px-2' : ''} relative group min-h-[48px]`}
        >
          <HelpCircle size={18} className="shrink-0" />
          {(isMobile || !collapsed) && <span>Help & About</span>}
          {!isMobile && collapsed && (
            <div className="absolute left-full ml-2 px-2.5 py-1.5 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
              Help & About
            </div>
          )}
        </Link>
      </nav>

      {/* User profile + logout */}
      <div className={`border-t border-green-100 p-3 ${(!isMobile && collapsed) ? 'flex justify-center' : ''}`}>
        {(isMobile || !collapsed) ? (
          <div className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-green-50 cursor-pointer transition-colors group min-h-[48px]">
            <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-800 truncate">{displayName}</p>
              <p className="text-xs text-gray-400 truncate">{displayEmail}</p>
            </div>
            <button
              onClick={handleSignOut}
              disabled={signingOut}
              className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-lg hover:bg-red-50 transition-colors"
              title="লগআউট"
              aria-label="লগআউট"
            >
              {signingOut ? (
                <Loader2 size={15} className="animate-spin text-gray-400" />
              ) : (
                <LogOut size={15} className="text-gray-400 group-hover:text-red-500 transition-colors shrink-0" />
              )}
            </button>
          </div>
        ) : (
          <button
            onClick={handleSignOut}
            disabled={signingOut}
            className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center text-white text-sm font-bold cursor-pointer hover:bg-red-500 transition-colors"
            title="লগআউট"
            aria-label="লগআউট"
          >
            {signingOut ? <Loader2 size={14} className="animate-spin" /> : initials}
          </button>
        )}
      </div>
    </>
  );

  return (
    <>
      {showLoader && <PageLoader message="লগআউট হচ্ছে" />}
      {/* Mobile overlay + drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileOpen?.(false)}
          />
          {/* Drawer - wider on mobile for better usability */}
          <aside className="relative w-72 bg-white flex flex-col shadow-2xl h-full overflow-y-auto sidebar-mobile-enter">
            <SidebarContent isMobile={true} />
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-white border-r border-green-100 shadow-sm transition-all duration-300 ease-in-out ${
          collapsed ? 'w-16' : 'w-60'
        } min-h-screen sticky top-0`}
      >
        <SidebarContent isMobile={false} />

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 w-6 h-6 bg-white border border-green-200 rounded-full flex items-center justify-center shadow-sm hover:bg-green-50 transition-colors z-10"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={12} className="text-green-700" /> : <ChevronLeft size={12} className="text-green-700" />}
        </button>
      </aside>
    </>
  );
}