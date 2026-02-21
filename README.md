# AIMC 프론트엔드

Next.js 14 기반 AI MC 실시간 대화 클라이언트.

## 디렉터리 구조

```
aimc/
├── app/                     Next.js App Router
├── components/
│   ├── session/
│   │   ├── AvatarCore.tsx   ← 아바타 (탭 → 강제 답변)
│   │   ├── SessionScreen.tsx
│   │   └── WaveformIndicator.tsx
│   └── quiz/
├── context/
│   ├── AppContext.tsx        ← 전역 상태 (ttsMode, avatarState)
│   └── WSContext.tsx         ← WebSocket + 오디오 재생 + forceCommit
├── hooks/
│   ├── useVAD.ts            ← 마이크 PCM 스트리밍
│   └── useAudioQueue.ts     ← PCM 청크 재생 큐
└── types/
    ├── index.ts
    └── ws.ts                ← WS 메시지 타입
```

## 실행

```bash
npm install
npm run dev   # → http://localhost:3000
```

환경변수 (`.env.local`):
```env
NEXT_PUBLIC_WS_URL=ws://localhost:8080
```

## 아바타 탭 → 강제 답변

연결된 세션에서 아바타를 탭하면 VAD 발화 종료 감지와 무관하게 Gemini가 즉시 응답합니다.

```
사용자 탭
  → AvatarCore.onTap()
  → WSContext.forceCommit()
  → WS send { type: "force_commit" }
  → 백엔드 session.sendClientContent({ turnComplete: true })
  → Gemini 즉시 응답 생성
```

---

## Figma → 코드 워크플로우

### 1. 디자인 토큰 설정

Figma에서 스타일을 정의한 뒤 `tailwind.config.ts` + `app/globals.css`에 반영합니다.

**컬러**
```ts
// tailwind.config.ts
theme: {
  extend: {
    colors: {
      "mc-bg": "#080808",
      "mc-ring": "rgba(255,255,255,0.06)",
      // Figma → Tokens → 이 값들과 매핑
    }
  }
}
```

**CSS 변수** (런타임 테마 변경이 필요한 값)
```css
/* app/globals.css */
:root {
  --color-persona-accent: #a78bfa; /* Figma 컴포넌트 시 변경 */
}
```

---

### 2. Figma 컴포넌트 → React 컴포넌트 매핑

| Figma 컴포넌트     | React 파일                                 |
| ------------------ | ------------------------------------------ |
| `Avatar / Core`    | `components/session/AvatarCore.tsx`        |
| `Session / Screen` | `components/session/SessionScreen.tsx`     |
| `Quiz / Card`      | `components/quiz/QuizCard.tsx`             |
| `Waveform`         | `components/session/WaveformIndicator.tsx` |

> 컴포넌트 이름을 Figma와 1:1 매핑하면 핸드오프 혼선이 줄어듭니다.

---

### 3. 스펙 확인 방법 (Figma Dev Mode)

1. Figma에서 **Dev Mode** 전환 (`Shift + D`)
2. 레이어 선택 → 우측 패널에서 크기, 색상, 타이포그래피, 간격 확인
3. `Copy as CSS` / `Copy as Tailwind` 버튼 활용
4. 애니메이션 속성은 Framer Motion으로 구현 (`framer-motion`)

---

### 4. 에셋 내보내기

| 타입          | 권장 형식                 | 적용 위치                        |
| ------------- | ------------------------- | -------------------------------- |
| 아이콘        | SVG (또는 `lucide-react`) | 직접 import                      |
| 이미지        | WebP                      | `next/image`                     |
| 이모지/아바타 | 텍스트 이모지             | `AvatarCore.tsx` `persona.emoji` |
| 배경          | CSS gradient              | `globals.css`                    |

---

### 5. 반복 작업 사이클

```
Figma 수정
  → Dev Mode에서 스펙 확인
  → 컴포넌트 파일 수정 (색상·크기·간격)
  → npm run dev 로 실시간 확인
  → 필요시 Tailwind 토큰 추가
```

> **팁**: Figma의 Auto Layout 간격 값 = TailwindCSS의 `gap-*` / `p-*` / `m-*` 값과 4px 단위로 매핑됩니다. (Figma 8 = `gap-2`)
