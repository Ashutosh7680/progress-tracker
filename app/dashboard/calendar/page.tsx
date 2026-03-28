'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { calendarAPI } from '@/lib/api-client';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CalendarEvent {
  date: string;
  event_type: string;
  title: string;
  description?: string;
}

interface CalendarData {
  events: CalendarEvent[];
}

export default function CalendarPage() {
  const { token } = useAuth();
  const [data, setData] = useState<CalendarData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    if (!token) return;

    const loadCalendar = async () => {
      try {
        setIsLoading(true);
        const result = await calendarAPI.get(token);
        setData(result);
      } catch (error) {
        console.error('[v0] Failed to load calendar:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadCalendar();
  }, [token]);

  const getEventColor = (type: string) => {
    switch (type) {
      case 'Exam':
        return 'bg-purple-500/20 border-purple-500/50 text-purple-400';
      case 'Holiday':
        return 'bg-green-500/20 border-green-500/50 text-green-400';
      case 'Event':
        return 'bg-blue-500/20 border-blue-500/50 text-blue-400';
      default:
        return 'bg-slate-500/20 border-slate-500/50 text-slate-400';
    }
  };

  const eventsByDate = data?.events.reduce(
    (acc, event) => {
      if (!acc[event.date]) {
        acc[event.date] = [];
      }
      acc[event.date].push(event);
      return acc;
    },
    {} as Record<string, CalendarEvent[]>
  );

  const month = currentMonth.getMonth();
  const year = currentMonth.getFullYear();

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();

  const days = [];
  for (let i = 0; i < startingDayOfWeek; i++) {
    days.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const monthName = new Date(year, month).toLocaleString('default', {
    month: 'long',
    year: 'numeric',
  });

  const prevMonth = () => {
    setCurrentMonth(new Date(year, month - 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(year, month + 1));
  };

  return (
    <div className="p-4 max-w-md mx-auto pt-4">
      <h1 className="text-2xl font-bold text-white mb-6">Calendar</h1>

      {isLoading ? (
        <div className="space-y-4">
          <div className="h-64 bg-slate-800 rounded-lg animate-pulse"></div>
          <div className="h-32 bg-slate-800 rounded-lg animate-pulse"></div>
        </div>
      ) : (
        <>
          {/* Calendar */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 mb-6">
            {/* Month Navigation */}
            <div className="flex items-center justify-between mb-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={prevMonth}
                className="text-slate-400 hover:text-slate-300"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <h2 className="text-lg font-semibold text-white">{monthName}</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={nextMonth}
                className="text-slate-400 hover:text-slate-300"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>

            {/* Weekday Headers */}
            <div className="grid grid-cols-7 gap-2 mb-4 text-center">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div key={day} className="text-xs font-semibold text-slate-400">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Days */}
            <div className="grid grid-cols-7 gap-2">
              {days.map((day, idx) => {
                const dateStr =
                  day && day !== null
                    ? `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
                    : null;
                const hasEvent = dateStr && eventsByDate?.[dateStr]?.length > 0;

                return (
                  <div
                    key={idx}
                    className={`aspect-square flex items-center justify-center rounded text-sm ${
                      day === null
                        ? ''
                        : hasEvent
                          ? 'bg-blue-500/20 border border-blue-500/50 text-blue-400 font-semibold'
                          : 'bg-slate-700/50 text-slate-400'
                    }`}
                  >
                    {day}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Upcoming Events */}
          {data && data.events.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-slate-300">Upcoming Events</h2>
              <div className="space-y-2">
                {data.events
                  .slice()
                  .sort((a, b) => a.date.localeCompare(b.date))
                  .slice(0, 5)
                  .map((event, idx) => (
                    <div
                      key={idx}
                      className={`border rounded-lg p-3 ${getEventColor(event.event_type)}`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="text-sm font-semibold">{event.title}</div>
                          <div className="text-xs opacity-75 mt-1">
                            {new Date(event.date).toLocaleDateString()}
                          </div>
                        </div>
                        <span className="text-xs px-2 py-1 bg-black/20 rounded">
                          {event.event_type}
                        </span>
                      </div>
                      {event.description && (
                        <p className="text-xs opacity-75 mt-2">{event.description}</p>
                      )}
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
