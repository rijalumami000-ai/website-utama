import React from 'react';

const BadgeCount = ({ count }) => {
  if (!count || count <= 0) return null;
  return (
    <span className="flex items-center justify-center bg-[#EF4444] text-white rounded-full h-5 w-5 text-[10px] font-bold shadow-sm">
      {count > 99 ? '99+' : count}
    </span>
  );
};

export default BadgeCount;