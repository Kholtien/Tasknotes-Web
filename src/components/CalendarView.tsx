import { useState, useMemo } from 'react';
import { useTaskContext } from '../context/TaskContext';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getPriorityDotColor } from '../utils/taskHelpers';

export function CalendarView() {
  const { filteredTasks, selectTask } = useTaskContext();
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const calendarData = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startOffset = firstDay.getDay();
    const daysInMonth = lastDay.getDate();

    const days: { date: number; isCurrentMonth: boolean; dateStr: string }[] = [];

    // Previous month padding
    const prevMonthDays = new Date(year, month, 0).getDate();
    for (let i = startOffset - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      const m = month === 0 ? 11 : month - 1;
      const y = month === 0 ? year - 1 : year;
      days.push({
        date: d,
        isCurrentMonth: false,
        dateStr: `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
      });
    }

    // Current month
    for (let d = 1; d <= daysInMonth; d++) {
      days.push({
        date: d,
        isCurrentMonth: true,
        dateStr: `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
      });
    }

    // Next month padding
    const remaining = 42 - days.length;
    for (let d = 1; d <= remaining; d++) {
      const m = month === 11 ? 0 : month + 1;
      const y = month === 11 ? year + 1 : year;
      days.push({
        date: d,
        isCurrentMonth: false,
        dateStr: `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
      });
    }

    return days;
  }, [year, month]);

  const tasksByDate = useMemo(() => {
    const map: Record<string, typeof filteredTasks> = {};
    filteredTasks.forEach(task => {
      const dateKey = task.due || task.scheduled;
      if (dateKey) {
        if (!map[dateKey]) map[dateKey] = [];
        map[dateKey].push(task);
      }
    });
    return map;
  }, [filteredTasks]);

  const todayStr = new Date().toISOString().split('T')[0];

  function prevMonth() {
    setCurrentDate(new Date(year, month - 1, 1));
  }

  function nextMonth() {
    setCurrentDate(new Date(year, month + 1, 1));
  }

  function goToday() {
    setCurrentDate(new Date());
  }

  const monthLabel = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="p-4 sm:p-6">
      {/* Calendar header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-surface-800">{monthLabel}</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={goToday}
            className="px-3 py-1 text-xs font-medium border border-surface-200 rounded-md hover:bg-surface-50"
          >
            Today
          </button>
          <button onClick={prevMonth} className="p-1 hover:bg-surface-100 rounded">
            <ChevronLeft size={18} />
          </button>
          <button onClick={nextMonth} className="p-1 hover:bg-surface-100 rounded">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Calendar grid */}
      <div className="bg-white rounded-xl border border-surface-200 overflow-hidden">
        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-surface-200">
          {weekDays.map(day => (
            <div key={day} className="px-2 py-2 text-xs font-medium text-surface-500 text-center bg-surface-50">
              {day}
            </div>
          ))}
        </div>

        {/* Day cells */}
        <div className="grid grid-cols-7">
          {calendarData.map((day, i) => {
            const dayTasks = tasksByDate[day.dateStr] || [];
            const isToday = day.dateStr === todayStr;

            return (
              <div
                key={i}
                className={`min-h-[100px] border-b border-r border-surface-100 p-1.5 ${
                  !day.isCurrentMonth ? 'bg-surface-50' : ''
                }`}
              >
                <div className={`text-xs font-medium mb-1 w-6 h-6 flex items-center justify-center rounded-full ${
                  isToday ? 'bg-primary-600 text-white' :
                  !day.isCurrentMonth ? 'text-surface-300' : 'text-surface-600'
                }`}>
                  {day.date}
                </div>
                <div className="space-y-0.5">
                  {dayTasks.slice(0, 3).map(task => (
                    <button
                      key={task.path}
                      onClick={() => selectTask(task)}
                      className={`w-full text-left px-1.5 py-0.5 text-xs rounded truncate hover:opacity-80 transition-opacity ${
                        task.status === 'done'
                          ? 'bg-green-50 text-green-600 line-through'
                          : 'bg-primary-50 text-primary-700'
                      }`}
                    >
                      <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1 ${getPriorityDotColor(task.priority)}`} />
                      {task.title}
                    </button>
                  ))}
                  {dayTasks.length > 3 && (
                    <div className="text-xs text-surface-400 pl-1.5">+{dayTasks.length - 3} more</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
