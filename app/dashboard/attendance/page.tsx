'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { attendanceAPI } from '@/lib/api-client';
import { Button } from '@/components/ui/button';

interface AttendanceRecord {
  subject: string;
  date: string;
  status: string;
}

interface AttendanceData {
  percentage: number;
  total_classes: number;
  attendance: AttendanceRecord[];
}

export default function AttendancePage() {
  const { token } = useAuth();
  const [data, setData] = useState<AttendanceData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!token) return;

    const loadAttendance = async () => {
      try {
        setIsLoading(true);
        const result = await attendanceAPI.get(token);
        setData(result);
      } catch (error) {
        console.error('[v0] Failed to load attendance:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadAttendance();
  }, [token]);

  const getStatusColor = (status: string) => {
    return status === 'present'
      ? 'bg-green-500/20 text-green-400'
      : 'bg-red-500/20 text-red-400';
  };

  return (
    <div className="p-4 max-w-md mx-auto pt-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Attendance</h1>
        <Button variant="default" className="text-xs">
          Predict
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <div className="h-24 bg-slate-800 rounded-lg animate-pulse"></div>
          <div className="h-16 bg-slate-800 rounded-lg animate-pulse"></div>
        </div>
      ) : data ? (
        <>
          {/* Attendance Summary */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-lg p-6 mb-6">
            <div className="text-sm text-slate-400 mb-2">Current Attendance</div>
            <div className="text-4xl font-bold text-white mb-2">
              {data.percentage.toFixed(1)}%
            </div>
            <div className="text-sm text-slate-400">
              {data.total_classes} classes attended
            </div>
            
            {/* Progress bar */}
            <div className="mt-4 bg-slate-700/50 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all"
                style={{ width: `${data.percentage}%` }}
              ></div>
            </div>
          </div>

          {/* Attendance by Subject */}
          {data.attendance.length > 0 ? (
            <div className="space-y-2">
              <h2 className="text-sm font-semibold text-slate-300 mb-3">Attendance Records</h2>
              <div className="space-y-2">
                {data.attendance.slice(0, 15).map((record, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-800/50 border border-slate-700 rounded-lg p-3 flex justify-between items-center"
                  >
                    <div>
                      <div className="text-sm text-slate-300">{record.subject}</div>
                      <div className="text-xs text-slate-500">{record.date}</div>
                    </div>
                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded ${getStatusColor(
                        record.status
                      )}`}
                    >
                      {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 text-center">
              <p className="text-slate-400">No attendance records found</p>
            </div>
          )}
        </>
      ) : (
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 text-center">
          <p className="text-slate-400">Failed to load attendance data</p>
        </div>
      )}
    </div>
  );
}
