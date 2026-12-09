export const PROBLEMS = [
  { id: 1, title: 'Two Sum', diff: 'Easy', topic: 'DSA', acc: '51%', fn: 'twoSum',
    desc: 'Given an array nums and an integer target, return the indices of the two numbers that add up to target. Exactly one solution exists.',
    starter: 'function twoSum(nums, target) {\n  // write your code here\n}',
    tests: [[[[2, 7, 11, 15], 9], [0, 1]], [[[3, 2, 4], 6], [1, 2]], [[[3, 3], 6], [0, 1]]],
    sol: { note: 'One pass with a hash map: for each value look up its complement.', code: 'function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n}\n// Time O(n), Space O(n)' } },
  { id: 2, title: 'Valid Parentheses', diff: 'Easy', topic: 'DSA', acc: '40%', fn: 'isValid',
    desc: 'Given a string containing only ()[]{} characters, decide whether the brackets are closed in the correct order.',
    starter: 'function isValid(s) {\n  // write your code here\n}',
    tests: [[['()'], true], [['()[]{}'], true], [['(]'], false], [['([)]'], false]],
    sol: { note: 'A stack matches each closer with the most recent opener.', code: 'function isValid(s) {\n  const pairs = { ")": "(", "]": "[", "}": "{" };\n  const stack = [];\n  for (const ch of s) {\n    if (pairs[ch]) { if (stack.pop() !== pairs[ch]) return false; }\n    else stack.push(ch);\n  }\n  return stack.length === 0;\n}\n// Time O(n), Space O(n)' } },
  { id: 3, title: 'Reverse String', diff: 'Easy', topic: 'Algorithms', acc: '76%', fn: 'reverseString',
    desc: 'Return the reverse of the input string s.',
    starter: 'function reverseString(s) {\n  // write your code here\n}',
    tests: [[['hello'], 'olleh'], [['AI'], 'IA'], [[''], '']],
    sol: { note: 'Walk the string backwards and build the result.', code: 'function reverseString(s) {\n  let out = "";\n  for (let i = s.length - 1; i >= 0; i--) out += s[i];\n  return out;\n}\n// Time O(n), Space O(n)' } },
  { id: 4, title: 'Binary Search', diff: 'Easy', topic: 'Algorithms', acc: '55%', fn: 'search',
    desc: 'Given a sorted array nums and a target, return the index of target or -1. Your solution must run in O(log n).',
    starter: 'function search(nums, target) {\n  // write your code here\n}',
    tests: [[[[-1, 0, 3, 5, 9, 12], 9], 4], [[[-1, 0, 3, 5, 9, 12], 2], -1], [[[5], 5], 0]],
    sol: { note: 'Halve the search range each step.', code: 'function search(nums, target) {\n  let low = 0, high = nums.length - 1;\n  while (low <= high) {\n    const mid = Math.floor((low + high) / 2);\n    if (nums[mid] === target) return mid;\n    if (nums[mid] < target) low = mid + 1; else high = mid - 1;\n  }\n  return -1;\n}\n// Time O(log n), Space O(1)' } },
  { id: 5, title: 'Maximum Subarray', diff: 'Medium', topic: 'Algorithms', acc: '50%', fn: 'maxSubArray',
    desc: 'Find the contiguous subarray with the largest sum and return that sum.',
    starter: 'function maxSubArray(nums) {\n  // write your code here\n}',
    tests: [[[[-2, 1, -3, 4, -1, 2, 1, -5, 4]], 6], [[[1]], 1], [[[5, 4, -1, 7, 8]], 23]],
    sol: { note: "Kadane's algorithm: extend the run or restart at each index.", code: 'function maxSubArray(nums) {\n  let current = nums[0], best = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    current = Math.max(nums[i], current + nums[i]);\n    best = Math.max(best, current);\n  }\n  return best;\n}\n// Time O(n), Space O(1)' } },
  { id: 6, title: 'Longest Substring Without Repeating', diff: 'Medium', topic: 'DSA', acc: '34%', fn: 'lengthOfLongestSubstring',
    desc: 'Return the length of the longest substring of s that has no repeating characters. Aim for O(n).',
    starter: 'function lengthOfLongestSubstring(s) {\n  // write your code here\n}',
    tests: [[['abcabcbb'], 3], [['bbbbb'], 1], [['pwwkew'], 3], [[''], 0]],
    sol: { note: 'Sliding window with a map of last-seen indices.', code: 'function lengthOfLongestSubstring(s) {\n  const lastSeen = new Map();\n  let left = 0, best = 0;\n  for (let right = 0; right < s.length; right++) {\n    if (lastSeen.has(s[right]) && lastSeen.get(s[right]) >= left) left = lastSeen.get(s[right]) + 1;\n    lastSeen.set(s[right], right);\n    best = Math.max(best, right - left + 1);\n  }\n  return best;\n}\n// Time O(n), Space O(min(n, charset))' } },
  { id: 7, title: 'Fibonacci Number', diff: 'Medium', topic: 'JavaScript', acc: '68%', fn: 'fib',
    desc: 'Return the n-th Fibonacci number (fib(0)=0, fib(1)=1). Aim for linear time and constant space.',
    starter: 'function fib(n) {\n  // write your code here\n}',
    tests: [[[2], 1], [[10], 55], [[20], 6765], [[0], 0]],
    sol: { note: 'Iterate with two rolling variables.', code: 'function fib(n) {\n  let a = 0, b = 1;\n  for (let i = 0; i < n; i++) [a, b] = [b, a + b];\n  return a;\n}\n// Time O(n), Space O(1)' } },
  { id: 8, title: 'Palindrome Number', diff: 'Hard', topic: 'Algorithms', acc: '33%', fn: 'isPalindrome',
    desc: 'Return true if integer x reads the same forwards and backwards. Try it without converting to a string.',
    starter: 'function isPalindrome(x) {\n  // write your code here\n}',
    tests: [[[121], true], [[-121], false], [[10], false], [[12321], true]],
    sol: { note: 'Reverse the second half digit by digit and compare.', code: 'function isPalindrome(x) {\n  if (x < 0 || (x % 10 === 0 && x !== 0)) return false;\n  let reversed = 0;\n  while (x > reversed) { reversed = reversed * 10 + (x % 10); x = Math.floor(x / 10); }\n  return x === reversed || x === Math.floor(reversed / 10);\n}\n// Time O(log n), Space O(1)' } },
]

// Runs candidate code in a Web Worker so infinite loops cannot freeze the page.
export function runTests(problem, code) {
  return new Promise((resolve) => {
    const src = `onmessage=e=>{const{code,fn,tests}=e.data;try{const f=new Function(code+';return '+fn+';')();
postMessage(tests.map(([a,x])=>{let o;try{o=f(...a)}catch(err){o='Error: '+err.message}return{a,e:x,o,ok:JSON.stringify(o)===JSON.stringify(x)}}))}catch(err){postMessage({err:err.message})}}`
    const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))
    const w = new Worker(url)
    const timer = setTimeout(() => { w.terminate(); resolve({ err: 'Time limit exceeded (3s). Check for an infinite loop.' }) }, 3000)
    w.onmessage = (e) => { clearTimeout(timer); w.terminate(); URL.revokeObjectURL(url); resolve(e.data) }
    w.onerror = (e) => { clearTimeout(timer); w.terminate(); resolve({ err: e.message || 'Runtime error' }) }
    w.postMessage({ code, fn: problem.fn, tests: problem.tests })
  })
}
