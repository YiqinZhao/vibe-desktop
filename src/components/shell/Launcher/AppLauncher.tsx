import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDesktopStore } from '../../../store/desktopStore';

export const AppLauncher: React.FC = () => {
  const { isLauncherOpen, toggleLauncher } = useDesktopStore();

  return (
    <AnimatePresence>
      {isLauncherOpen && (
        <>
          {/* Backdrop to close launcher */}
          <div 
            className="fixed inset-0 z-[998]"
            onClick={() => toggleLauncher(false)}
          />
          
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed bottom-14 left-2 w-96 h-[500px] bg-black/60 backdrop-blur-xl border border-white/10 rounded-xl z-[999] overflow-hidden flex flex-col shadow-2xl"
          >
            <div className="p-4 border-b border-white/10">
              <input
                type="text"
                placeholder="Search apps..."
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50 transition-colors"
                autoFocus
              />
            </div>
            
            <div className="flex-1 overflow-y-auto p-4">
              <div className="grid grid-cols-1 gap-1">
                {/* Apps will go here in Task 3 */}
                <div className="text-white/50 text-center py-8">
                  No apps found
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
