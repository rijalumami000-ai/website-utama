import React from 'react';

const AnalyticsTable = ({ columns, data }) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-100">
            {columns.map((col, idx) => (
              <th key={idx} className="p-4 text-sm font-semibold text-gray-600">{col.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={idx} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
              {columns.map((col, cIdx) => (
                <td key={cIdx} className="p-4 text-sm text-gray-700">
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
          {data.length === 0 && (
             <tr>
               <td colSpan={columns.length} className="p-8 text-center text-gray-500 text-sm">
                 Tidak ada data.
               </td>
             </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default AnalyticsTable;