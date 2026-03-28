"use client";

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from "react";
import { timetableAPI } from '@/lib/api-client';

interface TimetableEntry {
  day: string;
  start_time: string;
  end_time: string;
  subject: string;
  code: string;
  classroom: string;
}

interface TimetableData {
  timetable: TimetableEntry[];
}

const daysOrder = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function TimetablePage() {
  const { token } = useAuth();
  const [data, setData] = useState<TimetableData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;

    const loadTimetable = async () => {
      try {
        setIsLoading(true);
        const result = await timetableAPI.get(token);
        setData(result);
      } catch (error) {
        console.error('[v0] Failed to load timetable:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadTimetable();
  }, [token]);

  const groupedByDay = data?.timetable.reduce(
    (acc, entry) => {
      if (!acc[entry.day]) {
        acc[entry.day] = [];
      }
      acc[entry.day].push(entry);
      return acc;
    },
    {} as Record<string, TimetableEntry[]>
  );

  const sortedDays = groupedByDay
    ? Object.keys(groupedByDay).sort(
        (a, b) => daysOrder.indexOf(a) - daysOrder.indexOf(b)
      )
    : [];

  return (
    <div className="p-4 max-w-md mx-auto pt-4">
      <h1 className="text-2xl font-bold text-white mb-6">Timetable</h1>

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-32 bg-slate-800 rounded-lg animate-pulse"></div>
          ))}
        </div>
      ) : data && sortedDays.length > 0 ? (
        <>
          <div className="mb-4">
            <button
              onClick={async () => {
                if (!token) return;
                setIsLoading(true);
                try {
                  setError(null);
                  await timetableAPI.seed(token);
                  const result = await timetableAPI.get(token);
                  setData(result);
                } catch (err) {
                  console.error('[v0] Failed to seed timetable:', err);
                  setError(err instanceof Error ? err.message : 'Failed to seed timetable');
                } finally {
                  setIsLoading(false);
                }
              }}
              className="px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs"
            >
              Load Default Timetable
            </button>
          </div>
          <div className="space-y-4">
            {sortedDays.map((day) => {
              const entries = groupedByDay?.[day] || [];
              return (
                <div key={day} className="space-y-2">
                  <h2 className="text-sm font-semibold text-slate-300 px-1">{day}</h2>
                  {[...entries].sort((a, b) => a.start_time.localeCompare(b.start_time)).map((entry, idx) => (
                    <div
                      key={idx}
                      className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 hover:border-slate-600 transition-colors"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <div className="text-sm font-semibold text-white">
                            {entry.subject}
                          </div>
                          <div className="text-xs text-slate-500">{entry.code}</div>
                        </div>
                        <div className="text-xs bg-slate-700/50 px-2 py-1 rounded">
                          {entry.start_time} - {entry.end_time}
                        </div>
                      </div>
                      <div className="text-xs text-slate-400">
                        Room {entry.classroom}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </>
      ) : error ? (
        <div className="bg-slate-800/50 border border-red-500 rounded-lg p-6 text-center">
          <p className="text-red-400">{error}</p>
          <div className="mt-2">
            <button
              onClick={async () => {
                if (!token) return;
                setIsLoading(true);
                try {
                  setError(null);
                  await timetableAPI.seed(token);
                  const result = await timetableAPI.get(token);
                  setData(result);
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Failed to seed timetable');
                } finally {
                  setIsLoading(false);
                }
              }}
              className="px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs"
            >
              Load Default Timetable
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 text-center">
          <p className="text-slate-400">No timetable entries found</p>
          <div className="mt-2">
            <button
              onClick={async () => {
                if (!token) return;
                setIsLoading(true);
                try {
                  setError(null);
                  await timetableAPI.seed(token);
                  const result = await timetableAPI.get(token);
                  setData(result);
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Failed to seed timetable');
                } finally {
                  setIsLoading(false);
                }
              }}
              className="px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs"
            >
              Load Default Timetable
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
