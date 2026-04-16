'use client';
import { useState } from 'react';
import DashboardSidebar from '@/components/DashboardSidebar';
import DashboardTopbar from '@/components/DashboardTopbar';
import AIChatInterface from './components/AIChatInterface';
import PageTransition from '@/components/PageTransition';
import { useAuth } from '@/contexts/AuthContext';

export default function AIChatPage() {
  const { profile } = useAuth();
  const role = (profile?.role as 'farmer' | 'admin') || 'farmer';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <PageTransition className="flex min-h-screen bg-green-50">
      <DashboardSidebar role={role} mobileOpen={mobileMenuOpen} setMobileOpen={setMobileMenuOpen} />
      <div className="flex-1 flex flex-col min-w-0 h-screen">
        <DashboardTopbar
          title="AI কৃষি সহায়তা"
          subtitle="বাংলায় আপনার ফসলের যেকোনো প্রশ্ন করুন"
          role={role}
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
        />
        <div className="flex-1 overflow-hidden">
          <AIChatInterface />
        </div>
      </div>
    </PageTransition>
  );
}