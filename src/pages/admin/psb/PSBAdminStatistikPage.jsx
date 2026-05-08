import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const PSBAdminStatistikPage = () => {
  const dummyData = [
    { name: '1 Feb', online: 4, offline: 2 },
    { name: '5 Feb', online: 7, offline: 1 },
    { name: '10 Feb', online: 2, offline: 3 },
    { name: '15 Feb', online: 9, offline: 4 },
    { name: '20 Feb', online: 5, offline: 2 },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Statistik Pendaftaran</h1>
      
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold mb-6">Tren Pendaftaran 30 Hari Terakhir</h3>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dummyData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="online" name="Online" fill="#1B5E20" radius={[4, 4, 0, 0]} />
              <Bar dataKey="offline" name="Offline" fill="#4CAF50" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default PSBAdminStatistikPage;