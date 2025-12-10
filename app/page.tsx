import { Header } from '@/components/header';
import { LeftSidebar } from '@/components/left-sidebar';
import { Canvas } from '@/components/canvas';
import { RightSidebar } from '@/components/right-sidebar';

export default function Home() {
  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <Header />

      {/* Main Layout: 3 Columns */}
      <div className="flex-1 flex overflow-hidden">
        <LeftSidebar />
        <Canvas />
        <RightSidebar />
      </div>
    </div>
  );
}

