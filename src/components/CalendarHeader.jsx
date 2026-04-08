import React from 'react';
import { format } from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, X, Moon, Sun } from 'lucide-react';

const CalendarHeader = ({ currentDate, prevMonth, nextMonth, changeYear, jumpToToday, clearDates, hasSelection, isDark, toggleTheme }) => {
  const currentYear = currentDate.getFullYear();
  const years = Array.from({ length: 20 }, (_, i) => currentYear - 10 + i); // +/- 10 years

  return (
    <div className="flex flex-col mb-6 gap-4">
      {/* Top Row: Logo and Theme Toggle */}
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center text-xl font-bold tracking-tight">
          <span className={isDark ? 'text-white' : 'text-gray-900'}>take</span>
          <span className="text-orange-500">U</span>
          <span className={isDark ? 'text-white' : 'text-gray-900'}>forward</span>
        </div>
        <button onClick={toggleTheme} className={`p-2 rounded-full transition-colors ${isDark ? 'bg-neutral-800 text-orange-400 hover:bg-neutral-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>

      <div className="flex justify-between items-center">
        <button onClick={prevMonth} className={`p-2 rounded-full transition ${isDark ? 'hover:bg-neutral-800 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="text-center flex flex-col items-center">
          {/* Year Dropdown */}
          <select 
            value={currentYear}
            onChange={(e) => changeYear(parseInt(e.target.value))}
            className={`text-lg font-normal tracking-widest bg-transparent outline-none cursor-pointer appearance-none text-center hover:underline ${isDark ? 'text-neutral-400' : 'text-gray-500'}`}
          >
            {years.map(year => (
              <option key={year} value={year} className="text-gray-800">{year}</option>
            ))}
          </select>
          <h1 className={`text-2xl font-bold tracking-widest uppercase ${isDark ? 'text-orange-500' : 'text-blue-600'}`}>
            {format(currentDate, 'MMMM')}
          </h1>
        </div>
        <button onClick={nextMonth} className={`p-2 rounded-full transition ${isDark ? 'hover:bg-neutral-800 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      <div className="flex justify-center gap-3 h-8 mt-2">
        <button onClick={jumpToToday} className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full transition-all border ${isDark ? 'bg-neutral-800 border-neutral-700 text-neutral-300 hover:bg-neutral-700' : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'}`}>
          <CalendarIcon className="w-3 h-3" />
          Today
        </button>
        {hasSelection && (
          <button onClick={clearDates} className={`flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full transition-all border ${isDark ? 'bg-red-900/30 border-red-800 text-red-400 hover:bg-red-900/50' : 'bg-red-50 border-red-100 text-red-600 hover:bg-red-100'}`}>
            <X className="w-3 h-3" />
            Clear Selection
          </button>
        )}
      </div>
    </div>
  );
};

export default CalendarHeader;