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

  describe("set", () => {
    test("should insert a new key-value pair", () => {
      hashMap.set("name", "Alice");

      expect(hashMap.size).toBe(1);
    });

    test("should update value for existing key", () => {
      hashMap.set("name", "Alice");
      hashMap.set("name", "Bob");

      expect(hashMap.size).toBe(1);
    });

    test("should handle multiple unique keys", () => {
      hashMap.set("a", 1);
      hashMap.set("b", 2);
      hashMap.set("c", 3);

      expect(hashMap.size).toBe(3);
    });

    test("should handle collisions", () => {
      const key1 = "a";
      const key2 = "q";

      hashMap.set(key1, "first");
      hashMap.set(key2, "second");

      const index = hashMap.hash(key1);
      expect(hashMap.buckets[index].key).toBe("a");
      expect(hashMap.buckets[index].nextNode.key).toBe("q");
      expect(hashMap.size).toBe(2);
    });

    test("should handle collisions by chaining", () => {
      hashMap.set("ab", "value1");
      hashMap.set("ba", "value2");

      expect(hashMap.size).toBe(2);
    });

    test("should resize when load factor exceeded", () => {
      const initialCapacity = hashMap.capacity;

      for (let i = 0; i < 20; i++) {
        hashMap.set(`key${i}`, `value${i}`);
      }

      expect(hashMap.capacity).toBeGreaterThan(initialCapacity);
      expect(hashMap.size).toBe(20);
    });

    test("should maintain data after resize", () => {
      hashMap.set("alpha", "value1");
      hashMap.set("beta", "value2");

      for (let i = 0; i < 20; i++) {
        hashMap.set(`key${i}`, `value${i}`);
      }

      expect(hashMap.size).toBe(22);
    });

    test("should handle empty string keys", () => {
      hashMap.set("", "empty");

      expect(hashMap.size).toBe(1);
    });

    test("should handle various value types", () => {
      hashMap.set("number", 42);
      hashMap.set("string", "hello");
      hashMap.set("object", { a: 1 });
      hashMap.set("array", [1, 2, 3]);
      hashMap.set("null", null);
      hashMap.set("undefined", undefined);

      expect(hashMap.size).toBe(6);
    });
  });

  describe("get", () => {
    let hashSpy;

    beforeEach(() => {
      hashSpy = jest.spyOn(hashMap, "hash").mockReturnValue(5);
      hashMap.set("apple", "red");
      hashMap.set("banana", "yellow");
      hashMap.set("cucumber", "green");
    });

    afterEach(() => {
      hashSpy.mockRestore();
    });

    test("Returns the value of the key if the node is not nested", () => {
      expect(hashMap.get("apple")).toBe("red");
    });

    test("Returns the value of the key if the node is nested", () => {
      expect(hashMap.get("banana")).toBe("yellow");
      expect(hashMap.get("cucumber")).toBe("green");
    });

    test("Returns null if the key is not found", () => {
      expect(hashMap.get("orange")).toBeNull();
    });
  });

  describe("has", () => {
    let hashSpy;

    beforeEach(() => {
      hashSpy = jest.spyOn(hashMap, "hash").mockReturnValue(5);
      hashMap.set("apple", "red");
      hashMap.set("banana", "yellow");
      hashMap.set("cucumber", "green");
    });

    afterEach(() => {
      hashSpy.mockRestore();
    });

    test("Returns true if the node is found and not nested", () => {
      expect(hashMap.get("apple")).toBeTruthy();
    });

    test("Returns true if the node is found and nested", () => {
      expect(hashMap.get("banana")).toBeTruthy();
      expect(hashMap.get("cucumber")).toBeTruthy();
    });

    test("Returns null if the key is not found", () => {
      expect(hashMap.get("orange")).toBeFalsy();
    });
  });

  describe("remove", () => {
    test("returns true when removing an existing key", () => {
      hashMap.set("apple", "red");

      const result = hashMap.remove("apple");

      expect(result).toBeTruthy();
    });

    test("returns false when key is not in hash map", () => {
      const result = hashMap.remove("nonexistent");

      expect(result).toBeFalsy();
    });

    test("removes the entry and key is no longer accessible", () => {
      hashMap.set("apple", "red");

      hashMap.remove("apple");

      expect(hashMap.get("apple")).toBeNull();
    });

    test("decrements size when removing an entry", () => {
      hashMap.set("apple", "red");
      hashMap.set("banana", "yellow");

      hashMap.remove("apple");

      expect(hashMap.size).toBe(1);
    });

    test("removes key from collision chain (middle node)", () => {
      const hashSpy = jest.spyOn(hashMap, "hash").mockReturnValue(5);
      hashMap.set("apple", "red");
      hashMap.set("banana", "yellow");
      hashMap.set("cherry", "pink");

      const result = hashMap.remove("banana");

      expect(result).toBeTruthy();
      expect(hashMap.get("banana")).toBeNull();
      expect(hashMap.get("apple")).toBe("red");
      expect(hashMap.get("cherry")).toBe("pink");

      hashSpy.mockRestore();
    });

    test("removes key from collision chain (tail node)", () => {
      const hashSpy = jest.spyOn(hashMap, "hash").mockReturnValue(5);
      hashMap.set("apple", "red");
      hashMap.set("banana", "yellow");

      const result = hashMap.remove("banana");

      expect(result).toBeTruthy();
      expect(hashMap.get("banana")).toBeNull();
      expect(hashMap.get("apple")).toBe("red");

      hashSpy.mockRestore();
    });

    test("removing non-existent key in collision chain returns false", () => {
      const hashSpy = jest.spyOn(hashMap, "hash").mockReturnValue(5);
      hashMap.set("apple", "red");
      hashMap.set("banana", "yellow");

      const result = hashMap.remove("cherry");

      expect(result).toBeFalsy();

      hashSpy.mockRestore();
    });

    test("can re-insert key after removal", () => {
      hashMap.set("apple", "red");
      hashMap.remove("apple");

      hashMap.set("apple", "green");

      expect(hashMap.get("apple")).toBe("green");
      expect(hashMap.size).toBe(1);
    });

    test("removing head of collision chain preserves other nodes", () => {
      const hashSpy = jest.spyOn(hashMap, "hash").mockReturnValue(5);
      hashMap.set("apple", "red");
      hashMap.set("banana", "yellow");
      hashMap.set("cherry", "pink");

      hashMap.remove("apple");

      expect(hashMap.get("apple")).toBeNull();
      expect(hashMap.has("banana")).toBe(true);
      expect(hashMap.has("cherry")).toBe(true);
      expect(hashMap.size).toBe(2);

      hashSpy.mockRestore();
    });

    test("removing all entries from collision chain empties the bucket", () => {
      const hashSpy = jest.spyOn(hashMap, "hash").mockReturnValue(5);
      hashMap.set("apple", "red");
      hashMap.set("banana", "yellow");

      hashMap.remove("apple");
      hashMap.remove("banana");

      hashSpy.mockRestore();
      expect(hashMap.size).toBe(0);
      expect(hashMap.has("apple")).toBeFalsy();
      expect(hashMap.has("banana")).toBeFalsy();
    });

    test("multiple removals update size correctly", () => {
      hashMap.set("a", 1);
      hashMap.set("b", 2);
      hashMap.set("c", 3);
      hashMap.set("d", 4);

      hashMap.remove("b");
      hashMap.remove("d");

      expect(hashMap.size).toBe(2);
      expect(hashMap.has("a")).toBe(true);
      expect(hashMap.has("c")).toBe(true);
    });
  });
});
