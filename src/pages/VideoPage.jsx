import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/customSupabaseClient';
import { Play, Youtube } from 'lucide-react';
import Breadcrumb from '@/components/Breadcrumb';
import VideoPlayerModal from '@/components/VideoPlayerModal';
import { trackVideoPlay } from '@/utils/analyticsTracker';

const VideoPage = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeVideo, setActiveVideo] = useState(null);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const { data, error } = await supabase
          .from('video')
          .select('*')
          .eq('status', 'active')
          .order('urutan', { ascending: true })
          .order('created_at', { ascending: false });

        if (error) throw error;
        setVideos(data || []);
      } catch (err) {
        console.error('Error fetching videos:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, []);

  const handleVideoClick = (video) => {
    trackVideoPlay(video.judul, video.youtube_id);
    setActiveVideo(video.youtube_id);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#1a1a1a] pt-24 pb-16 transition-colors duration-300">
      <Helmet>
        <title>Galeri Video - Al-Hamid</title>
        <meta name="description" content="Galeri video kegiatan dan profil Pondok Pesantren Al-Hamid Cintamulya." />
      </Helmet>

      <div className="container mx-auto px-4 max-w-7xl">
        <Breadcrumb items={[
          { label: 'Tentang Kami', href: '/tentang' },
          { label: 'Galeri Video', href: null }
        ]} />

        <div className="text-center mb-12">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="w-16 h-16 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-2xl flex items-center justify-center mx-auto mb-6 rotate-3">
            <Youtube className="w-8 h-8" />
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            Galeri Video
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="text-gray-600 dark:text-gray-300 text-lg max-w-2xl mx-auto">
            Saksikan berbagai cuplikan kegiatan, kajian, dan profil dari Pondok Pesantren Al-Hamid Cintamulya.
          </motion.p>
        </div>

        {loading ? (
          <div className="flex justify-center p-20"><span className="animate-pulse">Loading...</span></div>
        ) : videos.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-[#222] rounded-2xl border border-dashed border-gray-200">
            <Youtube className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">Belum Ada Video</h3>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {videos.map((video, idx) => (
              <motion.div
                key={video.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05 }}
                className="group bg-white dark:bg-[#222] rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 cursor-pointer"
                onClick={() => handleVideoClick(video)}
              >
                <div className="relative aspect-video overflow-hidden bg-black">
                  <img src={video.thumbnail_url} alt={video.judul} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-90 group-hover:opacity-100" loading="lazy" />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                    <div className="w-12 h-12 bg-white/90 text-red-600 rounded-full flex items-center justify-center scale-90 group-hover:scale-110 transition-transform shadow-lg">
                      <Play className="w-6 h-6 ml-1" fill="currentColor" />
                    </div>
                  </div>
                </div>
                <div className="p-4 md:p-5">
                  <h3 className="font-bold text-lg line-clamp-2 mb-2 group-hover:text-blue-600 transition-colors">{video.judul}</h3>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <VideoPlayerModal isOpen={!!activeVideo} videoId={activeVideo} onClose={() => setActiveVideo(null)} />
    </div>
  );
};

export default VideoPage;