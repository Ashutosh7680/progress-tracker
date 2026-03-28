'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Percent, Clock, BarChart3, Calendar, Zap, MoreHorizontal } from 'lucide-react';

const navItems = [
  { href: '/dashboard', label: 'Home', icon: Home },
  { href: '/dashboard/attendance', label: 'Atten', icon: Percent },
  { href: '/dashboard/timetable', label: 'TimeT', icon: Clock },
  { href: '/dashboard/marks', label: 'Marks', icon: BarChart3 },
  { href: '/dashboard/calendar', label: 'Calen', icon: Calendar },
  { href: '/dashboard/more', label: 'More', icon: MoreHorizontal },
];

export default function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur border-t border-slate-700 px-4 py-3">
      <div className="max-w-md mx-auto grid grid-cols-6 gap-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-lg transition-colors ${
                isActive
                  ? 'text-blue-400'
                  : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              <Icon className="w-6 h-6" />
              <span className="text-xs font-medium text-center">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
