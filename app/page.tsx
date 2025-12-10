'use client';

import { useState } from 'react';
import { Header } from '@/components/header';
import { LeftSidebar } from '@/components/left-sidebar';
import { Canvas } from '@/components/canvas';
import { RightSidebar } from '@/components/right-sidebar';

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [hasCards, setHasCards] = useState(false);

  const handleGenerate = () => {
    setIsLoading(true);

    // 3초 후 카드 생성 완료
    setTimeout(() => {
      setIsLoading(false);
      setHasCards(true);
    }, 3000);
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <Header />

      {/* Main Layout: 3 Columns */}
      <div className="flex-1 flex overflow-hidden">
        <LeftSidebar
          isLoading={isLoading}
          onGenerate={handleGenerate}
        />
        <Canvas hasCards={hasCards} />
        <RightSidebar />
      </div>
    </div>
  );
}

