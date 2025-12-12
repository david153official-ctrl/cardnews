AI 카드뉴스 생성기 (Next.js)

## Getting Started

개발 서버 실행:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

브라우저에서 http://localhost:3000 을 열면 카드뉴스 생성 UI가 보입니다.

## 사용법

- 왼쪽 **콘텐츠 입력**에 주제/대본을 입력합니다.
- **장면 수 / 비율 / 해상도 / 아트 스타일**을 설정합니다.
- **AI 텍스트 생성**에서 제공자/모델을 선택하고(필요 시) **API 키**를 입력합니다.
	- `Mock (키 없이)`를 선택하면 키 없이 로컬 규칙 기반으로 생성합니다.
	- `OpenAI 호환`/`Gemini`는 API 키가 있으면 해당 모델로 요약 문구를 생성합니다.
	- “이 브라우저에 키 저장”을 체크하면 `localStorage`에 저장됩니다.
- 생성 버튼을 누르면 가운데에 카드뉴스 미리보기가 생성됩니다.
- 오른쪽 패널에서 **PNG 다운로드**(선택 장면) 또는 **전체 ZIP 다운로드**를 사용할 수 있습니다.

## API

- 텍스트 생성: `POST /api/generate-text`

## 개발 메모

- UI: [src/app/page.tsx](src/app/page.tsx)
- 캔버스 렌더링: [src/lib/canvas.ts](src/lib/canvas.ts)
- 텍스트 생성 API: [src/app/api/generate-text/route.ts](src/app/api/generate-text/route.ts)


