"use client";

import { useState, useEffect } from "react";
import Sidebar from "@/components/Sidebar";
import UnitContent from "@/components/UnitContent";
import ParentDashboard from "@/components/ParentDashboard";
import { Unit, UNITS_METADATA } from "@/data/units";
import { clearSessionAttempts } from "@/data/progress";

export interface UnitMetadata {
  unit_id: number;
  unit_title: string;
  color: string;
  emoji: string;
  type?: string;
}

export default function Home() {
  const [selectedUnitId, setSelectedUnitId] = useState<number>(1);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [metadataList, setMetadataList] = useState<UnitMetadata[]>(UNITS_METADATA);
  const [availableUnitIds, setAvailableUnitIds] = useState<number[]>([1]);
  const [currentUnit, setCurrentUnit] = useState<Unit | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showParentDashboard, setShowParentDashboard] = useState<boolean>(false);

  // 1. Clear session attempts on mount (F5 reload resets the user session)
  useEffect(() => {
    clearSessionAttempts();
  }, []);

  // 2. Fetch metadata on mount
  useEffect(() => {
    async function loadMetadata() {
      try {
        const res = await fetch("/data/units/metadata.json");
        if (res.ok) {
          const list: UnitMetadata[] = await res.json();
          setMetadataList(list);
        } else {
          console.warn("Could not load metadata.json, using fallback.");
        }
      } catch (err) {
        console.error("Error loading metadata:", err);
      }
    }
    loadMetadata();
  }, []);

  // 3. Unlock all units by default for anyone
  useEffect(() => {
    const allIds = metadataList.map((u) => u.unit_id);
    setAvailableUnitIds(allIds);
  }, [metadataList]);

  // 4. Fetch unit data when selectedUnitId changes
  useEffect(() => {
    let active = true;
    async function loadUnit() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/data/units/unit_${selectedUnitId}.json`);
        if (res.ok) {
          const data = await res.json();
          if (active) {
            setCurrentUnit(data as Unit);
            setLoading(false);
          }
        } else {
          throw new Error(`Unit ${selectedUnitId} not found`);
        }
      } catch (err) {
        console.error("Error loading unit:", err);
        if (active) {
          setError("Không thể tải bài học này. Hãy thử lại sau!");
          setLoading(false);
          setCurrentUnit(null);
        }
      }
    }

    loadUnit();

    return () => {
      active = false;
    };
  }, [selectedUnitId]);

  return (
    <div className="flex h-screen overflow-hidden bg-[#FFF8F0]">
      {/* Sidebar */}
      <Sidebar
        selectedUnitId={selectedUnitId}
        onSelectUnit={(id) => {
          setSelectedUnitId(id);
          setShowParentDashboard(false); // Switch off dashboard on select unit
        }}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        metadataList={metadataList}
        availableUnitIds={availableUnitIds}
        onOpenParentDashboard={() => setShowParentDashboard(true)}
      />

      {/* Main Content */}
      <main
        className="flex-1 overflow-y-auto transition-all duration-300"
        style={{ marginLeft: sidebarOpen ? "280px" : "72px" }}
      >
        {showParentDashboard ? (
          <ParentDashboard 
            onBack={() => setShowParentDashboard(false)} 
          />
        ) : loading ? (
          <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
            <span className="text-6xl animate-bounce">🎈</span>
            <p className="text-xl text-purple-600 font-black">Đang tải bài học...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-full gap-4 text-center p-6">
            <span className="text-6xl">😿</span>
            <p className="text-xl text-rose-500 font-bold">{error}</p>
          </div>
        ) : currentUnit ? (
          <UnitContent unit={currentUnit} />
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-2xl text-gray-400 font-bold">🔒 Bài học này chưa có sẵn!</p>
          </div>
        )}
      </main>
    </div>
  );
}
