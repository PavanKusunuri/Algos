// Reference solution: classic FizzBuzz.
// Time: O(n)  Space: O(1)
// Check "divisible by both" (i.e. by 15) first, or it would never be reached.
function fizzBuzz(n) {
  for (let i = 1; i <= n; i++) {
    if (i % 15 === 0) console.log('fizzbuzz');
    else if (i % 3 === 0) console.log('fizz');
    else if (i % 5 === 0) console.log('buzz');
    else console.log(i);
  }
}

module.exports = fizzBuzz;
