// Reference solution: capitalize the first letter of every word.
// Time: O(n)  Space: O(n) for the output string.
// A character starts a word if it is first, or the character before it is a space.
function capitalize(str) {
  let result = '';
  for (let i = 0; i < str.length; i++) {
    const startsWord = i === 0 || str[i - 1] === ' ';
    result += startsWord ? str[i].toUpperCase() : str[i];
  }
  return result;
}

// Split/join alternative:
//   return str.split(' ').map(w => w.slice(0, 1).toUpperCase() + w.slice(1)).join(' ');

module.exports = capitalize;
