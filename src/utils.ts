export function staticImplements<T>() {
  return function <U extends T>(constructor: U) {
    constructor;
  };
}
