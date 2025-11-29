import React, { useState, useEffect, useRef } from 'react';
import ReactDatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { cn } from '../../lib/utils';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import './datepicker-custom.css';

interface DatePickerProps {
  date: Date | null;
  setDate: (date: Date | null) => void;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
}

export function DatePicker({
  date,
  setDate,
  disabled = false,
  className,
  placeholder = 'Select date',
}: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState<Date>(date || new Date());
  const [currentView, setCurrentView] = useState<'calendar' | 'month' | 'year'>('calendar');
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Update the view date when the selected date changes
  useEffect(() => {
    if (date) {
      setViewDate(new Date(date));
    }
  }, [date]);

  const handleChange = (date: Date | null) => {
    setDate(date);
    setIsOpen(false);
    setCurrentView('calendar');
  };

  const handleInputClick = () => {
    if (!disabled) {
      setIsOpen(!isOpen);
      setCurrentView('calendar');
    }
  };

  const handleYearClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentView('year');
  };

  const handleMonthClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentView('month');
  };

  const handleYearSelect = (year: number) => {
    const newDate = new Date(viewDate);
    newDate.setFullYear(year);
    setViewDate(newDate);
    setCurrentView('month');
  };

  const handleMonthSelect = (month: number) => {
    const newDate = new Date(viewDate);
    newDate.setMonth(month);
    setViewDate(newDate);
    setCurrentView('calendar');
  };

  // Close pickers when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setCurrentView('calendar');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Generate years for the year picker (current year ± 100 years)
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 201 }, (_, i) => currentYear - 100 + i);
  
  // Month names for the month picker
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Custom header for the date picker
  const renderCustomHeader = ({
    date,
    decreaseMonth,
    increaseMonth,
    prevMonthButtonDisabled,
    nextMonthButtonDisabled,
  }: any) => {
    const year = date.getFullYear();
    const month = months[date.getMonth()];
    
    return (
      <div className="custom-datepicker-header">
        <button 
          type="button" 
          className="prev-month-btn" 
          onClick={decreaseMonth} 
          disabled={prevMonthButtonDisabled}
        >
          <ChevronLeft size={18} />
        </button>
        
        <div className="month-year-selectors">
          <button 
            type="button" 
            className="month-selector" 
            onClick={handleMonthClick}
          >
            <span>{month}</span>
            <ChevronDown size={14} />
          </button>
          
          <button 
            type="button" 
            className="year-selector" 
            onClick={handleYearClick}
          >
            <span>{year}</span>
            <ChevronDown size={14} />
          </button>
        </div>
        
        <button 
          type="button" 
          className="next-month-btn" 
          onClick={increaseMonth} 
          disabled={nextMonthButtonDisabled}
        >
          <ChevronRight size={18} />
        </button>
      </div>
    );
  };

  return (
    <div className="relative" ref={containerRef}>
      <div className="datepicker-input-container">
        <input
          type="text"
          readOnly
          placeholder={placeholder}
          value={date ? date.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }) : ''}
          onClick={handleInputClick}
          className={cn(
            'w-full rounded-lg border border-gray-200 bg-white/50 px-4 py-3 pl-10 text-gray-900 backdrop-blur-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-gray-700 dark:bg-gray-900/50 dark:text-white dark:placeholder:text-gray-500 dark:focus:border-blue-400 dark:focus:ring-blue-400/30',
            disabled && 'opacity-60 cursor-not-allowed',
            className
          )}
          disabled={disabled}
        />
        <div className="pointer-events-none absolute left-3 top-3.5 h-5 w-5 text-gray-500 dark:text-gray-400">
          <Calendar className="h-full w-full" />
        </div>
      </div>

      {isOpen && (
        <div className="datepicker-dropdown">
          {currentView === 'calendar' && (
            <div className="calendar-view">
              {/* Calendar Header */}
              <div className="calendar-header">
                <button 
                  className="prev-month-btn" 
                  onClick={() => {
                    const newDate = new Date(viewDate);
                    newDate.setMonth(newDate.getMonth() - 1);
                    setViewDate(newDate);
                  }}
                >
                  <ChevronLeft size={18} />
                </button>
                
                <div className="month-year-selectors">
                  <button 
                    className="month-selector" 
                    onClick={handleMonthClick}
                  >
                    <span>{months[viewDate.getMonth()]}</span>
                    <ChevronDown size={14} />
                  </button>
                  
                  <button 
                    className="year-selector" 
                    onClick={handleYearClick}
                  >
                    <span>{viewDate.getFullYear()}</span>
                    <ChevronDown size={14} />
                  </button>
                </div>
                
                <button 
                  className="next-month-btn" 
                  onClick={() => {
                    const newDate = new Date(viewDate);
                    newDate.setMonth(newDate.getMonth() + 1);
                    setViewDate(newDate);
                  }}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
              
              {/* Weekday Headers */}
              <div className="weekday-header">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                  <div key={day} className="weekday">{day}</div>
                ))}
              </div>
              
              {/* Calendar Days */}
              <div className="calendar-days">
                {(() => {
                  const days = [];
                  const year = viewDate.getFullYear();
                  const month = viewDate.getMonth();
                  
                  // First day of month in the week
                  const firstDay = new Date(year, month, 1).getDay();
                  
                  // Days in previous month
                  const daysInPrevMonth = new Date(year, month, 0).getDate();
                  
                  // Days in current month
                  const daysInMonth = new Date(year, month + 1, 0).getDate();
                  
                  // Previous month days
                  for (let i = firstDay - 1; i >= 0; i--) {
                    const day = daysInPrevMonth - i;
                    days.push(
                      <button
                        key={`prev-${day}`}
                        className="day outside-month"
                        onClick={() => {
                          const newDate = new Date(year, month - 1, day);
                          setDate(newDate);
                          setIsOpen(false);
                        }}
                      >
                        {day}
                      </button>
                    );
                  }
                  
                  // Current month days
                  for (let day = 1; day <= daysInMonth; day++) {
                    const currentDate = new Date(year, month, day);
                    const isToday = 
                      currentDate.getDate() === new Date().getDate() &&
                      currentDate.getMonth() === new Date().getMonth() &&
                      currentDate.getFullYear() === new Date().getFullYear();
                    
                    const isSelected = 
                      date &&
                      currentDate.getDate() === date.getDate() &&
                      currentDate.getMonth() === date.getMonth() &&
                      currentDate.getFullYear() === date.getFullYear();
                    
                    days.push(
                      <button
                        key={`current-${day}`}
                        className={cn(
                          "day",
                          isToday && "today",
                          isSelected && "selected"
                        )}
                        onClick={() => {
                          const newDate = new Date(year, month, day);
                          setDate(newDate);
                          setIsOpen(false);
                        }}
                      >
                        {day}
                      </button>
                    );
                  }
                  
                  // Calculate how many days from next month we need
                  const daysNeeded = 42 - days.length; // 6 rows of 7 days
                  
                  // Next month days
                  for (let day = 1; day <= daysNeeded; day++) {
                    days.push(
                      <button
                        key={`next-${day}`}
                        className="day outside-month"
                        onClick={() => {
                          const newDate = new Date(year, month + 1, day);
                          setDate(newDate);
                          setIsOpen(false);
                        }}
                      >
                        {day}
                      </button>
                    );
                  }
                  
                  return days;
                })()}
              </div>
            </div>
          )}

          {currentView === 'month' && (
            <div className="month-picker-view">
              <div className="picker-header">
                <h4>Select Month</h4>
              </div>
              <div className="month-grid">
                {months.map((month, index) => (
                  <button
                    key={month}
                    className={cn(
                      "month-item",
                      viewDate.getMonth() === index && "selected",
                      new Date().getMonth() === index && 
                      new Date().getFullYear() === viewDate.getFullYear() && 
                      "current"
                    )}
                    onClick={() => handleMonthSelect(index)}
                  >
                    {month}
                  </button>
                ))}
              </div>
            </div>
          )}

          {currentView === 'year' && (
            <div className="year-picker-view">
              <div className="picker-header">
                <h4>Select Year</h4>
              </div>
              <div className="year-grid">
                {years.map((year) => (
                  <button
                    key={year}
                    className={cn(
                      "year-item",
                      viewDate.getFullYear() === year && "selected",
                      new Date().getFullYear() === year && "current"
                    )}
                    onClick={() => handleYearSelect(year)}
                  >
                    {year}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
} 