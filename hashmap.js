class Node {
  constructor(key, value) {
    this.key = key;
    this.value = value;
    this.nextNode = null;
  }
}

export class HashMap {
  constructor() {
    this.loadFactor = 0.75;
    this.capacity = 16;
    this.buckets = new Array(this.capacity);
    this.size = 0;
  }

  hash(key) {
    let hashCode = 0;

    const primeNumber = 31;
    for (let i = 0; i < key.length; i++) {
      hashCode = (primeNumber * hashCode + key.charCodeAt(i)) % this.capacity;
    }

    return hashCode;
  }

  set(key, value) {
    this._insert(key, value);

    // Resizing the hash map
    let sizeCapacity = this.size / this.capacity;
    if (sizeCapacity > this.loadFactor) {
      let oldBuckets = this.buckets;

      this.capacity *= 2;
      this.buckets = new Array(this.capacity);
      this.size = 0;

      // Reallocating the old buckets
      oldBuckets.forEach((bucket) => {
        if (bucket) {
          let node = bucket;

          while (node) {
            this._insert(node.key, node.value);
            node = node.nextNode;
          }
        }
      });
    }
  }

  get(key) {
    const index = this.hash(key);
    let tmp = this.buckets[index];
    let result = null;

    while (tmp) {
      if (tmp.key === key) {
        result = tmp.value;
        break;
      }
      tmp = tmp.nextNode;
    }

    return result;
  }

  has(key) {
    const index = this.hash(key);
    let tmp = this.buckets[index];
    let result = false;

    while (tmp) {
      if (tmp.key === key) {
        result = true;
        break;
      }
      tmp = tmp.nextNode;
    }

    return result;
  }

  remove(key) {
    const index = this.hash(key);
    let tmp = this.buckets[index];
    let prev = null;
    let result = false;

    while (tmp) {
      if (tmp.key === key) {
        if (prev === null) this.buckets[index] = tmp.nextNode;
        else prev.nextNode = tmp.nextNode;
        result = true;
        this.size--;
        break;
      }

      prev = tmp;
      tmp = tmp.nextNode;
    }

    return result;
  }

  length() {
    return this.size;
  }

  clear() {
    this.buckets = new Array(this.capacity);
    this.size = 0;
    console.log("Successfully cleared");
  }

  keys() {
    return this._collect((node) => node.key);
  }

  values() {
    return this._collect((node) => node.value);
  }

  entries() {
    return this._collect((node) => [node.key, node.value]);
  }

  _insert(key, value) {
    const index = this.hash(key);

    if (!this.buckets[index]) {
      this.buckets[index] = new Node(key, value);
      this.size++;
    } else {
      // Dealing with collision
      let tmp = this.buckets[index];
      let lastNode = null;

      while (tmp) {
        if (tmp.key === key) {
          tmp.value = value;
          return;
        }

        lastNode = tmp;
        tmp = tmp.nextNode;
      }

      lastNode.nextNode = new Node(key, value);
      this.size++;
    }
  }

  _collect(callback) {
    const result = [];

    for (let i = 0; i < this.capacity; i++) {
      let tmp = this.buckets[i];

      while (tmp) {
        result.push(callback(tmp));
        tmp = tmp.nextNode;
      }
    }

    return result;
  }
}
