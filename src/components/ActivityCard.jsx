import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, User, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const ActivityCard = ({ activity }) => {
  const getCategoryColor = (category) => {
    const colors = {
      'Kajian': 'bg-blue-100 text-blue-700 border-blue-200',
      'Workshop': 'bg-purple-100 text-purple-700 border-purple-200',
      'Praktik': 'bg-green-100 text-green-700 border-green-200',
      'Lomba': 'bg-orange-100 text-orange-700 border-orange-200',
      'Sosial': 'bg-pink-100 text-pink-700 border-pink-200',
      'Pelatihan': 'bg-indigo-100 text-indigo-700 border-indigo-200'
    };
    return colors[category] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div
      variants={item}
      whileHover={{ y: -5, scale: 1.01 }}
      transition={{ duration: 0.3 }}
      className="bg-white/80 backdrop-blur-md rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-blue-100 cursor-pointer group h-full flex flex-col overflow-hidden"
    >
      <Link to={`/kegiatan/${activity.id}`} className="flex flex-col h-full w-full p-6">
        <div className="flex flex-col md:flex-row gap-6 flex-grow">
          {/* Date Badge */}
          <div className="flex-shrink-0">
            <div className="bg-gradient-to-br from-blue-600 to-blue-800 text-white rounded-xl p-4 text-center min-w-[100px] shadow-lg group-hover:scale-105 transition-transform duration-300">
              <div className="text-3xl font-bold">
                {new Date(activity.date).getDate()}
              </div>
              <div className="text-sm">
                {new Date(activity.date).toLocaleDateString('id-ID', { month: 'short' })}
              </div>
              <div className="text-xs opacity-90">
                {new Date(activity.date).getFullYear()}
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex-grow">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
              <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-300 line-clamp-2">
                {activity.title}
              </h3>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getCategoryColor(activity.category)}`}>
                {activity.category}
              </span>
            </div>

            {activity.dibuat_oleh && (
              <div className="flex items-center text-xs text-gray-500 mb-3">
                <User className="w-3 h-3 mr-1" />
                <span>Oleh: {activity.dibuat_oleh}</span>
              </div>
            )}

            <p className="text-gray-600 mb-4 leading-relaxed line-clamp-3 text-sm">
              {activity.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm text-gray-600 mt-auto">
              <div className="flex items-center">
                <Calendar className="w-4 h-4 mr-2 text-blue-600 shrink-0" />
                <span className="truncate">{formatDate(activity.date)}</span>
              </div>
              <div className="flex items-center">
                <Clock className="w-4 h-4 mr-2 text-blue-600 shrink-0" />
                <span className="truncate">{activity.time || 'Waktu TBA'}</span>
              </div>
              <div className="flex items-center">
                <MapPin className="w-4 h-4 mr-2 text-blue-600 shrink-0" />
                <span className="truncate">{activity.location || 'Lokasi TBA'}</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-4 pt-4 border-t border-gray-100 flex justify-end">
          <span className="text-blue-600 text-sm font-semibold flex items-center group-hover:translate-x-1 transition-transform">
            Lihat Detail <ArrowRight className="w-4 h-4 ml-1" />
          </span>
        </div>
      </Link>
    </motion.div>
  );
};

export default ActivityCard;