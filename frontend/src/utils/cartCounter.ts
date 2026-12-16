
export function createCartCounter() {
  let count = 0;

  return function () {
    count++;
    return count;
  };
}
