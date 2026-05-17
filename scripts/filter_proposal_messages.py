"""
사용자 제안과 관련된 메시지를 추출.

제안의 핵심 축:
1. 채팅 볼륨이 너무 많아 주요 자료/공지를 놓침
2. 반복 질문 (특히 강의 자료 재요청)
3. 자유로운 소통은 유지하되, 소주제 논의는 별도 스트림으로 정리되었으면

따라서 매칭 대상:
- 강의 자료 요청/재요청, 공지 묻힘, 채팅 흐름 토로
- 카톡 채팅을 정리/구분/분리하자는 의견, 채널/스레드/카테고리 도입 제안
- 대안 플랫폼 언급(디스코드, 슬랙, 노션 등)
- 너무 많아서 따라가기 힘들다는 류의 푸념
"""

import csv
import re
import sys
from pathlib import Path

SRC = Path("chats/KakaoTalk_Chat_[실밸개발자] 바이브코딩 클럽_2026-05-15-13-59-25.csv")
DST = Path("chats/proposal_relevant_messages.csv")

# 강의 자료 재요청 패턴
LECTURE_MATERIAL = [
    r"강의\s*자료",
    r"강의자료",
    r"강의\s*영상",
    r"강의\s*다시",
    r"자료\s*어디",
    r"자료\s*공유",
    r"자료\s*다시",
    r"녹화\s*영상",
    r"녹화본",
    r"다시\s*보기",
    r"다시보기",
    r"링크\s*어디",
    r"링크\s*공유",
    r"링크\s*다시",
    r"재공유",
]

# 채팅 흐름/볼륨 토로
VOLUME_PAIN = [
    r"카톡.{0,8}(많|쌓|폭주|폭발|쏟아|넘쳐|올라)",
    r"채팅.{0,8}(많|쌓|폭주|폭발|넘쳐|올라)",
    r"메시지.{0,8}(많|쌓|넘쳐)",
    r"따라가(기|지).{0,8}(힘들|어렵|벅)",
    r"읽(기|지|을).{0,8}(힘들|어렵|벅|포기)",
    r"안\s*읽(은|음|기)",
    r"못\s*읽",
    r"놓치",
    r"묻혀",
    r"파묻",
    r"스크롤.{0,8}(많|길|올려|내려)",
    r"흐름.{0,8}(놓|따라|파악)",
    r"공지.{0,8}(놓치|묻|어디|못)",
]

# 정리/분리/구분 니즈
ORGANIZE = [
    r"주제별",
    r"카테고리",
    r"카톡.{0,4}(분리|나누|구분|정리)",
    r"채널",
    r"스레드",
    r"오픈\s*채팅",
    r"단톡.{0,6}(분리|나누|나눠|구분|정리|쪼개)",
    r"방.{0,6}(분리|나누|나눠|쪼개)",
    r"분리하",
    r"나눠.{0,4}(주|보|면)",
    r"구분.{0,4}(되|짓|하)",
    r"정리.{0,4}(되|하|좀|필요)",
    r"따로.{0,6}(방|채널|만들|논의|얘기|이야기)",
    r"별도.{0,6}(방|채널|스레드)",
    r"소주제",
    r"세부\s*주제",
    r"QnA",
    r"Q\s*&\s*A",
    r"질의응답",
]

# 대안 플랫폼
ALT_PLATFORM = [
    r"디스코드",
    r"discord",
    r"슬랙",
    r"slack",
    r"노션",
    r"notion",
    r"게더타운",
    r"포럼",
    r"커뮤니티\s*(사이트|플랫폼|툴)",
]

# 반복 질문 인식 시그널
REPEATED = [
    r"또\s*질문",
    r"또\s*물어",
    r"또\s*올려",
    r"또\s*공유",
    r"중복\s*질문",
    r"같은\s*질문",
    r"반복.{0,4}(질문|문의|요청)",
    r"몇\s*번째",
    r"여러\s*번",
    r"위에.{0,6}(있|올라|답|공유)",
    r"위.{0,4}(스크롤|올려)",
]

