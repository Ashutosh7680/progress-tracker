'use client';

import { Book, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

const materials = [
  {
    subject: 'Internet of Things',
    type: 'PDF',
    size: '2.4 MB',
    downloads: 234,
  },
  {
    subject: 'Probability and Queuing Theory',
    type: 'PDF',
    size: '1.8 MB',
    downloads: 189,
  },
  {
    subject: 'Design and Analysis of Algorithms',
    type: 'PDF',
    size: '3.1 MB',
    downloads: 456,
  },
];

export default function MaterialsPage() {
  return (
    <div className="p-4 max-w-md mx-auto pt-4">
      <div className="flex items-center gap-2 mb-6">
        <Book className="w-6 h-6 text-green-400" />
        <h1 className="text-2xl font-bold text-white">Study Materials</h1>
      </div>

      <div className="space-y-3">
        {materials.map((material, idx) => (
          <div
            key={idx}
            className="bg-slate-800/50 border border-slate-700 rounded-lg p-4"
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="font-semibold text-white">{material.subject}</h3>
                <p className="text-xs text-slate-500">
                  {material.type} • {material.size}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="text-blue-400 hover:text-blue-300"
              >
                <Download className="w-4 h-4" />
              </Button>
            </div>
            <div className="text-xs text-slate-500">
              {material.downloads} downloads
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 bg-slate-800/50 border border-slate-700 rounded-lg p-4 text-center">
        <p className="text-sm text-slate-400">
          More materials will be available soon!
        </p>
      </div>
    </div>
  );
}
