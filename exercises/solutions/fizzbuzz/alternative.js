// Another way: build the word piece by piece.
// Time: O(n).
// Space: O(1).
// How to choose: both are correct. This one has no "divisible by 15" test to
// forget, and is easier to extend: "bazz for 7" is one more line. The chain
// of ifs is easier to read at first sight.
function fizzBuzz(n) {
  for (let i = 1; i <= n; i++) {
    let word = '';
    if (i % 3 === 0) word += 'fizz';
    if (i % 5 === 0) word += 'buzz';
    console.log(word || i);                  // no word: print the number
  }
}

module.exports = fizzBuzz;
