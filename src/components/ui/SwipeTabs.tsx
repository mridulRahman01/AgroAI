'use client';
import { useState, useRef, useCallback, ReactNode } from 'react';

interface Tab {
  id: string;
  label: ReactNode;
  content: ReactNode;
}

interface SwipeTabsProps {
  tabs: Tab[];
  defaultTab?: string;
  onTabChange?: (id: string) => void;
  tabBarClassName?: string;
  className?: string;
}

export default function SwipeTabs({ tabs, defaultTab, onTabChange, tabBarClassName = '', className = '' }: SwipeTabsProps) {
  const [activeIndex, setActiveIndex] = useState(() => {
    if (defaultTab) {
      const idx = tabs.findIndex((t) => t.id === defaultTab);
      return idx >= 0 ? idx : 0;
    }
    return 0;
  });

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const isDragging = useRef(false);

  const goTo = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(tabs.length - 1, index));
      setActiveIndex(clamped);
      onTabChange?.(tabs[clamped].id);
    },
    [tabs, onTabChange]
  );

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    isDragging.current = false;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    // Only trigger swipe if horizontal movement is dominant and > 50px
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0) goTo(activeIndex + 1);
      else goTo(activeIndex - 1);
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  return (
    <div className={`flex flex-col ${className}`}>
      {/* Tab bar */}
      <div className={`flex ${tabBarClassName}`} role="tablist">
        {tabs.map((tab, i) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={i === activeIndex}
            onClick={() => goTo(i)}
            className={`flex-1 flex items-center justify-center gap-2 min-h-[48px] py-2.5 text-sm font-semibold transition-all rounded-xl ${
              i === activeIndex
                ? 'bg-white text-green-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Swipeable content */}
      <div
        className="flex-1 overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {tabs[activeIndex]?.content}
      </div>
    </div>
  );
}
