"use client";

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

type Module = {
  id: string;
  product_id: string;
  module_type: string;
  module_id: string;
  title: string;
  description: string | null;
  order_index: number;
};

type ModuleListProps = {
  productId: string;
  slug: string;
  grammarModules: Module[];
  vocabModules: Module[];
  examModules: Module[];
  initialCompleted: string[];
  initialFavorites?: string[];
  showAll?: boolean;
};

export default function ModuleList({ 
  productId,
  slug,
  grammarModules, 
  vocabModules, 
  examModules, 
  initialCompleted,
  initialFavorites = [],
}: ModuleListProps) {
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set(initialCompleted));
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set(initialFavorites));
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const router = useRouter();

  const allModules = useMemo(() => {
    return [...grammarModules, ...vocabModules, ...examModules].sort((a, b) => a.order_index - b.order_index);
  }, [grammarModules, vocabModules, examModules]);

  const toggleFavorite = async (mod: Module, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const isFav = favoriteIds.has(mod.module_id);
    
    // Optimistic UI
    setFavoriteIds(prev => {
      const next = new Set(prev);
      if (isFav) next.delete(mod.module_id);
      else next.add(mod.module_id);
      return next;
    });

    await fetch('/api/favorites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        product_id: productId,
        module_id: mod.module_id,
        is_favorite: !isFav,
      }),
    });
  };

  // Nhóm module theo chặng (Stage) dựa trên order_index
  const stages = useMemo(() => {
    const groups = [
      { id: 1, label: 'CHẶNG 1: KHỞI ĐỘNG', units: 'Nền tảng vững chắc', modules: [] as Module[], badge: '⭐' },
      { id: 2, label: 'CHẶNG 2: TĂNG TỐC', units: 'Bứt phá kỹ năng', modules: [] as Module[], badge: '🚀' },
      { id: 3, label: 'CHẶNG 3: CHINH PHỤC', units: 'Làm chủ bẫy 9+', modules: [] as Module[], badge: '🏆' },
      { id: 4, label: 'CHẶNG 4: VỀ ĐÍCH', units: 'Chiến thuật thực chiến', modules: [] as Module[], badge: '🔥' },
      { id: 5, label: 'CHẶNG 5: VINH QUANG', units: 'Phá đảo đề thi', modules: [] as Module[], badge: '👑' },
    ];

    allModules.forEach(mod => {
      let stageIdx = 0;
      if (mod.order_index >= 600) stageIdx = 4;
      else if (mod.order_index >= 500) stageIdx = 3;
      else if (mod.order_index >= 300) stageIdx = 2;
      else if (mod.order_index >= 200) stageIdx = 1;
      groups[stageIdx].modules.push(mod);
    });

    return groups.filter(g => g.modules.length > 0);
  }, [allModules]);

  const toggleComplete = async (mod: Module, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setLoadingId(mod.module_id);
    const isCurrentlyCompleted = completedIds.has(mod.module_id);

    const res = await fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        product_id: productId,
        module_type: mod.module_type,
        module_id: mod.module_id,
        is_completed: !isCurrentlyCompleted,
      }),
    });

    if (res.ok) {
      if (isCurrentlyCompleted) {
        setCompletedIds(prev => {
          const next = new Set(prev);
          next.delete(mod.module_id);
          return next;
        });
      } else {
        setCompletedIds(prev => new Set(prev).add(mod.module_id));
      }
      router.refresh();
    }
    setLoadingId(null);
  };

  const getModuleIcon = (type: string) => {
    switch (type) {
      case 'grammar': return 'menu_book';
      case 'vocab': return 'translate';
      case 'exam': return 'quiz';
      case 'theory': return 'lightbulb';
      default: return 'import_contacts';
    }
  };

  const getModuleColor = (type: string) => {
    switch (type) {
      case 'grammar': return 'bg-[#9EC6DF]'; // Blue
      case 'vocab': return 'bg-[#EECB4D]';   // Gold
      case 'exam': return 'bg-[#FDAACC]';    // Pink
      case 'theory': return 'bg-[#FF3000] text-white'; // Red
      default: return 'bg-white';
    }
  };

  return (
    <div className="space-y-16">
      {stages.map((stage) => {
        const completedInStage = stage.modules.filter(m => completedIds.has(m.module_id)).length;
        const totalInStage = stage.modules.length;
        const stagePct = Math.round((completedInStage / totalInStage) * 100);
        const isStageCleared = stagePct === 100;

        return (
          <section key={stage.id} className="relative">
            {/* Stage Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-8">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className={`text-2xl ${isStageCleared ? 'grayscale-0' : 'grayscale opacity-50'}`}>{stage.badge}</span>
                  <h3 className="text-2xl font-black uppercase tracking-tighter">{stage.label}</h3>
                </div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{stage.units}</p>
              </div>
              <div className="w-full md:w-64">
                <div className="flex justify-between text-[10px] font-black mb-1.5 uppercase tracking-widest">
                  <span>TIẾN TRÌNH</span>
                  <span>{completedInStage}/{totalInStage} BÀI</span>
                </div>
                <div className="h-4 border-2 border-black bg-white relative overflow-hidden">
                  <div className="h-full bg-black transition-all duration-500" style={{ width: `${stagePct}%` }} />
                </div>
              </div>
            </div>

            {/* Modules Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {stage.modules.map((mod) => {
                const isDone = completedIds.has(mod.module_id);
                const isFav = favoriteIds.has(mod.module_id);
                const isLoading = loadingId === mod.module_id;
                const colorClass = getModuleColor(mod.module_type);

                return (
                  <Link 
                    key={mod.module_id}
                    href={`/dashboard/course/${slug}/module/${mod.module_id}`}
                    className={`group relative border-4 border-black p-6 transition-all hover:-translate-y-1 hover:translate-x-1 hover:shadow-[4px_4px_0_0_#000] ${
                      isDone ? 'bg-gray-50' : 'bg-white'
                    }`}
                  >
                    {/* Module Type Icon */}
                    <div className={`absolute -top-4 -left-4 w-10 h-10 border-4 border-black flex items-center justify-center shadow-[4px_4px_0_0_#000] ${colorClass}`}>
                      <span className="material-symbols-outlined text-xl font-black">{getModuleIcon(mod.module_type)}</span>
                    </div>

                    {/* Favorite Button */}
                    <button 
                      onClick={(e) => toggleFavorite(mod, e)}
                      className={`absolute top-4 right-4 transition-transform hover:scale-120 ${isFav ? 'text-red-500' : 'text-gray-300'}`}
                    >
                      <span className={`material-symbols-outlined text-xl ${isFav ? 'font-fill' : ''}`}>
                        {isFav ? 'favorite' : 'favorite'}
                      </span>
                    </button>

                    <div className="mb-4 pt-2">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">#{mod.module_id}</span>
                        {isDone && <span className="material-symbols-outlined text-green-500 font-black">verified</span>}
                      </div>
                      <h4 className={`text-lg font-black uppercase leading-tight tracking-tighter mb-2 group-hover:text-[#FF3000] transition-colors ${isDone ? 'opacity-50 line-through' : ''}`}>
                        {mod.title}
                      </h4>
                      <p className="text-xs font-bold text-gray-500 line-clamp-2 uppercase tracking-tight">{mod.description}</p>
                    </div>

                    <div className="flex items-center justify-between mt-auto pt-4 border-t-2 border-black border-dashed">
                      <div className="flex items-center gap-2 text-[10px] font-black text-gray-400">
                        <span className="material-symbols-outlined text-sm">schedule</span>
                        <span>15-20 PHÚT</span>
                      </div>
                      <button 
                        onClick={(e) => toggleComplete(mod, e)}
                        disabled={isLoading}
                        className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 border-2 border-black transition-all ${
                          isDone ? 'bg-black text-white' : 'hover:bg-black hover:text-white'
                        }`}
                      >
                        {isLoading ? '...' : isDone ? 'XONG' : 'HỌC NGAY'}
                      </button>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
