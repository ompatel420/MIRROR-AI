/**
 * Mirror AI — Demo Data Context
 * Provides global toggle between:
 * - Clean Mode (showMockData = false): Displays ONLY real SQLite recordings and actual progress.
 * - Demo Mode (showMockData = true): Shows pre-populated demo sessions and analytics for presentations.
 */

import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

interface DemoDataContextType {
  showMockData: boolean;
  setShowMockData: (val: boolean) => void;
  toggleMockData: () => void;
}

const DemoDataContext = createContext<DemoDataContextType | null>(null);

export function DemoDataProvider({ children }: { children: ReactNode }) {
  const [showMockData, setShowMockDataState] = useState<boolean>(() => {
    const saved = localStorage.getItem('mirror_show_mock_data');
    // Default to false so the user can show clean real-working progress
    return saved !== null ? saved === 'true' : false;
  });

  const setShowMockData = (val: boolean) => {
    setShowMockDataState(val);
    localStorage.setItem('mirror_show_mock_data', String(val));
  };

  const toggleMockData = () => {
    setShowMockData(!showMockData);
  };

  return (
    <DemoDataContext.Provider value={{ showMockData, setShowMockData, toggleMockData }}>
      {children}
    </DemoDataContext.Provider>
  );
}

export function useDemoData() {
  const ctx = useContext(DemoDataContext);
  if (!ctx) {
    throw new Error('useDemoData must be used within DemoDataProvider');
  }
  return ctx;
}
