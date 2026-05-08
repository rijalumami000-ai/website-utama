import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { getSecurityLogs } from '@/utils/securityLogger';
import { Button } from '@/components/ui/button';
import { Loader2, Download, ShieldAlert } from 'lucide-react';
import { exportToCSV } from '@/lib/exportUtils.js';

const AdminSecurityLogPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const limit = 20;

  useEffect(() => {
    fetchLogs();
  }, [page]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const { logs: data, count } = await getSecurityLogs(limit, page * limit);
      setLogs(data || []);
      setTotalCount(count || 0);
    } catch (error) {
      console.error('Error fetching logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    const exportData = logs.map(log => ({
      log_type: log.log_type,
      form_type: log.form_type,
      endpoint: log.endpoint,
      error_message: log.error_message,
      ip_address: log.ip_address,
      user_agent: log.user_agent,
      timestamp: new Date(log.timestamp).toISOString(),
      status: log.status
    }));
    exportToCSV(exportData, 'security-logs-{YYYY-MM-DD-HHmmss}');
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-gray-900">
            <ShieldAlert className="w-7 h-7 text-red-600" />
            Security Logs
          </h1>
          <p className="text-gray-500 text-sm mt-1">Pantau log keamanan sistem, validasi, dan rate limit.</p>
        </div>
        <Button onClick={handleExport} variant="outline" className="flex items-center gap-2">
          <Download className="w-4 h-4" /> Export CSV
        </Button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center"><Loader2 className="w-8 h-8 text-blue-600 animate-spin" /></div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <ShieldAlert className="w-12 h-12 mx-auto text-gray-300 mb-3" />
            <p>Tidak ada log keamanan yang ditemukan.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-sm">
                  <th className="p-4 font-semibold text-gray-600">Timestamp</th>
                  <th className="p-4 font-semibold text-gray-600">Type</th>
                  <th className="p-4 font-semibold text-gray-600">Form / Endpoint</th>
                  <th className="p-4 font-semibold text-gray-600">Message</th>
                  <th className="p-4 font-semibold text-gray-600">IP Address</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {logs.map(log => (
                  <tr key={log.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="p-4 text-gray-600 whitespace-nowrap">{new Date(log.timestamp).toLocaleString()}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        log.log_type === 'RATE_LIMIT_VIOLATION' ? 'bg-orange-100 text-orange-700' :
                        log.log_type === 'CSRF_FAILURE' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {log.log_type}
                      </span>
                    </td>
                    <td className="p-4 text-gray-600">{log.form_type} <br/><span className="text-xs text-gray-400">{log.endpoint}</span></td>
                    <td className="p-4 text-gray-900 max-w-xs truncate" title={log.error_message}>{log.error_message}</td>
                    <td className="p-4 text-gray-500">{log.ip_address}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <span className="text-sm text-gray-600">Total: {totalCount} logs</span>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}>Sebelumnya</Button>
          <Button variant="outline" size="sm" onClick={() => setPage(p => p + 1)} disabled={(page + 1) * limit >= totalCount}>Selanjutnya</Button>
        </div>
      </div>
    </div>
  );
};

export default AdminSecurityLogPage;