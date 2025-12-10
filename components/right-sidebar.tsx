import {
    Square,
    Circle,
    Triangle,
    Type,
    Image,
    Download
} from 'lucide-react';

export function RightSidebar() {
    const tools = [
        { icon: Square, label: '사각형' },
        { icon: Circle, label: '원형' },
        { icon: Triangle, label: '삼각형' },
        { icon: Type, label: '텍스트' },
        { icon: Image, label: '이미지' },
        { icon: Download, label: '다운로드' },
    ];

    return (
        <aside className="w-[60px] border-r border-border flex flex-col items-center py-6 gap-4">
            {tools.map((tool, index) => (
                <button
                    key={index}
                    className="w-10 h-10 flex items-center justify-center rounded-lg border border-border hover:bg-accent transition-colors group"
                    title={tool.label}
                >
                    <tool.icon className="w-5 h-5" />
                </button>
            ))}
        </aside>
    );
}
