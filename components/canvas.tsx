export function Canvas() {
    return (
        <main className="flex-1 border-r border-border p-6 overflow-auto">
            <div className="h-full flex items-center justify-center">
                <div className="text-center space-y-2">
                    <h2 className="text-2xl font-semibold">작업 공간</h2>
                    <p className="text-muted-foreground">중앙 캔버스 영역입니다</p>
                </div>
            </div>
        </main>
    );
}
