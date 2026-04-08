import React, { useState, useEffect } from 'react';
import { addMonths, subMonths, isBefore, startOfMonth, endOfMonth, eachDayOfInterval, isWeekend, getDay, setYear } from 'date-fns';
import CalendarHeader from './CalendarHeader';
import CalendarGrid from './CalendarGrid';
import NotesPanel from './NotesPanel';
import { INDIAN_MONTHS, NATIONAL_HOLIDAYS } from '../utils/calendarData';

const CalendarWidget = () => {
  const [currentDate, setCurrentDate] = useState(new Date('2026-01-01T00:00:00')); 
  const [selectionStart, setSelectionStart] = useState(null);
  const [selectionEnd, setSelectionEnd] = useState(null);
  const [hoverDate, setHoverDate] = useState(null);
  const [activeHoliday, setActiveHoliday] = useState(null);
  const [isDark, setIsDark] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  // Modal State
  const [showSetup, setShowSetup] = useState(() => !localStorage.getItem('work_days'));
  const [workDays, setWorkDays] = useState(() => parseInt(localStorage.getItem('work_days')) || 5);
  const [freeDaysCount, setFreeDaysCount] = useState(0);

  // 1. Loading Screen Effect
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  // 2. Background Sync
  useEffect(() => {
    document.body.style.backgroundColor = isDark ? '#000000' : '#f3f4f6';
    document.body.style.transition = 'background-color 0.3s ease';
  }, [isDark]);

  useEffect(() => {
    const start = startOfMonth(currentDate);
    const end = endOfMonth(currentDate);
    const daysInMonth = eachDayOfInterval({ start, end });
    
    let offDays = 0;
    daysInMonth.forEach(day => {
      const dayOfWeek = getDay(day);
      const dateStr = `${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
      const fullDateStr = `${day.getFullYear()}-${dateStr}`;
      
      const isHoliday = NATIONAL_HOLIDAYS[dateStr] || NATIONAL_HOLIDAYS[fullDateStr];
      const isWeekendOff = workDays === 5 ? isWeekend(day) : dayOfWeek === 0;

      if (isWeekendOff || isHoliday) offDays++;
    });
    setFreeDaysCount(offDays);
  }, [currentDate, workDays]);

  const saveSetup = (days) => {
    setWorkDays(days);
    localStorage.setItem('work_days', days);
    setShowSetup(false);
  };

  const nextMonth = () => { setCurrentDate(addMonths(currentDate, 1)); setActiveHoliday(null); };
  const prevMonth = () => { setCurrentDate(subMonths(currentDate, 1)); setActiveHoliday(null); };
  const jumpToToday = () => { setCurrentDate(new Date()); setActiveHoliday(null); };
  const changeYear = (year) => { setCurrentDate(setYear(currentDate, year)); setActiveHoliday(null); };
  
  const clearDates = () => {
    setSelectionStart(null);
    setSelectionEnd(null);
    setHoverDate(null);
    setActiveHoliday(null);
  };

  const onDateClick = (day, holidayData) => {
    if (holidayData) {
      setActiveHoliday(holidayData);
    } else if (!selectionStart || (selectionStart && selectionEnd)) {
      setActiveHoliday(null);
    }

    if (!selectionStart || (selectionStart && selectionEnd)) {
      setSelectionStart(day);
      setSelectionEnd(null);
    } else if (selectionStart && !selectionEnd) {
      if (isBefore(day, selectionStart)) {
        setSelectionEnd(selectionStart);
        setSelectionStart(day);
      } else {
        setSelectionEnd(day);
      }
    }
  };

  const currentMonthData = INDIAN_MONTHS[currentDate.getMonth()];
  const displayImage = activeHoliday ? activeHoliday.img : currentMonthData.img;
  const displayPlace = activeHoliday ? activeHoliday.name : currentMonthData.place;
  const displayTheme = activeHoliday ? "National Holiday" : currentMonthData.theme;

  // --- Loading Screen ---
  if (isLoading) {
    return (
      <div className={`fixed inset-0 flex flex-col items-center justify-center z-[100] ${isDark ? 'bg-black' : 'bg-gray-100'}`}>
        <div className="flex items-center gap-2 animate-pulse">
           <span className={`text-4xl font-black tracking-tighter ${isDark ? 'text-white' : 'text-gray-900'}`}>
            take<span className="text-orange-500 italic">U</span>forward
          </span>
        </div>
        <div className="mt-4 w-48 h-1 bg-neutral-800 rounded-full overflow-hidden">
          <div className="h-full bg-orange-500 animate-[loading_1.5s_ease-in-out]"></div>
        </div>
      </div>
    );
  }

  if (showSetup) {
    return (
      <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4">
        <div className="bg-[#111] border border-neutral-800 p-8 rounded-xl max-w-md w-full text-center">
          <h2 className="text-2xl font-bold text-white mb-2">Welcome to your Calendar</h2>
          <p className="text-neutral-400 mb-8">To calculate your schedule accurately, how many days a week do you usually work or study?</p>
          <div className="flex gap-4 justify-center">
            <button onClick={() => saveSetup(5)} className="px-6 py-3 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg font-semibold transition">5 Days</button>
            <button onClick={() => saveSetup(6)} className="px-6 py-3 bg-orange-600 hover:bg-orange-500 text-white rounded-lg font-semibold transition">6 Days</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`max-w-4xl mx-auto shadow-[0_20px_50px_rgba(0,0,0,0.3)] overflow-hidden mt-8 border rounded-xl transition-all duration-300 
      ${isDark 
        ? 'bg-[#0e0e0e] border-neutral-700 ring-1 ring-white/5' 
        : 'bg-white border-gray-300 ring-1 ring-black/5'}`}>
      
      <div className={`text-center py-2 text-xs font-bold uppercase tracking-widest ${isDark ? 'bg-neutral-900 text-orange-500' : 'bg-gray-200 text-blue-600'}`}>
        You have {freeDaysCount} days off this month. Grind hard, rest well.
      </div>

      <div className="h-64 sm:h-80 w-full relative overflow-hidden">
        <img 
          key={displayImage} 
          src={displayImage} 
          alt={displayPlace} 
          className="w-full h-full object-cover transition-opacity duration-700 animate-[fadeIn_0.5s_ease-in-out]"
        />
        <div className={`absolute inset-0 bg-gradient-to-t ${isDark ? 'from-[#0e0e0e]' : 'from-white'} to-transparent opacity-90`}></div>
        
        <div className="absolute bottom-6 left-8 z-10">
          <p className={`text-sm font-bold tracking-widest uppercase mb-1 ${isDark ? 'text-orange-400' : 'text-blue-600'}`}>{displayTheme}</p>
          <h2 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{displayPlace}</h2>
        </div>
      </div>

      <div className="flex flex-col md:flex-row">
        <NotesPanel isDark={isDark} />
        <div className={`flex-[1.8] p-8 ${isDark ? 'bg-[#0e0e0e]' : 'bg-white'}`}>
          <CalendarHeader 
            currentDate={currentDate}
            prevMonth={prevMonth}
            nextMonth={nextMonth}
            changeYear={changeYear}
            jumpToToday={jumpToToday}
            clearDates={clearDates}
            hasSelection={!!selectionStart}
            isDark={isDark}
            toggleTheme={() => setIsDark(!isDark)}
          />
          <CalendarGrid 
            currentDate={currentDate}
            selectionStart={selectionStart}
            selectionEnd={selectionEnd}
            hoverDate={hoverDate}
            onDateClick={onDateClick}
            setHoverDate={setHoverDate}
            isDark={isDark}
            holidays={NATIONAL_HOLIDAYS}
          />
        </div>
      </div>

      {/* Footer Section with Portfolio and GitHub Links */}
      <div className={`flex flex-col items-center py-4 border-t gap-2 transition-colors ${isDark ? 'border-neutral-800' : 'border-gray-200'}`}>
        <div className={`text-sm tracking-wide ${isDark ? 'text-neutral-400' : 'text-gray-500'}`}>
          Built with <span className="text-red-500">❤️</span> by{' '}
          <a 
            href="https://ashhdubey.netlify.app/" 
            target="_blank" 
            rel="noopener noreferrer" 
            className={`font-bold hover:underline ${isDark ? 'text-white' : 'text-gray-800'}`}
          >
            Ashish Dubey
          </a>
        </div>
        
        <a 
          href="https://github.com/ashhdubey" 
          target="_blank" 
          rel="noopener noreferrer"
          className={`flex items-center gap-2 text-sm transition-opacity hover:opacity-70 ${isDark ? 'text-neutral-400' : 'text-gray-500'}`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>
          </svg>
          GitHub Profile
        </a>
      </div>
    </div>
  );
};

export default CalendarWidget;