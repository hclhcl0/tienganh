"use client";

import { UNITS_METADATA } from "@/data/units";

interface SidebarProps {
  selectedUnitId: number;
  onSelectUnit: (id: number) => void;
  isOpen: boolean;
  onToggle: () => void;
  metadataList?: { unit_id: number; unit_title: string; color: string; emoji: string; type?: string }[];
  availableUnitIds?: number[];
  onOpenParentDashboard?: () => void;
}

export default function Sidebar({
  selectedUnitId,
  onSelectUnit,
  isOpen,
  onToggle,
  metadataList = UNITS_METADATA,
  availableUnitIds = [1],
  onOpenParentDashboard = () => {},
}: SidebarProps) {
  return (
    <aside
      className="fixed left-0 top-0 h-screen z-40 flex flex-col transition-all duration-300 shadow-2xl"
      style={{
        width: isOpen ? "280px" : "72px",
        background: "linear-gradient(160deg, #7C3AED 0%, #4F46E5 50%, #2563EB 100%)",
      }}
    >
      {/* Logo / Header */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/20">
        <button
          onClick={onToggle}
          className="w-10 h-10 rounded-2xl bg-white/20 hover:bg-white/30 flex items-center justify-center text-white text-xl transition-all duration-200 hover:scale-110 flex-shrink-0"
          title={isOpen ? "Thu gọn" : "Mở rộng"}
        >
          {isOpen ? "◀" : "▶"}
        </button>
        {isOpen && (
          <div className="overflow-hidden">
            <p className="text-white font-black text-lg leading-tight whitespace-nowrap">
              🌟 Round Up 2
            </p>
            <p className="text-purple-200 text-xs font-semibold whitespace-nowrap">
              Học Tiếng Anh Cùng Bé
            </p>
          </div>
        )}
      </div>

      {/* Unit List */}
      <div className="flex-1 overflow-y-auto py-4 px-3 flex flex-col gap-2">
        {isOpen && (
          <p className="text-purple-300 text-xs font-bold uppercase tracking-widest px-2 mb-1">
            📚 Danh sách bài
          </p>
        )}

        {metadataList.map((unit) => {
          const isSelected = selectedUnitId === unit.unit_id;
          const isLocked = !availableUnitIds.includes(unit.unit_id);

          return (
            <button
              key={unit.unit_id}
              onClick={() => !isLocked && onSelectUnit(unit.unit_id)}
              className={`
                group relative flex items-center gap-3 rounded-2xl transition-all duration-200
                ${isOpen ? "px-4 py-3" : "px-0 py-3 justify-center"}
                ${isSelected
                  ? "bg-white text-purple-700 shadow-lg shadow-purple-900/30 scale-[1.02]"
                  : isLocked
                  ? "text-white/40 cursor-not-allowed"
                  : "text-white hover:bg-white/20 hover:scale-[1.02] cursor-pointer"
                }
              `}
            >
              {/* Unit number badge */}
              <div
                className={`
                  w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm flex-shrink-0
                  ${isSelected
                    ? "bg-gradient-to-br from-violet-500 to-purple-700 text-white shadow-md"
                    : isLocked
                    ? "bg-white/10 text-white/40"
                    : unit.type === "revision"
                    ? "bg-rose-500/40 text-rose-100 border border-rose-400/30"
                    : "bg-white/20 text-white group-hover:bg-white/30"
                  }
                `}
              >
                {isLocked ? "🔒" : unit.emoji}
              </div>

              {isOpen && (
                <div className="text-left overflow-hidden">
                  <p className={`font-bold text-sm leading-tight ${isSelected ? "text-purple-800" : ""}`}>
                    {unit.type === "revision" ? "Revision" : `Unit ${unit.unit_id}`}
                  </p>
                  <p className={`text-xs font-semibold truncate max-w-[160px] ${isSelected ? "text-purple-600" : "text-white/70"}`}>
                    {unit.unit_title}
                  </p>
                </div>
              )}

              {/* Active indicator */}
              {isSelected && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-violet-500 to-purple-600 rounded-r-full" />
              )}
            </button>
          );
        })}
      </div>

      {/* Footer */}
      <div className="px-3 py-4 border-t border-white/20 flex flex-col gap-2">
        {isOpen ? (
          <>
            <button
              onClick={onOpenParentDashboard}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-purple-600/30 hover:bg-purple-600/50 text-white rounded-2xl font-black text-sm transition-all active:scale-95 border border-white/20 cursor-pointer shadow-sm"
            >
              ⚙️ Góc Phụ Huynh
            </button>
            <div className="bg-white/10 rounded-2xl p-2.5 text-center mt-1">
              <p className="text-white text-base font-black">🏆</p>
              <p className="text-purple-200 text-[10px] font-semibold mt-0.5">Học tốt nhé bạn nhỏ!</p>
            </div>
          </>
        ) : (
          <button
            onClick={onOpenParentDashboard}
            className="w-10 h-10 rounded-2xl bg-purple-600/30 hover:bg-purple-600/50 text-white flex items-center justify-center text-base transition-all active:scale-95 border border-white/20 cursor-pointer mx-auto"
            title="Góc Phụ Huynh"
          >
            ⚙️
          </button>
        )}
      </div>
    </aside>
  );
}
