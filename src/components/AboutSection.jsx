import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Users, Award, Target } from 'lucide-react';

const AboutSection = () => {
  const stats = [
    { icon: Users, label: 'Santri Aktif', value: '500+', color: 'text-blue-600 dark:text-blue-400' },
    { icon: BookOpen, label: 'Program Pendidikan', value: '12', color: 'text-green-600 dark:text-green-400' },
    { icon: Award, label: 'Prestasi', value: '45+', color: 'text-orange-600 dark:text-orange-400' },
    { icon: Target, label: 'Tahun Pengalaman', value: '8 +', color: 'text-purple-600 dark:text-purple-400' }
  ];

  return (
    <section id="tentang" className="py-16 md:py-24 bg-white dark:bg-[#1a1a1a] transition-colors duration-300">
      <div className="container mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            Tentang Kami
          </h2>
          <p className="text-gray-600 dark:text-gray-300 text-lg max-w-2xl mx-auto">
            Mengenal lebih dekat Pondok Pesantren Al-Hamid Cintamulya
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
          <motion.div initial={{ opacity: 0, x: -50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="relative">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
              <img src="https://horizons-cdn.hostinger.com/c146b750-c9d6-4d88-83ba-dd3f397592ba/jamiyyah-qqkDd.jpg" alt="Pondok Pesantren Al-Hamid" className="w-full h-[400px] md:h-[500px] object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-blue-900/50 dark:from-black/70 to-transparent" />
            </div>
            <div className="absolute -bottom-6 -right-6 w-48 h-48 bg-blue-100 dark:bg-[#2a2a2a] rounded-2xl -z-10 transition-colors duration-300" />
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
            <div className="space-y-6">
              <div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Visi</h3>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                  Menjadi lembaga pendidikan Islam yang unggul dalam membentuk generasi Qur'ani, berakhlak mulia, berprestasi, dan siap menghadapi tantangan zaman dengan tetap menjaga nilai-nilai Islam.
                </p>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Misi</h3>
                <ul className="space-y-2 text-gray-600 dark:text-gray-300">
                  <li className="flex items-start">
                    <span className="text-blue-600 dark:text-blue-400 mr-2">✓</span>
                    <span>Menyelenggarakan pendidikan Islam yang berkualitas dan komprehensif</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-600 dark:text-blue-400 mr-2">✓</span>
                    <span>Membina santri menjadi hafidz/hafidzah Al-Quran</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-600 dark:text-blue-400 mr-2">✓</span>
                    <span>Mengembangkan potensi akademik dan non-akademik santri</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-600 dark:text-blue-400 mr-2">✓</span>
                    <span>Membangun karakter Islami yang kuat pada setiap santri</span>
                  </li>
                </ul>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: index * 0.1 }} whileHover={{ scale: 1.05, y: -5 }} className="bg-gradient-to-br from-white to-blue-50 dark:from-[#2a2a2a] dark:to-[#333333] p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-blue-100 dark:border-[#444444] backdrop-blur-sm">
              <stat.icon className={`w-10 h-10 ${stat.color} mb-3`} />
              <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{stat.value}</div>
              <div className="text-gray-600 dark:text-gray-400 text-sm">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
export default AboutSection;