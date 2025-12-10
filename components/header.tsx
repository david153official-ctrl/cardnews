import { Sparkles } from 'lucide-react';

export function Header() {
    return (
        <header className="h-[60px] border-b border-border flex items-center justify-between px-6">
            {/* Logo */}
            <div className="flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-primary" />
                <span className="text-xl font-semibold">AI Card Maker</span>
            </div>

            {/* Model Selector - Placeholder */}
            <div className="flex-1 max-w-xs mx- flex justify-center">
                <div className="px-4 py-2 border border-border rounded-md bg-card text-sm">
                    모델 선택
                </div>
            </div>

            {/* Right Buttons - Placeholder */}
            <div className="flex items-center gap-2">
                <button className="px-4 py-2 border border-border rounded-md bg-card text-sm hover:bg-accent transition-colors">
                    버튼 1
                </button>
                <button className="px-4 py-2 border border-border rounded-md bg-card text-sm hover:bg-accent transition-colors">
                    버튼 2
                </button>
            </div>
        </header>
    );
}
