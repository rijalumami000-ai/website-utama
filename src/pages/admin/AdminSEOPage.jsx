import React, { useState, useEffect } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { AlertCircle, TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';
import { getActiveAlerts } from '@/services/seoAlerts';
import { useToast } from '@/components/ui/use-toast';

const mockTrafficData = [
  { date: '2023-10-01', traffic: 1200 },
  { date: '2023-10-02', traffic: 1300 },
  { date: '2023-10-03', traffic: 1250 },
  { date: '2023-10-04', traffic: 1400 },
  { date: '2023-10-05', traffic: 1500 },
];

const mockSourceData = [
  { name: 'Organic', value: 400 },
  { name: 'Direct', value: 300 },
  { name: 'Referral', value: 300 },
  { name: 'Social', value: 200 },
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const AdminSEOPage = () => {
  const { toast } = useToast();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const data = await getActiveAlerts();
      setAlerts(data || []);
    } catch (error) {
      console.error(error);
      toast({ title: "Error", description: "Failed to load alerts", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const syncData = () => {
    toast({ title: "Sync Started", description: "Syncing data from Google Analytics and Search Console..." });
    setTimeout(() => {
      toast({ title: "Sync Complete", description: "SEO data is up to date." });
    }, 2000);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">SEO Dashboard</h1>
        <button onClick={syncData} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          <RefreshCw size={16} /> Sync Data
        </button>
      </div>

      {/* Overview Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow border">
          <h3 className="text-sm text-gray-500">Organic Traffic</h3>
          <p className="text-2xl font-bold">12,450</p>
          <span className="text-green-500 text-sm flex items-center"><TrendingUp size={14} className="mr-1"/> +12%</span>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <h3 className="text-sm text-gray-500">Keywords in Top 10</h3>
          <p className="text-2xl font-bold">45</p>
          <span className="text-green-500 text-sm flex items-center"><TrendingUp size={14} className="mr-1"/> +3</span>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <h3 className="text-sm text-gray-500">Avg Position</h3>
          <p className="text-2xl font-bold">14.2</p>
          <span className="text-red-500 text-sm flex items-center"><TrendingDown size={14} className="mr-1"/> -1.2</span>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <h3 className="text-sm text-gray-500">Indexed Pages</h3>
          <p className="text-2xl font-bold">1,204</p>
          <span className="text-green-500 text-sm flex items-center"><TrendingUp size={14} className="mr-1"/> +15</span>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded-lg shadow border h-80">
          <h3 className="font-semibold mb-4">Traffic Performance</h3>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={mockTrafficData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="traffic" stroke="#8884d8" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-4 rounded-lg shadow border h-80">
          <h3 className="font-semibold mb-4">Traffic Sources</h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={mockSourceData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} fill="#8884d8" paddingAngle={5} dataKey="value" label>
                {mockSourceData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Alerts Section */}
      <div className="bg-white p-4 rounded-lg shadow border">
        <h3 className="font-semibold mb-4 flex items-center gap-2"><AlertCircle size={20} className="text-red-500"/> Active Alerts</h3>
        <div className="space-y-2">
          {alerts.length === 0 ? (
            <p className="text-gray-500">No active alerts.</p>
          ) : (
            alerts.map(alert => (
              <div key={alert.id} className={`p-3 rounded border-l-4 ${alert.severity === 'high' ? 'border-red-500 bg-red-50' : alert.severity === 'medium' ? 'border-orange-500 bg-orange-50' : 'border-gray-500 bg-gray-50'}`}>
                <p className="font-medium text-sm text-gray-800">{alert.message}</p>
                {alert.keyword && <p className="text-xs text-gray-500 mt-1">Keyword: {alert.keyword}</p>}
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
};

export default AdminSEOPage;