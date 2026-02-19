import React from 'react';

const Wallpaper: React.FC = () => {
  return (
    <div 
      className="fixed inset-0 w-full h-full -z-10 bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900"
      style={{
        backgroundImage: `radial-gradient(circle at 20% 30%, rgba(79, 70, 229, 0.4) 0%, transparent 50%),
                          radial-gradient(circle at 80% 70%, rgba(147, 51, 234, 0.4) 0%, transparent 50%)`
      }}
    />
  );
};

export default Wallpaper;
