import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from 'lucide-react';
import { useDesktopStore, AppMetadata } from '../../../store/desktopStore';
import { useWindowStore } from '../../../store/useWindowStore';
import { useAuthStore } from '../../../store/authStore';

export const AppLauncher: React.FC = () => {
  const { isLauncherOpen, toggleLauncher, apps, fetchApps } = useDesktopStore();
  const { currentUser, logout } = useAuthStore();
  const addWindow = useWindowStore((state) => state.addWindow);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (isLauncherOpen) {
      fetchApps();
    }
  }, [isLauncherOpen, fetchApps]);

  const filteredApps = useMemo(() => {
    if (!search) return apps;
    const term = search.toLowerCase();
    return apps.filter(app => 
      app.name.toLowerCase().includes(term) || 
      app.description.toLowerCase().includes(term)
    );
  }, [apps, search]);

  const handleLaunch = async (app: AppMetadata) => {
    const result = await (window as any).electronAPI.app.launch(app.command, app.name);
    
    if (result && result.pid) {
      addWindow({
        id: `app-${result.pid}-${Date.now()}`,
        title: app.name,
        type: 'native',
        pid: result.pid,
        command: app.command,
        position: { x: 150, y: 150 },
        dimensions: { width: 800, height: 600 }
      });
    }

    toggleLauncher(false);
    setSearch('');
  };

  const handleLogout = async () => {
    await (window as any).electronAPI.session.logout();
    logout();
    toggleLauncher(false);
  };

  return (
    <AnimatePresence>
      {isLauncherOpen && (
        <>
          {/* Backdrop to close launcher */}
          <div 
            className="fixed inset-0 z-[998]"
            onClick={() => {
              toggleLauncher(false);
              setSearch('');
            }}
          />
          
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed bottom-14 left-2 w-96 h-[550px] bg-black/60 backdrop-blur-xl border border-white/10 rounded-xl z-[999] overflow-hidden flex flex-col shadow-2xl"
          >
            <div className="p-4 border-b border-white/10">
              <input
                type="text"
                placeholder="Search apps..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50 transition-colors"
                autoFocus
              />
            </div>
            
            <div className="flex-1 overflow-y-auto p-2">
              <div className="grid grid-cols-1 gap-1">
                {filteredApps.map((app) => {
                  const IconComponent = (Icons as any)[app.icon] || Icons.HelpCircle;
                  return (
                    <button
                      key={app.id}
                      onClick={() => handleLaunch(app)}
                      className="flex items-center gap-4 p-3 rounded-lg hover:bg-white/10 transition-colors text-left group"
                    >
                      <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-white/70 group-hover:text-white transition-colors">
                        <IconComponent size={24} />
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <div className="text-sm font-medium text-white truncate">
                          {app.name}
                        </div>
                        <div className="text-xs text-white/40 truncate">
                          {app.description}
                        </div>
                      </div>
                    </button>
                  );
                })}
                
                {filteredApps.length === 0 && (
                  <div className="text-white/50 text-center py-8 text-sm">
                    No apps found for "{search}"
                  </div>
                )}
              </div>
            </div>

            {/* Footer with User info and Logout */}
            <div className="p-2 bg-white/5 border-t border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3 px-3 py-2">
                <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-xs">
                  {currentUser?.[0].toUpperCase() || 'U'}
                </div>
                <div className="text-sm font-medium text-white/80">
                  {currentUser || 'User'}
                </div>
              </div>
              
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-red-500/20 text-white/60 hover:text-red-400 transition-colors text-sm font-medium"
              >
                <Icons.LogOut size={16} />
                <span>Log Out</span>
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
