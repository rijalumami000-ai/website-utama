import React, { useState, useEffect } from 'react';
import { Activity, X, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

const AnalyticsDebugger = () => {
  const [events, setEvents] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!import.meta.env.DEV) return;

    const handleDebugEvent = (e) => {
      setEvents((prev) => [e.detail, ...prev].slice(0, 15)); // Keep last 15
    };

    window.addEventListener('analytics_debug', handleDebugEvent);
    return () => window.removeEventListener('analytics_debug', handleDebugEvent);
  }, []);

  if (!import.meta.env.DEV) return null;

  const exportLogs = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(events, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", "analytics_debug_logs.json");
    dlAnchorElem.click();
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 bg-slate-900 text-white p-3 rounded-full shadow-xl z-[9999] hover:bg-slate-800 flex items-center gap-2 text-xs font-mono"
      >
        <Activity className="w-4 h-4 text-green-400" /> Debug
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 w-[350px] bg-slate-900 text-slate-300 rounded-xl shadow-2xl z-[9999] overflow-hidden border border-slate-700 font-mono text-xs flex flex-col max-h-[500px]">
      <div className="flex items-center justify-between p-3 bg-slate-950 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-green-400" />
          <span className="font-bold text-white">Analytics Debugger</span>
        </div>
        <div className="flex gap-2">
          <button onClick={exportLogs} className="hover:text-white"><Download className="w-4 h-4" /></button>
          <button onClick={() => setIsOpen(false)} className="hover:text-white"><X className="w-4 h-4" /></button>
        </div>
      </div>
      <div className="p-3 overflow-y-auto flex-1 flex flex-col gap-2 bg-slate-900">
        {events.length === 0 ? (
          <p className="text-slate-500 italic text-center py-4">Waiting for events...</p>
        ) : (
          events.map((ev, i) => (
            <div key={i} className="bg-slate-800 rounded p-2 border border-slate-700">
              <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                <span className="text-blue-400 font-bold">{ev.type.toUpperCase()}</span>
                <span>{new Date(ev.timestamp).toLocaleTimeString()}</span>
              </div>
              {ev.type === 'page_view' ? (
                <div>View: <span className="text-white">{ev.pagePath}</span></div>
              ) : (
                <div className="grid grid-cols-2 gap-1">
                  <div>Name: <span className="text-white">{ev.eventName}</span></div>
                  <div>Category: <span className="text-white">{ev.eventCategory}</span></div>
                  <div className="col-span-2">Label: <span className="text-white">{ev.eventLabel}</span></div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AnalyticsDebugger;