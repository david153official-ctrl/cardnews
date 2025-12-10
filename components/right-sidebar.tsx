import {
    Save,
    Download,
    MousePointer
} from 'lucide-react';

export function RightSidebar() {
    return (
        <aside
            className="w-[60px] flex flex-col items-center py-6"
            style={{ borderColor: '#27272a' }}
        >
            {/* 상단 아이콘들 */}
            <div className="flex flex-col gap-3">
                {/* 저장 버튼 */}
                <button
                    className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-accent transition-colors"
                    style={{ borderColor: '#27272a' }}
                    title="저장"
                >
                    <Save className="w-5 h-5" style={{ color: '#71717a' }} />
                </button>

                {/* 다운로드 버튼 */}
                <button
                    className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-accent transition-colors"
                    style={{ borderColor: '#27272a' }}
                    title="다운로드"
                >
                    <Download className="w-5 h-5" style={{ color: '#71717a' }} />
                </button>
            </div>

            {/* 하단 마우스 커서 아이콘과 툴팁 */}
            <div className="mt-auto flex flex-col items-center gap-3">
                <MousePointer
                    className="w-6 h-6"
                    style={{ color: '#52525b' }}
                />
                <div
                    className="text-[10px] text-center px-1 leading-tight"
                    style={{ color: '#52525b' }}
                >
                    다운로드할<br />장면을<br />선택해주세요
                </div>
            </div>
        </aside>
    );
}
