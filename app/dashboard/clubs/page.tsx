'use client';

import { Users } from 'lucide-react';
import { Button } from '@/components/ui/button';

const clubs = [
  { name: 'Coding Club', members: 156, category: 'Tech' },
  { name: 'Photography Club', members: 89, category: 'Creative' },
  { name: 'Debate Society', members: 124, category: 'Academic' },
  { name: 'Sports Club', members: 234, category: 'Sports' },
  { name: 'Music Society', members: 98, category: 'Arts' },
];

export default function ClubsPage() {
  return (
    <div className="p-4 max-w-md mx-auto pt-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Users className="w-6 h-6" />
          Clubs
        </h1>
        <Button variant="default" size="sm">
          + Join
        </Button>
      </div>

      <div className="space-y-3">
        {clubs.map((club, idx) => (
          <div
            key={idx}
            className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 hover:border-slate-600 transition-colors"
          >
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="font-semibold text-white">{club.name}</h3>
                <p className="text-xs text-slate-500">{club.category}</p>
              </div>
              <span className="text-sm font-semibold text-blue-400">
                {club.members} members
              </span>
            </div>
            <Button variant="ghost" size="sm" className="w-full mt-2 text-xs">
              View Club
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
