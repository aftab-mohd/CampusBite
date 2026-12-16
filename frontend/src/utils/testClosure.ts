
import { createCartCounter } from './cartCounter';

const counter = createCartCounter();

console.log(counter()); // 1
console.log(counter()); // 2
console.log(counter()); // 3
console.log(counter()); // 4
