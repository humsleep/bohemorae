import type { Sample } from "@/lib/samples";

const sample: Sample = {
  slug: "freelancer",
  type: "강사·프리랜서",
  category: "개인",
  plan: 0,
  theme: "ink",
  name: "윤하람 글쓰기 강의",
  tagline: "기업·기관 출강 9년, 보고서와 메일 쓰기",
  intro:
    "경력, 강의 주제, 문의를 한 화면에 담는 강사·프리랜서용 1페이지 디자인입니다. 귀리색 바탕과 짙은 초록 글자, 명조 제목으로 차분한 인상을 줍니다.",
  phone: "010-0000-0000",
  cta: "강의 주제 보기",
  links: [
    { kind: "email", label: "이메일", handle: "class@example.com", href: "mailto:class@example.com" },
    { kind: "blog", label: "블로그", handle: "글쓰기 노트", href: "https://blog.naver.com/" },
    { kind: "kakao", label: "카카오톡", handle: "문의 채널", href: "https://open.kakao.com/" },
  ],
  stats: [
    ["9년", "출강 경력"],
    ["120회+", "기업 사내 교육"],
    ["60회+", "공공기관 직무 교육"],
  ],
  sections: [
    {
      kind: "about",
      title: "읽는 사람이 바로 이해하는 글",
      body: "윤하람은 9년 동안 기업과 공공기관에서 보고서, 메일, 기획서 쓰기를 가르쳤습니다. 강의는 수강생이 실제로 쓴 문서를 고쳐 보는 실습 중심으로 진행합니다.",
    },
    {
      kind: "cards",
      title: "강의 주제",
      items: [
        ["한 장 보고서 쓰기", "결론부터 쓰는 구조와 문장 다듬기. 4시간 과정."],
        ["업무 메일 쓰기", "제목, 첫 문장, 요청 사항을 분명히 쓰는 법. 2시간 과정."],
        ["기획서 쓰기", "문제, 해법, 근거의 흐름을 세우는 법. 8시간 과정."],
        ["1:1 문서 첨삭", "쓰신 문서를 직접 고치고 이유를 설명해 드립니다."],
      ],
    },
    {
      kind: "steps",
      title: "출강은 이렇게 준비합니다",
      items: [
        { name: "문의", desc: "인원, 직무, 원하는 날짜를 알려 주세요.", time: "강의 3주 전까지" },
        { name: "사전 과제", desc: "수강생이 실제로 쓴 보고서나 메일을 한 편씩 받습니다.", time: "강의 1주 전" },
        { name: "강의", desc: "받은 글을 예시로 고쳐 가며 진행합니다.", time: "2~8시간" },
        { name: "첨삭 회신", desc: "강의 뒤 다시 쓴 글을 한 번 더 봐 드립니다.", time: "강의 후 2주 안" },
      ],
    },
    {
      kind: "prices",
      title: "경력",
      groups: [
        {
          name: "출강",
          items: [
            ["기업 사내 교육", "120회 이상"],
            ["공공기관 직무 교육", "60회 이상"],
            ["대학 특강", "25회"],
          ],
        },
        {
          name: "강의료",
          items: [
            ["2시간 특강", "60만원부터"],
            ["종일 과정(8시간)", "180만원부터"],
          ],
        },
      ],
    },
    {
      kind: "reviews",
      title: "수강 후기",
      items: [
        ["제 보고서를 그 자리에서 고쳐 주셔서 바로 써먹었습니다.", "제조사 교육 수강생"],
        ["메일 쓰는 시간이 절반으로 줄었습니다.", "공공기관 수강생"],
      ],
    },
    {
      kind: "contact",
      title: "출강 문의",
      body: "일정, 인원, 대상을 알려주시면 하루 안에 답변드립니다.",
      cta: "문의 전화",
      figure: "laptop",
    },
  ],
};

export default sample;
