import { ImageIcon } from 'lucide-react';

interface CanvasProps {
    hasCards: boolean;
}

export function Canvas({ hasCards }: CanvasProps) {
    // 더미 카드 데이터
    const dummyCards = [
        { id: 1, text: "카드뉴스 장면 1\n인공지능으로 생성된 콘텐츠" },
        { id: 2, text: "카드뉴스 장면 2\n자동으로 생성된 디자인" },
        { id: 3, text: "카드뉴스 장면 3\n맞춤형 아트 스타일 적용" },
        { id: 4, text: "카드뉴스 장면 4\n완성된 결과물 미리보기" },
    ];

    return (
        <main
            className="flex-1 border-r overflow-auto"
            style={{
                backgroundColor: '#050505',
                borderColor: '#27272a'
            }}
        >
            {!hasCards ? (
                // 빈 상태 UI
                <div className="h-full flex items-center justify-center">
                    <div className="text-center space-y-4">
                        {/* 이미지 아이콘 */}
                        <div className="flex justify-center mb-6">
                            <ImageIcon
                                className="w-24 h-24"
                                style={{ color: '#52525b' }}
                            />
                        </div>

                        {/* 안내 텍스트 */}
                        <h2
                            className="text-xl font-medium"
                            style={{ color: '#71717a' }}
                        >
                            생성된 카드뉴스가 없습니다
                        </h2>
                        <p
                            className="text-sm"
                            style={{ color: '#52525b' }}
                        >
                            좌측 패널에서 콘텐츠를 입력하고 생성 버튼을 눌러주세요
                        </p>
                    </div>
                </div>
            ) : (
                // 카드 그리드 UI
                <div className="h-full p-8">
                    <div className="grid grid-cols-2 gap-6 max-w-5xl mx-auto">
                        {dummyCards.map((card) => (
                            <div
                                key={card.id}
                                className="aspect-square rounded-lg overflow-hidden border hover:border-purple-500 transition-colors cursor-pointer group"
                                style={{ borderColor: '#27272a' }}
                            >
                                {/* 1080x1080 비율 이미지 */}
                                <div className="relative w-full h-full">
                                    {/* Placeholder 배경 */}
                                    <div
                                        className="absolute inset-0 flex items-center justify-center"
                                        style={{
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                                        }}
                                    >
                                        <div className="text-center p-8">
                                            <ImageIcon
                                                className="w-20 h-20 mx-auto mb-4 opacity-50"
                                                style={{ color: '#fff' }}
                                            />
                                            <p
                                                className="text-white text-lg font-medium whitespace-pre-line"
                                            >
                                                {card.text}
                                            </p>
                                        </div>
                                    </div>

                                    {/* 호버 효과 */}
                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </main>
    );
}
