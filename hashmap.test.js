import { HashMap } from "./hashmap";

describe("HashMap", () => {
  let hashMap;

  beforeEach(() => {
    hashMap = new HashMap();
  });

  describe("hash", () => {
    test("hash function should produce a consistent output for the same string", () => {
      const result = hashMap.hash("AbdulRahman");

      expect(result).toBe(hashMap.hash("AbdulRahman"));
      expect(typeof hashMap.hash("AbdulRahman")).toBe("number");
    });

    test("different inputs should produce different hash codes", () => {
      const hash1 = hashMap.hash("apple");
      const hash2 = hashMap.hash("apply");
      const hash3 = hashMap.hash("apple ");

      expect(hash1).not.toBe(hash2);
      expect(hash1).not.toBe(hash3);
    });

    test("is deterministic", () => {
      const input = "Knowledge";
      const firstRun = hashMap.hash(input);
      const secondRun = hashMap.hash(input);

      expect(firstRun).toBe(secondRun);
    });
  });
});
