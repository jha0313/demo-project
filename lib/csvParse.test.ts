import { describe, it, expect } from "vitest";
import { parseChatCsv } from "./csvParse";

describe("parseChatCsv", () => {
  describe("정상 파싱", () => {
    it("영문 헤더(date, user, message)를 표준 키에 매핑한다", () => {
      const csv = [
        "date,user,message",
        "2026-05-15 10:00,alice,hello",
        "2026-05-15 10:01,bob,hi there",
      ].join("\n");

      const result = parseChatCsv(csv);

      expect(result.totalRows).toBe(2);
      expect(result.filteredOut).toBe(0);
      expect(result.messages).toEqual([
        { timestamp: "2026-05-15 10:00", user: "alice", message: "hello" },
        { timestamp: "2026-05-15 10:01", user: "bob", message: "hi there" },
      ]);
    });

    it("한글 헤더(시간, 닉네임, 내용)를 표준 키에 매핑한다", () => {
      const csv = [
        "시간,닉네임,내용",
        "오후 1:00,홍길동,안녕하세요",
      ].join("\n");

      const result = parseChatCsv(csv);

      expect(result.messages).toEqual([
        { timestamp: "오후 1:00", user: "홍길동", message: "안녕하세요" },
      ]);
    });

    it("부분 일치(includes)로 헤더 별칭을 인식한다", () => {
      const csv = [
        "chat_date,username,message_text",
        "2026-01-01,alice,hello",
      ].join("\n");

      const result = parseChatCsv(csv);

      expect(result.messages[0]).toEqual({
        timestamp: "2026-01-01",
        user: "alice",
        message: "hello",
      });
    });

    it("메시지의 앞뒤 공백을 trim 한다", () => {
      const csv = [
        "date,user,message",
        "2026-01-01,alice,  hello  ",
      ].join("\n");

      const result = parseChatCsv(csv);

      expect(result.messages[0].message).toBe("hello");
    });
  });

  describe("시스템 메시지 필터링", () => {
    it("영문 시스템 메시지를 필터링한다", () => {
      const csv = [
        "date,user,message",
        "2026-01-01,alice,hello",
        "2026-01-01,bob,bob joined this chatroom",
        "2026-01-01,carol,Announcement in Boards: read this",
        "2026-01-01,dave,dave left this chatroom",
      ].join("\n");

      const result = parseChatCsv(csv);

      expect(result.totalRows).toBe(4);
      expect(result.filteredOut).toBe(3);
      expect(result.messages).toHaveLength(1);
      expect(result.messages[0].message).toBe("hello");
    });

    it("한글 시스템 메시지를 필터링한다", () => {
      const csv = [
        "시간,닉네임,내용",
        "1:00,system,홍길동 님이 들어왔습니다",
        "1:01,홍길동,안녕",
        "1:02,system,홍길동님이 채팅방을 나갔습니다",
      ].join("\n");

      const result = parseChatCsv(csv);

      expect(result.filteredOut).toBe(2);
      expect(result.messages.map((m) => m.message)).toEqual(["안녕"]);
    });

    it("빈 메시지/공백만 있는 메시지를 시스템 메시지로 간주해 필터링한다", () => {
      const csv = [
        "date,user,message",
        "1,alice,hello",
        "2,bob,",
        "3,carol,   ",
      ].join("\n");

      const result = parseChatCsv(csv);

      expect(result.filteredOut).toBe(2);
      expect(result.messages).toHaveLength(1);
      expect(result.messages[0].user).toBe("alice");
    });

    it("filteredOut + messages.length 가 totalRows 와 일치한다", () => {
      const csv = [
        "date,user,message",
        "1,alice,hello",
        "2,bob,bob joined this chatroom",
        "3,carol,world",
      ].join("\n");

      const result = parseChatCsv(csv);

      expect(result.filteredOut + result.messages.length).toBe(result.totalRows);
    });
  });

  describe("에러 케이스", () => {
    it("필수 컬럼(message)이 누락되면 throw 하고 에러 메시지에 컬럼명을 포함한다", () => {
      const csv = ["date,user", "2026-01-01,alice"].join("\n");

      expect(() => parseChatCsv(csv)).toThrow(/message/);
    });

    it("데이터 행이 0개면 throw 한다", () => {
      const csv = "date,user,message\n";

      expect(() => parseChatCsv(csv)).toThrow(/데이터 행이 없습니다/);
    });
  });
});
