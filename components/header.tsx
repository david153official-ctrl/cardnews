import { Sparkles } from 'lucide-react';

export function Header() {
    return (
        <header className="h-[60px] border-b border-border flex items-center justify-between px-6">
            {/* Logo */}
            <div className="flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-primary" />
                <span className="text-xl font-semibold">AI 카드뉴스 메이커</span>
            </div>

            {/* Center Info */}
            <div className="flex-1 flex justify-center">
                <div className="text-sm text-muted-foreground">
                    AI로 간편하게 카드뉴스 제작
                </div>
            </div>

            {/* Right Side - Empty for cleaner look */}
            <div className="w-[200px]"></div>
        </header>
    );
}
