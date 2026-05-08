import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { BarChart3, Users, Eye, Clock, Download, Activity, AlertTriangle, ArrowUpRight, ArrowDownRight, Smartphone, Monitor } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AnalyticsCard from '@/components/admin/analytics/AnalyticsCard';
import AnalyticsTable from '@/components/admin/analytics/AnalyticsTable';
import { exportToCSV, exportToPDF } from '@/lib/exportUtils';
import { PieChart, Pie, Cell, Tooltip as PieTooltip, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const AdminAnalyticsPage = () => {
  const [period, setPeriod] = useState('30days');
  const [stats, setStats] = useState({ 
    pageViews: 0, prevPageViews: 0,
    sessions: 0, prevSessions: 0,
    events: 0, prevEvents: 0,
    activeVisitors: 0 
  });
  const [chartData, setChartData] = useState([]);
  const [topPages, setTopPages] = useState([]);
  const [recentEvents, setRecentEvents] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [performanceMetrics, setPerformanceMetrics] = useState({ lcp: 0, fid: 0, cls: 0 });
  const [loading, setLoading] = useState(true);

  // Colors for Pie Charts
  const PIE_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#F43F5E'];
  const deviceData = [
    { name: 'Mobile', value: 68 }, 
    { name: 'Desktop', value: 27 }, 
    { name: 'Tablet', value: 5 }
  ];
  const trafficSources = [
    { name: 'Organic Search', value: 45 },
    { name: 'Direct', value: 30 },
    { name: 'Social', value: 20 },
    { name: 'Referral', value: 5 }
  ];

  useEffect(() => {
    fetchAnalyticsData();
    
    // Simulate real-time auto-refresh every 10 seconds for active visitors & events
    const interval = setInterval(() => {
      setStats(prev => ({
        ...prev,
        activeVisitors: Math.floor(Math.random() * 15) + 5,
        pageViews: prev.pageViews + Math.floor(Math.random() * 3)
      }));
      
      // Simulate new event feed
      const newEvents = ['navigation_click', 'scroll_depth', 'button_click'];
      const randomEvent = {
        event_name: newEvents[Math.floor(Math.random() * newEvents.length)],
        event_label: 'Auto-tracked',
        created_at: new Date().toISOString()
      };
      setRecentEvents(prev => [randomEvent, ...prev].slice(0, 10));
    }, 10000);

    // Mock initial performance metrics
    setPerformanceMetrics({
      lcp: 1.8, // Target < 2.5s
      fid: 45,  // Target < 100ms
      cls: 0.04 // Target < 0.1
    });

    // Mock Alerts
    setAlerts([
      { id: 1, type: 'warning', message: 'High bounce rate detected on /berita (82%)', time: '10m ago' },
      { id: 2, type: 'success', message: 'Traffic spike: +150% visitors compared to yesterday', time: '1h ago' },
      { id: 3, type: 'error', message: 'LCP degraded on /galeri (3.2s)', time: '2h ago' }
    ]);

    return () => clearInterval(interval);
  }, [period]);

  const fetchAnalyticsData = async () => {
    setLoading(true);
    try {
      // Mocking fetch with realistic current vs previous period data
      setStats({
        pageViews: 12450, prevPageViews: 10200,
        sessions: 8200, prevSessions: 7800,
        events: 45000, prevEvents: 46000,
        activeVisitors: 12
      });

      const dummyChart = Array.from({length: 14}).map((_, i) => ({
        name: `Day ${i+1}`,
        current: Math.floor(Math.random() * 1000) + 500,
        previous: Math.floor(Math.random() * 900) + 400
      }));
      setChartData(dummyChart);

      setTopPages([
        { path: '/', views: 4200, avgTime: '2m 10s', bounceRate: '35%' },
        { path: '/psb', views: 2850, avgTime: '3m 45s', bounceRate: '20%' },
        { path: '/galeri', views: 1430, avgTime: '1m 20s', bounceRate: '45%' },
        { path: '/berita', views: 980, avgTime: '2m 30s', bounceRate: '82%' },
      ]);

      setRecentEvents([
        { event_name: 'page_view', event_label: '/psb', created_at: new Date().toISOString() },
        { event_name: 'form_submission', event_label: 'Contact Form', created_at: new Date().toISOString() },
      ]);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = (type) => {
    if (type === 'csv') exportToCSV(topPages, 'analytics-top-pages');
    if (type === 'pdf') exportToPDF();
  };

  const calculateTrend = (current, previous) => {
    if (!previous) return { value: 0, isPositive: true };
    const diff = current - previous;
    const percent = (diff / previous) * 100;
    return {
      value: Math.abs(percent).toFixed(1),
      isPositive: diff >= 0
    };
  };

  const pvTrend = calculateTrend(stats.pageViews, stats.prevPageViews);
  const sessionTrend = calculateTrend(stats.sessions, stats.prevSessions);
  const eventTrend = calculateTrend(stats.events, stats.prevEvents);

  const getMetricColor = (value, target, type = 'lower_is_better') => {
    if (type === 'lower_is_better') {
      return value <= target ? 'text-green-600' : 'text-red-600';
    }
    return value >= target ? 'text-green-600' : 'text-red-600';
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-gray-900">
            <BarChart3 className="w-7 h-7 text-blue-600" />
            Real-Time Analytics
          </h1>
          <p className="text-gray-500 text-sm mt-1">Live monitoring, performance, and trends.</p>
        </div>
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-full text-sm font-bold shadow-inner border border-green-200">
             <Activity className="w-4 h-4 animate-pulse" /> {stats.activeVisitors} Active Now
          </div>
          <select 
            value={period} 
            onChange={(e) => setPeriod(e.target.value)}
            className="border border-gray-300 rounded-lg text-sm px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
          >
            <option value="today">Today vs Yesterday</option>
            <option value="7days">This Week vs Last Week</option>
            <option value="30days">This Month vs Last Month</option>
          </select>
          <Button onClick={() => handleExport('csv')} variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" /> Export
          </Button>
        </div>
      </div>

      {/* Alerts Section */}
      {alerts.length > 0 && (
        <div className="flex flex-col gap-2">
          {alerts.map((alert) => (
            <div key={alert.id} className={`flex items-center gap-3 p-3 rounded-lg border ${
              alert.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' :
              alert.type === 'warning' ? 'bg-amber-50 border-amber-200 text-amber-800' :
              'bg-emerald-50 border-emerald-200 text-emerald-800'
            }`}>
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm font-medium flex-1">{alert.message}</span>
              <span className="text-xs opacity-75">{alert.time}</span>
            </div>
          ))}
        </div>
      )}

      {/* Top Metrics Cards with Sparklines (Simulated with simple trends) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Page Views</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats.pageViews.toLocaleString()}</h3>
            </div>
            <div className={`flex items-center gap-1 text-sm font-semibold px-2 py-1 rounded-md ${pvTrend.isPositive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
              {pvTrend.isPositive ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
              {pvTrend.value}%
            </div>
          </div>
          <div className="h-12 mt-4 opacity-50">
             <ResponsiveContainer width="100%" height="100%">
               <LineChart data={chartData}>
                 <Line type="monotone" dataKey="current" stroke="#3B82F6" strokeWidth={2} dot={false} />
               </LineChart>
             </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Sessions</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats.sessions.toLocaleString()}</h3>
            </div>
            <div className={`flex items-center gap-1 text-sm font-semibold px-2 py-1 rounded-md ${sessionTrend.isPositive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
              {sessionTrend.isPositive ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
              {sessionTrend.value}%
            </div>
          </div>
          <div className="h-12 mt-4 opacity-50">
             <ResponsiveContainer width="100%" height="100%">
               <LineChart data={chartData}>
                 <Line type="monotone" dataKey="current" stroke="#10B981" strokeWidth={2} dot={false} />
               </LineChart>
             </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Events</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats.events.toLocaleString()}</h3>
            </div>
            <div className={`flex items-center gap-1 text-sm font-semibold px-2 py-1 rounded-md ${eventTrend.isPositive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
              {eventTrend.isPositive ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
              {eventTrend.value}%
            </div>
          </div>
          <div className="h-12 mt-4 opacity-50">
             <ResponsiveContainer width="100%" height="100%">
               <LineChart data={chartData}>
                 <Line type="monotone" dataKey="current" stroke="#8B5CF6" strokeWidth={2} dot={false} />
               </LineChart>
             </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Main Charts & Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Traffic Comparison</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} dx={-10} />
                <Tooltip 
                  contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                />
                <Line type="monotone" dataKey="current" name="Current Period" stroke="#3B82F6" strokeWidth={3} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 6}} />
                <Line type="monotone" dataKey="previous" name="Previous Period" stroke="#9CA3AF" strokeWidth={2} strokeDasharray="5 5" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Real-time Event Feed */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col h-[400px]">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-gray-900">Live Event Feed</h3>
            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full animate-pulse">Live</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-3 pr-2">
             {recentEvents.length === 0 ? <p className="text-sm text-gray-500">Waiting for events...</p> : 
               recentEvents.map((ev, i) => (
                 <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 hover:bg-gray-100 transition-colors rounded-lg border border-gray-100">
                    <Activity className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-gray-800 truncate">{ev.event_name}</p>
                      <p className="text-xs text-gray-500 truncate">{ev.event_label}</p>
                    </div>
                    <span className="text-[10px] text-gray-400 whitespace-nowrap">Now</span>
                 </div>
               ))
             }
          </div>
        </div>
      </div>

      {/* Breakdown and Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Device Breakdown */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
           <h3 className="text-lg font-bold text-gray-900 mb-4">Device Breakdown</h3>
           <div className="h-48 relative">
             <ResponsiveContainer width="100%" height="100%">
               <PieChart>
                 <Pie data={deviceData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                   {deviceData.map((entry, index) => (
                     <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                   ))}
                 </Pie>
                 <PieTooltip />
               </PieChart>
             </ResponsiveContainer>
             <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                <Smartphone className="w-6 h-6 text-gray-400" />
             </div>
           </div>
           <div className="flex justify-center gap-4 mt-2">
             {deviceData.map((item, i) => (
               <div key={i} className="flex items-center gap-1.5 text-sm">
                 <span className="w-3 h-3 rounded-full" style={{backgroundColor: PIE_COLORS[i]}}></span>
                 <span className="text-gray-600">{item.name}</span>
               </div>
             ))}
           </div>
        </div>

        {/* Traffic Sources */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
           <h3 className="text-lg font-bold text-gray-900 mb-4">Traffic Sources</h3>
           <div className="space-y-4 mt-6">
             {trafficSources.map((source, i) => (
               <div key={i}>
                 <div className="flex justify-between text-sm mb-1">
                   <span className="font-medium text-gray-700">{source.name}</span>
                   <span className="text-gray-500">{source.value}%</span>
                 </div>
                 <div className="w-full bg-gray-100 rounded-full h-2">
                   <div className="h-2 rounded-full" style={{width: `${source.value}%`, backgroundColor: PIE_COLORS[i]}}></div>
                 </div>
               </div>
             ))}
           </div>
        </div>

        {/* PageSpeed & Web Vitals */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col">
           <div className="flex justify-between items-center mb-6">
             <h3 className="text-lg font-bold text-gray-900">Core Web Vitals</h3>
             <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full font-medium">Passing</span>
           </div>
           
           <div className="space-y-5 flex-1">
             <div>
               <div className="flex justify-between text-sm mb-1">
                 <span className="text-gray-600" title="Largest Contentful Paint">LCP (&lt;2.5s)</span>
                 <span className={`font-bold ${getMetricColor(performanceMetrics.lcp, 2.5)}`}>{performanceMetrics.lcp}s</span>
               </div>
               <div className="w-full bg-gray-100 rounded-full h-1.5"><div className="bg-blue-500 h-1.5 rounded-full" style={{width: '72%'}}></div></div>
             </div>
             
             <div>
               <div className="flex justify-between text-sm mb-1">
                 <span className="text-gray-600" title="First Input Delay">FID (&lt;100ms)</span>
                 <span className={`font-bold ${getMetricColor(performanceMetrics.fid, 100)}`}>{performanceMetrics.fid}ms</span>
               </div>
               <div className="w-full bg-gray-100 rounded-full h-1.5"><div className="bg-emerald-500 h-1.5 rounded-full" style={{width: '45%'}}></div></div>
             </div>

             <div>
               <div className="flex justify-between text-sm mb-1">
                 <span className="text-gray-600" title="Cumulative Layout Shift">CLS (&lt;0.1)</span>
                 <span className={`font-bold ${getMetricColor(performanceMetrics.cls, 0.1)}`}>{performanceMetrics.cls}</span>
               </div>
               <div className="w-full bg-gray-100 rounded-full h-1.5"><div className="bg-amber-500 h-1.5 rounded-full" style={{width: '40%'}}></div></div>
             </div>
           </div>

           <div className="mt-4 pt-4 border-t border-gray-100 flex gap-4 text-center">
             <div className="flex-1">
               <p className="text-xs text-gray-500 mb-1">Mobile Score</p>
               <p className="text-xl font-bold text-orange-500">88</p>
             </div>
             <div className="flex-1 border-l border-gray-100">
               <p className="text-xs text-gray-500 mb-1">Desktop Score</p>
               <p className="text-xl font-bold text-green-500">96</p>
             </div>
           </div>
        </div>
      </div>

      {/* Top Pages Data Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">Top Pages Performance</h3>
        </div>
        <AnalyticsTable 
          columns={[
            { header: 'Page Path', key: 'path' },
            { header: 'Page Views', key: 'views' },
            { header: 'Avg Engagement Time', key: 'avgTime' },
            { header: 'Bounce Rate', key: 'bounceRate' }
          ]} 
          data={topPages} 
        />
      </div>
    </div>
  );
};

export default AdminAnalyticsPage;