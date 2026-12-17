# Real interview questions: strings, arrays and objects

These 28 exercises (Stage 2 in the learning path) are the kind of short coding questions that come up in real screening rounds, ordered from basic to challenging. Each one has directions and Jest tests in `exercises/<name>/`, and a reference solution in `exercises/solutions/<name>/` that ends with the **method**, the **brute force it beats**, and its **time and space complexity**, with the reason for each. Try it yourself first, then open the solution.

## How to read the "Reported in" column

- **Named company**: a candidate wrote on Glassdoor or Naukri Code360 that this kind of question was asked. These are single, anonymous, unverified posts, and some were found through search snippets, so open the link for the full text. A report shows the question exists in the wild, not how often it is asked.
- **classic**: a well-known question that appears across many interview lists and courses (LeetCode-style, Cracking-the-Coding-Interview-style, JavaScript interview guides) and is not tied to one company here.

Other candidate reports that shaped the list: [a Deloitte report](https://www.glassdoor.ca/Interview/2-Dsa-questions-very-basic-ones-like-reverse-a-string-or-find-unique-elements-in-the-given-array-QTN_7551293.htm) of "very basic DSA questions like reverse a string or find unique elements in the given array" (the same pattern as `uniquechars` and `uniquearray`), a [Capgemini](https://www.glassdoor.ca/Interview/They-asked-one-JavaScript-coding-question-and-another-question-where-I-had-to-predict-the-output-of-a-JavaScript-code-snip-QTN_8721170.htm) report of one JavaScript coding question plus "predict the output", and a second [Cognizant](https://www.glassdoor.sg/Interview/Cognizant-Interview-E8014-RVW74574725.htm) report about the first character that appears only once.

## The questions

| Question | Level | Reported in | Method | Time | Space |
|---|---|---|---|---|---|
| **Real questions: strings and characters** | | | | | |
| 1. `uniquechars` Unique Characters | Basic | [Deloitte](https://www.glassdoor.ca/Interview/2-Dsa-questions-very-basic-ones-like-reverse-a-string-or-find-unique-elements-in-the-given-array-QTN_7551293.htm), [Accenture](https://www.glassdoor.com/Interview/Accenture-Interview-E4138-RVW6140772.htm), [TCS](https://www.naukri.com/code360/interview-experiences/tata-consultancy-services-tcs/interview-experience-by-amit-maurya-nov-2024-exp-0-2-years) | One pass with a Set of characters already seen. | `O(n)` | `O(k)` |
| 2. `isunique` Are All Characters Unique? | Basic | classic | Walk the string with a Set. | `O(n)` | `O(k)` |
| 3. `firstunique` First Non-Repeating Character | Basic | [Cognizant](https://static.glassdoor.at/Interview/Cognizant-Interview-E8014-RVW97532089.htm), [TCS](https://www.naukri.com/code360/interview-experiences/tata-consultancy-services-tcs/interview-experience-by-amit-maurya-nov-2024-exp-0-2-years) | Two passes. | `O(n)` | `O(k)` |
| 4. `duplicatechars` Find Duplicate Characters | Basic | [Coforge](https://www.glassdoor.ie/Interview/Coforge-Interview-E36319-RVW84739927.htm) | Count characters in a Map, then collect the characters whose count is above 1. | `O(n)` | `O(k)` |
| 5. `charfrequency` Character Frequency | Basic | [Practo](https://www.glassdoor.sg/Interview/Practo-Technologies-Interview-E512061-RVW93831428.htm), [Accenture](https://www.glassdoor.com/Interview/Accenture-Interview-E4138-RVW6140772.htm) | Loop once and increment a counter in a plain object (or Map) for each character: the frequency-map pattern. | `O(n)` | `O(k)` |
| 6. `reversewords` Reverse the Words | Basic | classic | Split on whitespace, drop empty pieces, reverse the array and join with a single space. | `O(n)` | `O(n)` |
| 7. `longestword` Longest Word | Basic | classic | Strip punctuation, split into words, then keep the longest seen so far. | `O(n)` | `O(n)` |
| 8. `wordfrequency` Word Frequency | Basic | classic | Normalise (lower case, strip punctuation), split into words, then count with an object: the frequency-map pattern. | `O(n)` | `O(w)` |
| **Real questions: arrays** | | | | | |
| 9. `uniquearray` Unique Elements of an Array | Basic | [Deloitte](https://www.glassdoor.ca/Interview/2-Dsa-questions-very-basic-ones-like-reverse-a-string-or-find-unique-elements-in-the-given-array-QTN_7551293.htm) | Pass the array through a Set, which stores each value once and remembers insertion order. | `O(n)` | `O(k)` |
| 10. `findduplicates` Find Duplicates in an Array | Basic | classic | Count occurrences in a Map, then collect the values whose count is greater than 1. | `O(n)` | `O(k)` |
| 11. `secondlargest` Second Largest Number | Basic | classic | Single pass keeping two variables: the largest and the second largest seen so far. | `O(n)` | `O(1)` |
| 12. `missingnumber` Missing Number | Basic | classic | Math: the sum of 1..n is n(n+1)/2. | `O(n)` | `O(1)` |
| 13. `intersection` Intersection of Two Arrays | Intermediate | classic | Put the second array in a Set for O(1) lookups, then walk the first array and keep values found there (removing each once used so it is not repeated). | `O(n + m)` | `O(m)` |
| 14. `mergesorted` Merge Two Sorted Arrays | Intermediate | classic | Two pointers, one per array. | `O(n + m)` | `O(n + m)` |
| 15. `rotatearray` Rotate an Array | Intermediate | classic | Reduce k with k % length (rotating by the length changes nothing), then slice the tail and put it in front. | `O(n)` | `O(n)` |
| 16. `flattenarray` Flatten a Nested Array | Intermediate | classic | Recursion: for each item, if it is an array flatten it and add the pieces, otherwise add it. | `O(n)` | `O(n)` |
| **Real questions: objects** | | | | | |
| 17. `groupby` Group Objects by a Key | Intermediate | classic | One pass: use the property value as a key in an accumulator object and push the item onto that key's array. | `O(n)` | `O(n)` |
| 18. `invertobject` Invert an Object | Basic | classic | Loop over Object.entries and write each pair back reversed into a new object. | `O(n)` | `O(n)` |
| 19. `flattenobject` Flatten a Nested Object | Intermediate | classic | Recursion that carries the path so far. | `O(n)` | `O(n)` |
| 20. `deepclone` Deep Clone | Intermediate | classic | Recursion: copy primitives as they are; for arrays and objects create a new container and deep-clone every child. | `O(n)` | `O(n)` |
| 21. `deepequal` Deep Equality | Intermediate | classic | Recursion: if both are objects, compare key counts then recurse on every key; otherwise compare with ===. | `O(n)` | `O(d)` |
| 22. `deepmerge` Deep Merge | Intermediate | classic | Copy a, then for each key in b: if both sides are plain objects recurse, otherwise take the value from b. | `O(n + m)` | `O(n + m)` |
| **Real questions: challenging** | | | | | |
| 23. `compressstring` String Compression | Intermediate | classic | Scan once, counting the current run. | `O(n)` | `O(n)` |
| 24. `longestcommonprefix` Longest Common Prefix | Intermediate | classic | Take the first string as the candidate prefix and shorten it until every other string starts with it. | `O(S)` | `O(1)` |
| 25. `stringrotation` String Rotation | Intermediate | classic | Trick: every rotation of a is a substring of a + a. | `O(n)` | `O(n)` |
| 26. `sortbyfrequency` Sort by Frequency | Challenging | classic | Count with a Map (it keeps first-seen order), sort the distinct values by count descending (the sort is stable), then repeat each value count times. | `O(n + k log k)` | `O(n)` |
| 27. `longestconsecutive` Longest Consecutive Sequence | Challenging | classic | Put all numbers in a Set. | `O(n)` | `O(n)` |
| 28. `longestpalindrome` Longest Palindromic Substring | Challenging | classic | Expand around each centre. | `O(n²)` | `O(1)` |

Here **n** is the input length and **k** the number of distinct values (k <= n). The reference solutions explain each bound.

## How to answer in an interview

1. **Clarify**: case sensitive? what to return for an empty input? keep the original order?
2. **Say the brute force first**, with its cost, then improve it. Interviewers often reward that progression.
3. **Name the data structure** that removes the extra work (Set for "seen before?", Map/object for counts, two pointers for sorted data).
4. **State time and space**, then **test edge cases**: empty, one item, all the same, all different, negatives, emoji.
