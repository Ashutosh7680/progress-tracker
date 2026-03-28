'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { marksAPI, attendanceAPI } from '@/lib/api-client';
import { BarChart3 } from 'lucide-react';

export default function AnalyticsPage() {
  const { token } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!token) return;

    const loadData = async () => {
      try {
        setIsLoading(true);
        const [marksRes, attendanceRes] = await Promise.all([
          marksAPI.get(token),
          attendanceAPI.get(token),
        ]);

        setStats({
          averageMarks: marksRes.average_percentage,
          totalExams: marksRes.marks.length,
          attendance: attendanceRes.percentage,
          totalClasses: attendanceRes.total_classes,
        });
      } catch (error) {
        console.error('[v0] Failed to load analytics:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [token]);

  return (
    <div className="p-4 max-w-md mx-auto pt-4">
      <div className="flex items-center gap-2 mb-6">
        <BarChart3 className="w-6 h-6 text-blue-400" />
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-slate-800 rounded-lg animate-pulse"></div>
          ))}
        </div>
      ) : stats ? (
        <div className="space-y-4">
          {/* Overall Performance */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-lg p-6">
            <div className="text-sm text-slate-400 mb-2">Overall Performance</div>
            <div className="text-4xl font-bold text-white">
              {((stats.averageMarks + stats.attendance) / 2).toFixed(1)}%
            </div>
            <div className="text-xs text-slate-500 mt-2">
              Based on average of marks and attendance
            </div>
          </div>

          {/* Marks Statistics */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold text-white">Marks</h3>
              <span className="text-2xl font-bold text-blue-400">
                {stats.averageMarks.toFixed(1)}%
              </span>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Total Exams:</span>
                <span className="text-slate-300">{stats.totalExams}</span>
              </div>
              <div className="mt-3 bg-slate-700/50 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full"
                  style={{ width: `${Math.min(stats.averageMarks, 100)}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Attendance Statistics */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold text-white">Attendance</h3>
              <span className="text-2xl font-bold text-green-400">
                {stats.attendance.toFixed(1)}%
              </span>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Total Classes:</span>
                <span className="text-slate-300">{stats.totalClasses}</span>
              </div>
              <div className="mt-3 bg-slate-700/50 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full"
                  style={{ width: `${Math.min(stats.attendance, 100)}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Insights */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Insights</h3>
            <div className="space-y-3 text-sm">
              {stats.attendance >= 75 ? (
                <div className="bg-green-500/10 border border-green-500/30 rounded p-3 text-green-400">
                  Great attendance! Keep maintaining this consistency.
                </div>
              ) : (
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded p-3 text-yellow-400">
                  Consider improving your attendance to boost overall performance.
                </div>
              )}

              {stats.averageMarks >= 75 ? (
                <div className="bg-green-500/10 border border-green-500/30 rounded p-3 text-green-400">
                  Excellent marks! You\'re performing well academically.
                </div>
              ) : stats.averageMarks >= 60 ? (
                <div className="bg-blue-500/10 border border-blue-500/30 rounded p-3 text-blue-400">
                  Your marks are decent. Focus on tough subjects to improve further.
                </div>
              ) : (
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded p-3 text-yellow-400">
                  Consider seeking help from instructors for challenging topics.
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 text-center">
          <p className="text-slate-400">Unable to load analytics</p>
        </div>
      )}
    </div>
  );
}
