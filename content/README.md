# content — 홈페이지 사진·글 관리 폴더

홈페이지에 올라가는 프로젝트 사진과 글은 **이 폴더 하나에서만** 관리합니다.

```
content/
├─ projects.json         프로젝트 글·스펙·사진 목록
├─ solution-cases.json   LAB:Solution 용도변경 사례 (procedure / internalNote는 사이트에 노출 안 됨)
├─ modular-cases.json    LAB:Modular 진행 사례 (소재지는 "강원 홍천"처럼 시·도 약칭 + 시·군, units = 모듈 수)
└─ projects/
   ├─ p-001/  Fig 1. ….jpg  …
   └─ p-013/  Fig 1. ….jpg  …
```

## 새 프로젝트 추가
1. `projects/p-0xx/` 폴더를 만들고 사진을 넣습니다. 파일명은 `Fig 1. 설명.jpg`, `Fig 2. 설명.jpg` … 순서로.
2. `projects.json` 맨 끝에 항목을 추가합니다 (아래 필드 참고). `gallery`에는 사진 파일명을 그대로 적습니다.
3. 사진은 장당 2–3MB 이하(긴 변 약 2500px)를 권장합니다.

## 사이트에 올라가지 않는 파일
- 영상(`.mp4`, `.mov`) — 사이트 영상은 Vimeo 링크(`vimeo` 필드)로 연결합니다.
- 메모(`.md`), 도면 원본(`.dwg`)
- 고화질 원본·영상·도면 보관은 `MMO_Raw_Assets`(구글드라이브)를 사용합니다.

## projects.json 필드
| 필드 | 예시 | 설명 |
| --- | --- | --- |
| `id` | `p-013` | 폴더 이름과 동일 |
| `year` / `status` | `2026` / `built` · `unbuilt` | |
| `category` | `["Commercial", "Interior"]` | TYPOLOGY: Housing · Commercial · Office · Industrial / SCOPE: Architecture · Interior |
| `subCategory` | `create` · `value-up` | 신축 / 리모델링·밸류업 |
| `title` | `카페 무무무 조경` | 카드·상세 제목 |
| `buildingType` | `카페 외부 조경` | 제목 아래 용도 표기. 앞에 `(임시)`를 붙이면 화면에는 빠지고 표시됩니다 |
| `mainpjt` | `y` · `n` | `y`면 메인 페이지에 노출 |
| `maintext` | 소개글 (줄바꿈 `\n`) | |
| `spec` | `위치`, `용도`, `구분`, `대지면적`, `연면적`, `규모`, `사진` … | 상세 페이지 스펙 표 |
| `gallery` | `["Fig 1. ….jpg", …]` | 표시 순서 |
| `heroExclude` | `["Fig 2. ….jpg"]` | 메인 상단 대표 사진에서 제외할 사진 (선택) |
| `vimeo` | `"https://vimeo.com/…"` 또는 `["…", "…"]` | 영상 (선택). 여러 개면 프로젝트 목록(/projects)에는 그중 1개만 랜덤 노출, 상세 페이지에는 전부 표시 |
| `annotation` | 안내 문구 | 상세 페이지 좌하단 안내 (선택) |
