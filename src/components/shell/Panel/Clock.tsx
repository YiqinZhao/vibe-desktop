import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';

export const Clock: React.FC = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000 * 30); // Update every 30 seconds to stay relatively accurate to the minute

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex items-center px-4 h-full text-sm font-medium text-white/90">
      {format(time, 'HH:mm')}
    </div>
  );
};
