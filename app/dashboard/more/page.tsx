'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  BarChart3,
  Users,
  Book,
  HelpCircle,
  MessageCircle,
  Calculator,
  Share2,
  LogOut,
  Settings,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function MorePage() {
  const router = useRouter();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const menuItems = [
    {
      icon: BarChart3,
      label: 'Performance Analytics',
      description: 'View detailed analytics',
      href: '/dashboard/analytics',
      color: 'text-blue-400',
    },
    {
      icon: Users,
      label: 'Clubs',
      description: 'Manage your clubs',
      href: '/dashboard/clubs',
      color: 'text-purple-400',
    },
    {
      icon: Book,
      label: 'Study Materials',
      description: 'Access course materials',
      href: '/dashboard/materials',
      color: 'text-green-400',
    },
    {
      icon: MessageCircle,
      label: 'Chatbot Help',
      description: 'Ask for study guidance',
      href: '/dashboard/chatbot',
      color: 'text-pink-400',
    },
    {
      icon: Calculator,
      label: 'CGPA Calculator',
      description: 'Calculate your CGPA',
      href: '/dashboard/cgpa',
      color: 'text-yellow-400',
    },
    {
      icon: HelpCircle,
      label: 'About Us',
      description: 'Learn about our platform',
      href: '/dashboard/about',
      color: 'text-indigo-400',
    },
  ];

  return (
    <div className="p-4 max-w-md mx-auto pt-4 pb-32">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">More</h1>
        <Link href="/dashboard/settings">
          <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-300">
            <Settings className="w-5 h-5" />
          </Button>
        </Link>
      </div>

      {/* Menu Items */}
      <div className="grid grid-cols-2 gap-3 mb-8">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 hover:border-slate-600 transition-colors group"
            >
              <Icon className={`w-6 h-6 ${item.color} mb-2 group-hover:scale-110 transition-transform`} />
              <div className="text-sm font-semibold text-white">{item.label}</div>
              <div className="text-xs text-slate-500 mt-1">{item.description}</div>
            </Link>
          );
        })}
      </div>

      {/* Additional Options */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-300 px-1">Account</h2>
        
        <Button
          className="w-full justify-start bg-slate-800/50 border border-slate-700 hover:border-slate-600 text-white"
          variant="ghost"
        >
          <Share2 className="w-4 h-4 mr-3 text-blue-400" />
          Share Profile
        </Button>

        <Button
          onClick={handleLogout}
          className="w-full justify-start bg-slate-800/50 border border-slate-700 hover:border-red-600/50 hover:bg-red-500/10 text-white"
          variant="ghost"
        >
          <LogOut className="w-4 h-4 mr-3 text-red-400" />
          Logout
        </Button>
      </div>

      {/* Version Info */}
      <div className="mt-8 pt-6 border-t border-slate-700 text-center">
        <p className="text-xs text-slate-500">Progress Track v1.0</p>
        <p className="text-xs text-slate-600 mt-1">
          AI-Powered Student Performance System
        </p>
      </div>
    </div>
  );
}
