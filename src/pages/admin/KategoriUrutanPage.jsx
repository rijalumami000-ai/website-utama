import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, ArrowLeft, GripHorizontal } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const SortableCategoryItem = ({ id, category }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: transition || 'transform 200ms ease',
    zIndex: isDragging ? 50 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-4 p-4 mb-3 bg-white border rounded-xl shadow-sm transition-colors duration-200 ${
        isDragging ? 'border-blue-400 bg-blue-50 shadow-md scale-[1.02]' : 'border-slate-200 hover:border-blue-200'
      }`}
    >
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing p-2 text-slate-400 hover:text-blue-500 rounded-lg hover:bg-blue-50 transition-colors"
      >
        <GripHorizontal className="w-5 h-5" />
      </div>
      
      {category.foto_thumbnail ? (
        <img src={category.foto_thumbnail} alt={category.nama_kategori} className="w-12 h-12 rounded-lg object-cover shadow-sm" />
      ) : (
        <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 text-xs font-medium">No Img</div>
      )}
      
      <div className="flex-1">
        <h3 className="font-semibold text-[#1E293B]">{category.nama_kategori}</h3>
        <p className="text-sm text-slate-500 truncate max-w-md">{category.deskripsi || 'Tidak ada deskripsi'}</p>
      </div>
    </div>
  );
};

const KategoriUrutanPage = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('berita_kategori')
        .select('*')
        .order('urutan', { ascending: true })
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Gagal memuat kategori.' });
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;

    if (active.id !== over.id) {
      setCategories((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        const newArray = arrayMove(items, oldIndex, newIndex);
        
        // Auto-save
        saveOrder(newArray);
        return newArray;
      });
    }
  };

  const saveOrder = async (orderedItems) => {
    setSaving(true);
    try {
      const updates = orderedItems.map((item, index) => ({
        id: item.id,
        urutan: index,
        nama_kategori: item.nama_kategori, // Required fields might be needed depending on DB schema strictness
      }));

      // Supabase bulk update workaround using single updates or upsert
      // Doing individual updates to be safe
      const promises = updates.map(update => 
        supabase.from('berita_kategori').update({ urutan: update.urutan }).eq('id', update.id)
      );
      
      await Promise.all(promises);
      toast({ title: 'Sukses', description: 'Urutan kategori berhasil disimpan.' });
    } catch (error) {
      console.error(error);
      toast({ variant: 'destructive', title: 'Error', description: 'Gagal menyimpan urutan.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 space-y-6 bg-[#F8FAFC] min-h-screen font-poppins">
      <div className="flex items-center gap-4 mb-6">
        <Button 
          variant="outline" 
          size="icon" 
          onClick={() => navigate('/admin/berita/kategori')}
          className="border-slate-200 hover:bg-slate-100"
        >
          <ArrowLeft className="w-4 h-4 text-slate-600" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Urutkan Kategori</h1>
          <p className="text-slate-500 text-sm flex items-center gap-2">
            Geser dan lepaskan item untuk mengatur urutan tampilan.
            {saving && <Loader2 className="w-3 h-3 animate-spin text-blue-500" />}
          </p>
        </div>
      </div>

      <div className="max-w-3xl">
        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-blue-600"/></div>
        ) : categories.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-slate-200 text-slate-500">
            Belum ada kategori untuk diurutkan.
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={categories.map(c => c.id)}
              strategy={verticalListSortingStrategy}
            >
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {categories.map((category) => (
                  <SortableCategoryItem key={category.id} id={category.id} category={category} />
                ))}
              </motion.div>
            </SortableContext>
          </DndContext>
        )}
      </div>
    </div>
  );
};

export default KategoriUrutanPage;