# 요약/검색/큐레이션 등 해결책 단서
SOLUTION_HINT = [
    r"요약",
    r"데일리\s*요약",
    r"하이라이트",
    r"큐레이션",
    r"선별",
    r"검색.{0,4}(되|이|기능|할|어)",
    r"북마크",
    r"찾기\s*어",
    r"찾기\s*힘",
    r"인덱스",
    r"아카이브",
    r"FAQ",
    r"자주\s*묻",
    r"자주묻",
]

ALL_PATTERNS = {
    "lecture_material": [re.compile(p, re.IGNORECASE) for p in LECTURE_MATERIAL],
    "volume_pain": [re.compile(p, re.IGNORECASE) for p in VOLUME_PAIN],
    "organize": [re.compile(p, re.IGNORECASE) for p in ORGANIZE],
    "alt_platform": [re.compile(p, re.IGNORECASE) for p in ALT_PLATFORM],
    "repeated": [re.compile(p, re.IGNORECASE) for p in REPEATED],
    "solution_hint": [re.compile(p, re.IGNORECASE) for p in SOLUTION_HINT],
}

# 매칭됐지만 주제와 무관한 코드/기술 컨텍스트
NEGATIVE_CONTEXT = [
    re.compile(r"파일\s*(을|를|만|좀)?\s*(분리|나누)"),
    re.compile(r"코드\s*(를|만)?\s*(분리|나누)"),
    re.compile(r"@import"),
    re.compile(r"import\s+(분리|나누)"),
    re.compile(r"모듈\s*(분리|나누)"),
    re.compile(r"컴포넌트\s*(분리|나누)"),
    re.compile(r"브랜치\s*(분리|나누)"),
    re.compile(r"이미지\s*분리"),
    re.compile(r"DB\s*(분리|나누)"),
    re.compile(r"context\s*(분리|나누)", re.IGNORECASE),
    re.compile(r"세션\s*(분리|나누)"),
    re.compile(r"세션을\s*나누"),
    re.compile(r"채팅을\s*나누"),  # 추후 화이트리스트로 처리
]

SYSTEM_NOISE = [
    re.compile(r"joined this chatroom"),
    re.compile(r"left this chatroom"),
    re.compile(r"^Photo$"),
    re.compile(r"^Video$"),
    re.compile(r"^Voice Note$"),
    re.compile(r"^File:"),
    re.compile(r"^Emoticons?$"),
    re.compile(r"The message has been deleted"),
    re.compile(r"^Please beware"),
]


URL_ONLY = re.compile(r"^\s*(https?://\S+|\S+\.com/\S*)\s*$")


def classify(message: str) -> list[str]:
    tags = []
    for tag, patterns in ALL_PATTERNS.items():
        if any(p.search(message) for p in patterns):
            tags.append(tag)
    return tags


def is_noise(message: str) -> bool:
    stripped = message.strip()
    if not stripped:
        return True
    if URL_ONLY.match(stripped):
        return True
    return any(p.search(message) for p in SYSTEM_NOISE)


def has_negative_context(message: str, tags: list[str]) -> bool:
    """코드/파일 분리처럼 'organize' 키워드만 매칭된 경우 제외."""
    if tags != ["organize"] and "organize" in tags and len(tags) > 1:
        return False
    if any(p.search(message) for p in NEGATIVE_CONTEXT):
        # 채팅 관련 단어가 함께 있으면 살림
        if re.search(r"(카톡|단톡|채팅방|채널|주제|토픽|스레드|커뮤니티|공지|질문)", message):
            return False
        return True
    return False


def main() -> int:
    if not SRC.exists():
        print(f"missing: {SRC}", file=sys.stderr)
        return 1

    matched = []
    counts = {k: 0 for k in ALL_PATTERNS}

    with SRC.open(encoding="utf-8-sig", newline="") as f:
        reader = csv.reader(f)
        header = next(reader)
        for row in reader:
            if len(row) < 3:
                continue
            date, user, message = row[0], row[1], row[2]
            if is_noise(message):
                continue
            tags = classify(message)
            if not tags:
                continue
            if has_negative_context(message, tags):
                continue
            for t in tags:
                counts[t] += 1
            matched.append((date, user, message))

    with DST.open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(header)
        for row in matched:
            writer.writerow(row)

    print(f"total matched: {len(matched)}")
    for k, v in counts.items():
        print(f"  {k}: {v}")
    print(f"saved -> {DST}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
