'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { marksAPI } from '@/lib/api-client';
import { Button } from '@/components/ui/button';

interface Mark {
  subject: string;
  code: string;
  exam_type: string;
  marks_obtained: number;
  total_marks: number;
  percentage: number;
}

interface MarksData {
  marks: Mark[];
  average_percentage: number;
}

export default function MarksPage() {
  const { token } = useAuth();
  const [data, setData] = useState<MarksData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!token) return;

    const loadMarks = async () => {
      try {
        setIsLoading(true);
        const result = await marksAPI.get(token);
        setData(result);
      } catch (error) {
        console.error('[v0] Failed to load marks:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadMarks();
  }, [token]);

  const getPercentageColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-400';
    if (percentage >= 70) return 'text-blue-400';
    if (percentage >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const groupedMarks = data?.marks.reduce(
    (acc, mark) => {
      const key = mark.subject;
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(mark);
      return acc;
    },
    {} as Record<string, Mark[]>
  );

  return (
    <div className="p-4 max-w-md mx-auto pt-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Marks</h1>
        <Button variant="default" className="text-xs">
          Predict
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <div className="h-24 bg-slate-800 rounded-lg animate-pulse"></div>
          <div className="h-64 bg-slate-800 rounded-lg animate-pulse"></div>
        </div>
      ) : data ? (
        <>
          {/* Overall Stats */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-lg p-6 mb-6">
            <div className="text-sm text-slate-400 mb-2">Average Score</div>
            <div className="text-4xl font-bold text-white mb-2">
              {data.average_percentage.toFixed(1)}%
            </div>
            <div className="text-sm text-slate-400">
              Across {data.marks.length} exams
            </div>
          </div>

          {/* Marks by Subject */}
          {groupedMarks && Object.entries(groupedMarks).length > 0 ? (
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-slate-300">By Subject</h2>
              {Object.entries(groupedMarks).map(([subject, marks]) => {
                const subjectAvg =
                  marks.reduce((sum, m) => sum + m.percentage, 0) / marks.length;

                return (
                  <div
                    key={subject}
                    className="bg-slate-800/50 border border-slate-700 rounded-lg p-4"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="text-sm font-semibold text-white">
                          {subject}
                        </div>
                        <div className="text-xs text-slate-500">
                          {marks[0]?.code}
                        </div>
                      </div>
                      <div className={`text-lg font-bold ${getPercentageColor(subjectAvg)}`}>
                        {subjectAvg.toFixed(1)}%
                      </div>
                    </div>

                    {/* Exam Details */}
                    <div className="space-y-2">
                      {marks.map((mark, idx) => (
                        <div key={idx} className="flex justify-between text-xs">
                          <span className="text-slate-400">{mark.exam_type}</span>
                          <span className="text-slate-300">
                            {mark.marks_obtained.toFixed(1)}/{mark.total_marks.toFixed(1)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Progress bar */}
                    <div className="mt-3 bg-slate-700/50 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all"
                        style={{ width: `${Math.min(subjectAvg, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 text-center">
              <p className="text-slate-400">No marks records found</p>
            </div>
          )}
        </>
      ) : (
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 text-center">
          <p className="text-slate-400">Failed to load marks data</p>
        </div>
      )}
    </div>
  );
}
