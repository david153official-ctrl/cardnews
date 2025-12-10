'use client';

import { Sparkles, Loader2 } from 'lucide-react';

interface LeftSidebarProps {
    isLoading: boolean;
    onGenerate: () => void;
}
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';

export function LeftSidebar({ isLoading, onGenerate }: LeftSidebarProps) {
    return (
        <aside className="w-[360px] border-r border-border flex flex-col h-full">
            {/* 스크롤 가능한 영역 */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* 1. 주제/대본 입력 */}
                <div className="space-y-3">
                    <Label htmlFor="topic" className="text-sm font-medium">
                        1. 주제 및 내용
                    </Label>
                    <Textarea
                        id="topic"
                        placeholder="카드뉴스로 만들 주제나 대본을 입력하세요..."
                        className="min-h-[150px] resize-none"
                    />
                </div>

                {/* 2. 생성 설정 */}
                <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-blue-500">2. 생성 설정</h3>

                    {/* 장면 수 */}
                    <div className="space-y-2">
                        <Label htmlFor="scene-count" className="text-sm">
                            장면 수
                        </Label>
                        <Input
                            id="scene-count"
                            type="number"
                            defaultValue={8}
                            min={1}
                            max={20}
                            className="w-full"
                        />
                    </div>

                    {/* 비율 & 해상도 */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                            <Label htmlFor="aspect-ratio" className="text-sm">
                                비율
                            </Label>
                            <Select defaultValue="1:1">
                                <SelectTrigger id="aspect-ratio">
                                    <SelectValue placeholder="비율 선택" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="1:1">1:1 정사각</SelectItem>
                                    <SelectItem value="16:9">16:9 가로</SelectItem>
                                    <SelectItem value="9:16">9:16 세로</SelectItem>
                                    <SelectItem value="4:3">4:3</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="resolution" className="text-sm">
                                해상도
                            </Label>
                            <Select defaultValue="2k">
                                <SelectTrigger id="resolution">
                                    <SelectValue placeholder="해상도 선택" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="1k">1K</SelectItem>
                                    <SelectItem value="2k">2K</SelectItem>
                                    <SelectItem value="4k">4K</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* 아트 스타일 */}
                    <div className="space-y-2">
                        <Label htmlFor="art-style" className="text-sm">
                            아트 스타일
                        </Label>
                        <Select defaultValue="modern-minimal">
                            <SelectTrigger id="art-style">
                                <SelectValue placeholder="스타일 선택" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="modern-minimal">모던 미니멀</SelectItem>
                                <SelectItem value="cute">귀여운 일러스트</SelectItem>
                                <SelectItem value="professional">전문적인 비즈니스</SelectItem>
                                <SelectItem value="artistic">예술적</SelectItem>
                                <SelectItem value="vibrant">생동감 있는</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* 토글 스위치 1: 생성 모드 */}
                    <div className="flex items-center justify-between p-4 border border-border rounded-lg bg-card/50">
                        <div className="space-y-0.5">
                            <Label htmlFor="generation-mode" className="text-sm font-medium">
                                생성 모드
                            </Label>
                            <p className="text-xs text-muted-foreground">
                                순차 생성 / 안정적 생성
                            </p>
                        </div>
                        <Switch id="generation-mode" />
                    </div>

                    {/* 토글 스위치 2: 참조 이미지 */}
                    <div className="flex items-center justify-between p-4 border border-border rounded-lg bg-card/50">
                        <div className="space-y-0.5">
                            <Label htmlFor="reference-image" className="text-sm font-medium">
                                참조 이미지
                            </Label>
                            <p className="text-xs text-muted-foreground">
                                이미지 업로드 선택
                            </p>
                        </div>
                        <Switch id="reference-image" />
                    </div>
                </div>
            </div>

            {/* 하단 고정 버튼 */}
            <div className="p-6 border-t border-border bg-background">
                <Button
                    onClick={onGenerate}
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 text-white font-semibold disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {isLoading ? (
                        <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            생성 중...
                        </>
                    ) : (
                        <>
                            <Sparkles className="w-4 h-4 mr-2" />
                            장면 생성하기
                        </>
                    )}
                </Button>
            </div>
        </aside>
    );
}
