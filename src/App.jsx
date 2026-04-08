import React from 'react';
import CalendarWidget from './components/CalendarWidget';

function App() {
  return (
    // Removed the hardcoded background color so the widget can control it!
    <div className="min-h-screen p-4 md:p-8 transition-colors duration-300">
      <div className="max-w-5xl mx-auto">
        <CalendarWidget />
      </div>
    </div>
  );
}

export default App;