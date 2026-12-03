# 2027 일비트 팀명 공모전 (Open Board)

제목과 본문을 누구나 작성할 수 있는 공개 게시판입니다. React + Vite + Supabase로 구성되어 있으며, 실제 게시글은 Supabase 데이터베이스에 저장됩니다.

## 1. Supabase 데이터베이스 만들기

1. https://supabase.com 에서 무료 계정을 만들고 New project를 선택합니다.
2. 프로젝트 생성 후 왼쪽 메뉴의 **SQL Editor**를 엽니다.
3. 이 프로젝트의 `supabase-schema.sql` 전체 내용을 붙여넣고 Run을 누릅니다.
4. Project Settings → API에서 **Project URL**과 **anon / publishable key**를 확인합니다.

## 2. 로컬에서 실행하기

Node.js 20 이상을 설치한 뒤 프로젝트 폴더에서 실행합니다.

```bash
npm install
cp .env.example .env
```

`.env` 파일을 열어 Supabase 값을 입력합니다.

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY
```

그 다음 실행합니다.

```bash
npm run dev
```

## 3. 인터넷에 공개 배포하기 (Vercel)

1. 프로젝트 파일을 GitHub 저장소에 올립니다.
2. https://vercel.com 에서 GitHub 계정으로 로그인하고 Add New → Project를 선택합니다.
3. 해당 저장소를 Import합니다. Framework Preset은 Vite, Build Command는 `npm run build`, Output Directory는 `dist`로 설정합니다.
4. Environment Variables에 아래 두 값을 등록합니다.
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy를 누르면 공개 URL이 생성됩니다. 해당 주소를 공유하면 누구나 게시판을 볼 수 있습니다.

환경변수를 나중에 추가하거나 수정했다면 Vercel에서 재배포해야 적용됩니다.

## 공개 게시판 운영 시 참고

- 이 초기 버전은 로그인 없이 누구나 읽고 작성할 수 있습니다.
- 게시글 수정/삭제 기능은 공개 악용을 막기 위해 넣지 않았습니다.
- 익명 공개 작성은 스팸에 노출될 수 있습니다. 실제 공개 운영 전에는 CAPTCHA, 요청 빈도 제한, 관리자 신고/삭제 기능을 추가하는 것을 권장합니다.
- Supabase의 `anon` 키는 브라우저 공개용 키입니다. `service_role` 키는 절대 프론트엔드나 Vercel의 `VITE_` 환경변수에 넣지 마세요.
- 사용자 입력은 텍스트로만 출력하며 HTML로 실행하지 않습니다.

## 기능

- 게시글 작성 (제목, 본문, 선택 작성자명)
- 전체 게시글 최신순 조회
- 검색
- 새로고침
- 반응형 레이아웃
