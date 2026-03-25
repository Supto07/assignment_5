1. Difference between var, let, const
var is the old way to declare variables. It has function scope and can be redeclared, which sometimes creates problems.
let is block scoped, meaning it only works inside {}. You can change its value, but you cannot redeclare it.
const is also block scoped, but once you assign a value, you cannot change it. However, for objects and arrays, inner values can still be modified.

2. What is the spread operator (...)?
The spread operator is used to expand values from arrays or objects.
It helps to copy or merge data easily.
Example: [...arr1, ...arr2]
In simple words, it spreads out the values.

3. Difference between map(), filter(), forEach()
map() returns a new array by transforming each element.
filter() returns a new array with elements that match a condition.
forEach() just loops through elements and does not return anything.

4. What is an arrow function?
An arrow function is a shorter way to write a function using =>.
It makes code look cleaner and is often used for small functions.
Example:
const add = (a, b) => a + b
But in some cases, its behavior with this can be different.

5. What are template literals?
Template literals are used to write strings using backticks ` `.
They allow inserting variables easily using ${}.
Example:
`Hello ${name}`
It makes string writing easier and cleaner than using concatenation.