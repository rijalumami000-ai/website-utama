import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const NewsCard = ({ news }) => {
  const getCategoryColor = (category) => {
    const colors = {
      'Prestasi': 'bg-green-100 text-green-700',
      'Kegiatan': 'bg-blue-100 text-blue-700',
      'Pengumuman': 'bg-orange-100 text-orange-700',
      'Fasilitas': 'bg-purple-100 text-purple-700'
    };
    return colors[category] || 'bg-gray-100 text-gray-700';
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const linkTarget = news.link || `/berita/${news.id}`;

  const item = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div
      variants={item}
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 group h-full flex flex-col"
    >
      <Link to={linkTarget} className="flex flex-col h-full">
        {/* Image */}
        <div className="relative aspect-video overflow-hidden shrink-0 bg-gray-200">
          <img
            src={news.image || 'https://via.placeholder.com/400x300?text=No+Image'}
            alt={news.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div className="absolute top-2 left-2 md:top-3 md:left-3">
            <span className={`px-2 py-1 md:px-3 md:py-1 rounded-full text-[10px] md:text-xs font-semibold ${getCategoryColor(news.category)}`}>
              {news.category || 'Berita'}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-3 md:p-4 flex flex-col flex-grow">
          <div className="flex items-center text-[10px] md:text-xs text-gray-500 mb-2">
            <Calendar className="w-3 h-3 md:w-4 md:h-4 mr-1.5" />
            {formatDate(news.date)}
          </div>

          <h3 className="text-sm md:text-base font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors duration-300">
            {news.title}
          </h3>

          <p className="text-xs md:text-sm text-gray-600 mb-3 line-clamp-2 md:line-clamp-3 flex-grow">
            {news.excerpt}
          </p>

          <div className="mt-auto pt-3 border-t border-gray-100">
            <span className="inline-flex items-center text-blue-600 font-semibold text-[10px] md:text-xs group-hover:text-blue-700 transition-colors">
              Baca Selengkapnya
              <ArrowRight className="ml-1 md:ml-2 w-3 h-3 md:w-4 md:h-4 group-hover:translate-x-1 transition-transform" />
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default NewsCard;