'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { attendanceAPI, marksAPI, timetableAPI } from '@/lib/api-client';
import { LogOut, Share2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

interface AttendanceData {
  percentage: number;
  total_classes: number;
}

interface MarksData {
  average_percentage: number;
  marks: Array<{
    subject: string;
    percentage: number;
  }>;
}

interface TimetableData {
  timetable: Array<{
    day: string;
    subject: string;
  }>;
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, token, logout } = useAuth();
  const [attendance, setAttendance] = useState<AttendanceData | null>(null);
  const [marks, setMarks] = useState<MarksData | null>(null);
  const [timetable, setTimetable] = useState<TimetableData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;

    const loadData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const [attendanceRes, marksRes, timetableRes] = await Promise.all([
          attendanceAPI.get(token),
          marksAPI.get(token),
          timetableAPI.get(token),
        ]);

        setAttendance(attendanceRes);
        setMarks(marksRes);
        setTimetable(timetableRes);
      } catch (error) {
        console.error('[v0] Failed to load dashboard data:', error);
        setError(error instanceof Error ? error.message : 'Failed to load dashboard data');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [token]);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        const shareText = performanceGrade 
          ? `Check my performance: Attendance ${attendance?.percentage}%, Marks Average ${marks?.average_percentage}%, Grade: ${performanceGrade.grade}`
          : `Check my performance: Attendance ${attendance?.percentage}%, Marks Average ${marks?.average_percentage}%`;
        
        await navigator.share({
          title: 'Progress Track',
          text: shareText,
        });
      } catch (error) {
        console.error('[v0] Share failed:', error);
      }
    }
  };

  const getPerformanceGrade = () => {
    if (!attendance || !marks) return null;
    
    const attendanceScore = attendance.percentage;
    const marksScore = marks.average_percentage;
    
    if (attendanceScore >= 80 && marksScore >= 70) {
      return { grade: 'Excellent', color: 'text-green-400', bgColor: 'bg-green-500/20' };
    } else if ((attendanceScore >= 70 && marksScore >= 60) || (attendanceScore >= 60 && marksScore >= 80)) {
      return { grade: 'Good', color: 'text-blue-400', bgColor: 'bg-blue-500/20' };
    } else if (attendanceScore >= 60 && marksScore >= 50) {
      return { grade: 'Average', color: 'text-yellow-400', bgColor: 'bg-yellow-500/20' };
    } else {
      return { grade: 'Needs Improvement', color: 'text-red-400', bgColor: 'bg-red-500/20' };
    }
  };

  const performanceGrade = getPerformanceGrade();

  return (
    <div className="p-4 max-w-md mx-auto pt-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="text-sm text-slate-400">{user?.name}</span>
          </div>
          <h1 className="text-2xl font-bold text-white">Progress Track</h1>
        </div>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleShare}
            className="text-blue-400 hover:text-blue-300"
          >
            <Share2 className="w-5 h-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleLogout}
            className="text-red-400 hover:text-red-300"
          >
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <div className="h-32 bg-slate-800 rounded-lg animate-pulse"></div>
          <div className="h-32 bg-slate-800 rounded-lg animate-pulse"></div>
        </div>
      ) : error ? (
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 text-center">
          <p className="text-red-400">{error}</p>
          <p className="text-slate-400">Please refresh after backend is running.</p>
        </div>
      ) : (
        <>
          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            {/* Attendance Card */}
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-lg p-4">
              <div className="text-sm text-slate-400 mb-1">Attendance</div>
              <div className="text-3xl font-bold text-white">
                {attendance ? attendance.percentage.toFixed(1) + '%' : '--'}
              </div>
              <div className="text-xs text-slate-500 mt-2">
                {attendance ? attendance.total_classes : 0} classes
              </div>
            </div>

            {/* Marks Card */}
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-lg p-4">
              <div className="text-sm text-slate-400 mb-1">Avg Marks</div>
              <div className="text-3xl font-bold text-white">
                {marks ? marks.average_percentage.toFixed(1) + '%' : '--'}
              </div>
              <div className="text-xs text-slate-500 mt-2">
                {marks ? marks.marks.length : 0} courses
              </div>
            </div>
          </div>

          {/* Performance Grade */}
          {performanceGrade && (
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-lg p-6 mb-6">
              <div className="text-sm text-slate-400 mb-2">Overall Performance</div>
              <div className={`text-2xl font-bold ${performanceGrade.color} mb-2`}>
                {performanceGrade.grade}
              </div>
              <div className="text-xs text-slate-500">
                Based on attendance and marks
              </div>
              <div className={`mt-3 inline-block px-3 py-1 rounded-full text-xs font-semibold ${performanceGrade.bgColor} ${performanceGrade.color}`}>
                {performanceGrade.grade}
              </div>
            </div>
          )}

          {/* Top Courses */}
          {marks && marks.marks.length > 0 && (
            <div className="mb-6">
              <h2 className="text-sm font-semibold text-slate-300 mb-3">Top Courses</h2>
              <div className="space-y-2">
                {marks.marks.slice(0, 3).map((mark, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-800/50 border border-slate-700 rounded-lg p-3 flex justify-between items-center"
                  >
                    <span className="text-sm text-slate-300">{mark.subject}</span>
                    <span className="text-sm font-semibold text-blue-400">
                      {mark.percentage.toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upcoming Classes */}
          {timetable && timetable.timetable.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-slate-300 mb-3">Upcoming Classes</h2>
              <div className="space-y-2">
                {timetable.timetable.slice(0, 3).map((cls, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-800/50 border border-slate-700 rounded-lg p-3"
                  >
                    <div className="text-sm text-slate-300">{cls.subject}</div>
                    <div className="text-xs text-slate-500">{cls.day}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
