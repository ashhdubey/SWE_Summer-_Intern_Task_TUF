import React, { useState, useEffect } from 'react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, isSameMonth, isSameDay, addDays, isWithinInterval, isBefore } from 'date-fns';

const CalendarGrid = ({ currentDate, selectionStart, selectionEnd, hoverDate, onDateClick, setHoverDate, isDark, holidays }) => {
  const [animateState, setAnimateState] = useState(false);

  useEffect(() => {
    setAnimateState(true);
    const timer = setTimeout(() => setAnimateState(false), 300);
    return () => clearTimeout(timer);
  }, [currentDate]);

  const renderDays = () => {
    const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
    return (
      <div className="grid grid-cols-7 mb-4">
        {days.map((day, i) => (
          <div key={i} className={`text-center font-bold text-[10px] tracking-wider ${isDark ? 'text-neutral-500' : 'text-gray-400'}`}>
            {day}
          </div>
        ))}
      </div>
    );
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

    const rows = [];
    let days = [];
    let day = startDate;

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const cloneDay = day;
        const formattedDate = format(cloneDay, 'd');
        
        const annualDateKey = format(cloneDay, 'MM-dd');
        const exactDateKey = format(cloneDay, 'yyyy-MM-dd');
        const holiday = holidays[annualDateKey] || holidays[exactDateKey];

        const isSelectedStart = selectionStart && isSameDay(cloneDay, selectionStart);
        const isSelectedEnd = selectionEnd && isSameDay(cloneDay, selectionEnd);
        const isSelected = isSelectedStart || isSelectedEnd;
        
        let inRange = false;
        if (selectionStart && selectionEnd) {
          inRange = isWithinInterval(cloneDay, { start: selectionStart, end: selectionEnd });
        } else if (selectionStart && hoverDate && !selectionEnd) {
          const start = isBefore(hoverDate, selectionStart) ? hoverDate : selectionStart;
          const end = isBefore(hoverDate, selectionStart) ? selectionStart : hoverDate;
          inRange = isWithinInterval(cloneDay, { start, end });
        }

        const isCurrentMonth = isSameMonth(cloneDay, monthStart);
        const isActualToday = isSameDay(cloneDay, new Date());

        const rangeClass = inRange && !isSelected ? (isDark ? 'bg-orange-900/20 text-orange-400' : 'bg-blue-50 text-blue-600') : '';
        const textClass = !isCurrentMonth ? (isDark ? 'text-neutral-800' : 'text-gray-300') : isSelected ? 'text-white' : (isDark ? 'text-neutral-300' : 'text-gray-700');
        const highlightClass = isSelected ? (isDark ? 'bg-orange-500 shadow-md shadow-orange-500/20' : 'bg-blue-600 shadow-md shadow-blue-600/20') : (isDark ? 'hover:bg-neutral-800' : 'hover:bg-gray-100');
        const todayBorderClass = isActualToday && !isSelected ? `border ${isDark ? 'border-orange-500 text-orange-500' : 'border-blue-600 text-blue-600'}` : '';

        days.push(
          <div
            key={cloneDay.toString()}
            onClick={() => onDateClick(cloneDay, holiday)}
            onMouseEnter={() => setHoverDate(cloneDay)}
            title={holiday ? holiday.name : ''}
            className={`relative flex flex-col justify-start items-center h-12 cursor-pointer transition-all duration-150 text-sm font-semibold pt-1 ${rangeClass} ${textClass} hover:z-10`}
          >
            <span className={`flex items-center justify-center h-8 w-8 rounded-full z-10 transition-colors ${highlightClass} ${todayBorderClass}`}>
              {formattedDate}
            </span>
            {holiday && (
              <div className={`w-1 h-1 rounded-full mt-0.5 ${isSelected ? 'bg-white' : (isDark ? 'bg-orange-500' : 'bg-blue-500')}`}></div>
            )}
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(<div className="grid grid-cols-7 gap-y-1" key={day.toString()}>{days}</div>);
      days = [];
    }
    
    return (
      <div onMouseLeave={() => setHoverDate(null)} className={`transition-all duration-300 ease-in-out origin-top ${animateState ? 'opacity-0 -translate-y-2' : 'opacity-100 translate-y-0'}`}>
        {rows}
      </div>
    );
  };

  return <div>{renderDays()}{renderCells()}</div>;
};

export default CalendarGrid;