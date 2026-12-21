// Problems 1-15. Each test is [args, expected].
// cmp: "exact" (default), "sort" (any order at the top level), "groups" (any order inside and outside).
const PROBLEMS_A = [
{
  lc: 1, slug: "two-sum", title: "Two Sum", diff: "Easy", pattern: "Arrays & Hashing",
  fn: "twoSum", params: "nums: number[], target: number", ret: "number[]", def: "[]",
  desc: [
    "You're given an array of integers `nums` and an integer `target`. Return the indices of the two numbers that add up to `target`.",
    "Every input has exactly one valid pair, and you can't use the same element twice. The two indices can come back in either order."
  ],
  ex: [
    ["nums = [2,7,11,15], target = 9", "[0,1]", "nums[0] + nums[1] = 2 + 7 = 9"],
    ["nums = [3,2,4], target = 6", "[1,2]"],
    ["nums = [3,3], target = 6", "[0,1]"]
  ],
  cons: ["2 <= nums.length <= 10^4", "-10^9 <= nums[i], target <= 10^9", "Exactly one answer exists."],
  cmp: "sort",
  tests: [
    [[[2,7,11,15], 9], [0,1]],
    [[[3,2,4], 6], [1,2]],
    [[[3,3], 6], [0,1]],
    [[[-1,-2,-3,-4,-5], -8], [2,4]],
    [[[0,4,3,0], 0], [0,3]],
    [[[1,5,9,13], 22], [2,3]],
    [[[5,75,25], 100], [1,2]],
    [[[-3,4,3,90], 0], [0,2]]
  ],
  time: "O(n)", space: "O(n)",
  idea: "Walk the array once and keep a map from each value you've seen to its index. For each number, the partner you need is `target - num`. If that partner is already in the map, you've found the pair; otherwise store the current number and keep going.",
  ans: `const twoSum = (nums: number[], target: number): number[] => {
    const seen = new Map<number, number>(); // value -> index

    for (let i = 0; i < nums.length; i++) {
        const need = target - nums[i];
        if (seen.has(need)) return [seen.get(need)!, i];
        seen.set(nums[i], i);
    }
    return []; // never reached: the problem promises one answer
};`
},
{
  lc: 217, slug: "contains-duplicate", title: "Contains Duplicate", diff: "Easy", pattern: "Arrays & Hashing",
  fn: "containsDuplicate", params: "nums: number[]", ret: "boolean", def: "false",
  desc: [
    "Given an integer array `nums`, return `true` if any value shows up at least twice, and `false` if every value is different."
  ],
  ex: [
    ["nums = [1,2,3,1]", "true", "1 appears twice"],
    ["nums = [1,2,3,4]", "false"],
    ["nums = [1,1,1,3,3,4,3,2,4,2]", "true"]
  ],
  cons: ["1 <= nums.length <= 10^5", "-10^9 <= nums[i] <= 10^9"],
  tests: [
    [[[1,2,3,1]], true],
    [[[1,2,3,4]], false],
    [[[1,1,1,3,3,4,3,2,4,2]], true],
    [[[7]], false],
    [[[-1,-1]], true],
    [[[0,1,-1,2,-2]], false],
    [[[1,2,3,4,5,6,7,8,9,1]], true],
    [[[100000,-100000]], false]
  ],
  time: "O(n)", space: "O(n)",
  idea: "Put each number into a `Set` as you go. If a number is already in the set before you add it, you've found a duplicate. Sorting and checking neighbours also works in O(n log n) with less memory.",
  ans: `const containsDuplicate = (nums: number[]): boolean => {
    const seen = new Set<number>();
    for (const n of nums) {
        if (seen.has(n)) return true;
        seen.add(n);
    }
    return false;
};`
},
{
  lc: 242, slug: "valid-anagram", title: "Valid Anagram", diff: "Easy", pattern: "Arrays & Hashing",
  fn: "isAnagram", params: "s: string, t: string", ret: "boolean", def: "false",
  desc: [
    "Given two strings `s` and `t`, return `true` if `t` is an anagram of `s`: it uses exactly the same letters, each the same number of times, in any order."
  ],
  ex: [
    ["s = \"anagram\", t = \"nagaram\"", "true"],
    ["s = \"rat\", t = \"car\"", "false"]
  ],
  cons: ["1 <= s.length, t.length <= 5 * 10^4", "s and t contain only lowercase English letters."],
  tests: [
    [["anagram", "nagaram"], true],
    [["rat", "car"], false],
    [["a", "ab"], false],
    [["aab", "abb"], false],
    [["listen", "silent"], true],
    [["x", "x"], true],
    [["abc", "cba"], true],
    [["ab", "a"], false],
    [["aacc", "ccac"], false]
  ],
  time: "O(n)", space: "O(1), at most 26 letters",
  idea: "Anagrams have identical letter counts. Count the letters of `s`, then use them up with `t`. If the lengths match and no count ever drops below zero, every count ends at zero.",
  ans: `const isAnagram = (s: string, t: string): boolean => {
    if (s.length !== t.length) return false;

    const counts = new Map<string, number>();
    for (const ch of s) counts.set(ch, (counts.get(ch) ?? 0) + 1);

    for (const ch of t) {
        const c = counts.get(ch);
        if (!c) return false;      // letter missing or already used up
        counts.set(ch, c - 1);
    }
    return true;
};`
},
{
  lc: 49, slug: "group-anagrams", title: "Group Anagrams", diff: "Medium", pattern: "Arrays & Hashing",
  fn: "groupAnagrams", params: "strs: string[]", ret: "string[][]", def: "[]",
  desc: [
    "Given an array of strings `strs`, group the words that are anagrams of each other.",
    "The groups, and the words inside each group, can be returned in any order."
  ],
  ex: [
    ["strs = [\"eat\",\"tea\",\"tan\",\"ate\",\"nat\",\"bat\"]", "[[\"bat\"],[\"nat\",\"tan\"],[\"ate\",\"eat\",\"tea\"]]"],
    ["strs = [\"\"]", "[[\"\"]]"],
    ["strs = [\"a\"]", "[[\"a\"]]"]
  ],
  cons: ["1 <= strs.length <= 10^4", "0 <= strs[i].length <= 100", "Only lowercase English letters."],
  cmp: "groups",
  tests: [
    [[["eat","tea","tan","ate","nat","bat"]], [["bat"],["nat","tan"],["ate","eat","tea"]]],
    [[[""]], [[""]]],
    [[["a"]], [["a"]]],
    [[["abc","def","ghi"]], [["abc"],["def"],["ghi"]]],
    [[["abc","bca","cab"]], [["abc","bca","cab"]]],
    [[["a","a","b"]], [["a","a"],["b"]]],
    [[["",""]], [["",""]]],
    [[["ab","ba","abc","cab","x"]], [["ab","ba"],["abc","cab"],["x"]]],
    [[["ddddddddddg","dgggggggggg"]], [["ddddddddddg"],["dgggggggggg"]]]
  ],
  time: "O(n · k log k), k = longest word", space: "O(n · k)",
  idea: "Give every word a key that all its anagrams share: its letters sorted (\"tea\" becomes \"aet\"). Use a `Map` from key to a list of words, push each word into its key's list, and return the map's values.",
  ans: `const groupAnagrams = (strs: string[]): string[][] => {
    const groups = new Map<string, string[]>();

    for (const word of strs) {
        const key = [...word].sort().join("");  // "tea" -> "aet"
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key)!.push(word);
    }
    return [...groups.values()];
};`
},
{
  lc: 347, slug: "top-k-frequent-elements", title: "Top K Frequent Elements", diff: "Medium", pattern: "Arrays & Hashing",
  fn: "topKFrequent", params: "nums: number[], k: number", ret: "number[]", def: "[]",
  desc: [
    "Given an integer array `nums` and an integer `k`, return the `k` values that appear most often. You can return them in any order.",
    "The answer is guaranteed to be unique. Try to beat O(n log n)."
  ],
  ex: [
    ["nums = [1,1,1,2,2,3], k = 2", "[1,2]"],
    ["nums = [1], k = 1", "[1]"]
  ],
  cons: ["1 <= nums.length <= 10^5", "-10^4 <= nums[i] <= 10^4", "k is between 1 and the number of distinct values."],
  cmp: "sort",
  tests: [
    [[[1,1,1,2,2,3], 2], [1,2]],
    [[[1], 1], [1]],
    [[[4,4,4,5,5,6,6,6,6], 1], [6]],
    [[[1,2], 2], [1,2]],
    [[[-1,-1,2,2,2,3], 2], [2,-1]],
    [[[5,3,1,1,1,3,73,1], 1], [1]],
    [[[1,2,2,3,3,3,4,4,4,4], 3], [4,3,2]]
  ],
  time: "O(n)", space: "O(n)",
  idea: "Count every value with a map. Then use bucket sort: make an array where index `f` holds the values that appear exactly `f` times. Walk the buckets from the highest frequency down and collect values until you have `k`.",
  ans: `const topKFrequent = (nums: number[], k: number): number[] => {
    const count = new Map<number, number>();
    for (const n of nums) count.set(n, (count.get(n) ?? 0) + 1);

    // buckets[f] = values that appear exactly f times
    const buckets: number[][] = Array.from({ length: nums.length + 1 }, () => []);
    for (const [value, freq] of count) buckets[freq].push(value);

    const result: number[] = [];
    for (let f = buckets.length - 1; f > 0 && result.length < k; f--) {
        result.push(...buckets[f]);
    }
    return result.slice(0, k);
};`
},
{
  lc: 238, slug: "product-of-array-except-self", title: "Product of Array Except Self", diff: "Medium", pattern: "Arrays & Hashing",
  fn: "productExceptSelf", params: "nums: number[]", ret: "number[]", def: "[]",
  desc: [
    "Given an integer array `nums`, return an array `answer` where `answer[i]` is the product of every element of `nums` except `nums[i]`.",
    "Do it in O(n) time without using division."
  ],
  ex: [
    ["nums = [1,2,3,4]", "[24,12,8,6]"],
    ["nums = [-1,1,0,-3,3]", "[0,0,9,0,0]"]
  ],
  cons: ["2 <= nums.length <= 10^5", "-30 <= nums[i] <= 30", "Every product fits in a 32-bit integer."],
  tests: [
    [[[1,2,3,4]], [24,12,8,6]],
    [[[-1,1,0,-3,3]], [0,0,9,0,0]],
    [[[2,3]], [3,2]],
    [[[0,0]], [0,0]],
    [[[5,0,2]], [0,10,0]],
    [[[1,1,1,1]], [1,1,1,1]],
    [[[-2,-3,4]], [-12,-8,6]]
  ],
  time: "O(n)", space: "O(1) extra, not counting the output",
  idea: "The answer at `i` is (product of everything to the left) times (product of everything to the right). Fill the output with left products in one pass, then sweep from the right keeping a running right product and multiply it in.",
  ans: `const productExceptSelf = (nums: number[]): number[] => {
    const n = nums.length;
    const answer = new Array<number>(n).fill(1);

    let left = 1;                      // product of nums[0..i-1]
    for (let i = 0; i < n; i++) {
        answer[i] = left;
        left *= nums[i];
    }

    let right = 1;                     // product of nums[i+1..n-1]
    for (let i = n - 1; i >= 0; i--) {
        answer[i] *= right;
        right *= nums[i];
    }
    return answer;
};`
},
{
  lc: 128, slug: "longest-consecutive-sequence", title: "Longest Consecutive Sequence", diff: "Medium", pattern: "Arrays & Hashing",
  fn: "longestConsecutive", params: "nums: number[]", ret: "number", def: "0",
  desc: [
    "Given an unsorted integer array `nums`, return the length of the longest run of consecutive integers (like 1, 2, 3, 4) that can be built from its values.",
    "The values don't have to be next to each other in the array. Aim for O(n)."
  ],
  ex: [
    ["nums = [100,4,200,1,3,2]", "4", "the run is 1, 2, 3, 4"],
    ["nums = [0,3,7,2,5,8,4,6,0,1]", "9"]
  ],
  cons: ["0 <= nums.length <= 10^5", "-10^9 <= nums[i] <= 10^9"],
  tests: [
    [[[100,4,200,1,3,2]], 4],
    [[[0,3,7,2,5,8,4,6,0,1]], 9],
    [[[]], 0],
    [[[1,0,1,2]], 3],
    [[[5]], 1],
    [[[9,1,4,7,3,-1,0,5,8,-1,6]], 7],
    [[[10,30,20]], 1],
    [[[1,2,0,1]], 3]
  ],
  time: "O(n)", space: "O(n)",
  idea: "Put every value in a `Set`. A number starts a run only if `num - 1` isn't in the set. From each start, count upward while `num + 1` is in the set. Each number is visited at most twice, so it's linear.",
  ans: `const longestConsecutive = (nums: number[]): number => {
    const set = new Set(nums);
    let best = 0;

    for (const n of set) {
        if (set.has(n - 1)) continue;   // not the start of a run
        let length = 1;
        while (set.has(n + length)) length++;
        best = Math.max(best, length);
    }
    return best;
};`
},
{
  lc: 53, slug: "maximum-subarray", title: "Maximum Subarray", diff: "Medium", pattern: "Arrays & Hashing",
  fn: "maxSubArray", params: "nums: number[]", ret: "number", def: "0",
  desc: [
    "Given an integer array `nums`, find the contiguous subarray (at least one element) with the largest sum, and return that sum."
  ],
  ex: [
    ["nums = [-2,1,-3,4,-1,2,1,-5,4]", "6", "[4,-1,2,1] sums to 6"],
    ["nums = [1]", "1"],
    ["nums = [5,4,-1,7,8]", "23"]
  ],
  cons: ["1 <= nums.length <= 10^5", "-10^4 <= nums[i] <= 10^4"],
  tests: [
    [[[-2,1,-3,4,-1,2,1,-5,4]], 6],
    [[[1]], 1],
    [[[5,4,-1,7,8]], 23],
    [[[-3,-1,-2]], -1],
    [[[-5]], -5],
    [[[2,-1,2]], 3],
    [[[1,-3,5,-2,9,-8,-6,4]], 12],
    [[[0,0,0]], 0]
  ],
  time: "O(n)", space: "O(1)",
  idea: "Kadane's algorithm. Keep the best sum of a subarray that ends at the current index: either extend the previous one or start fresh here, whichever is bigger. Track the best value you ever see.",
  ans: `const maxSubArray = (nums: number[]): number => {
    let current = nums[0];   // best sum ending at i
    let best = nums[0];

    for (let i = 1; i < nums.length; i++) {
        current = Math.max(nums[i], current + nums[i]);
        best = Math.max(best, current);
    }
    return best;
};`
},
{
  lc: 125, slug: "valid-palindrome", title: "Valid Palindrome", diff: "Easy", pattern: "Two Pointers",
  fn: "isPalindrome", params: "s: string", ret: "boolean", def: "false",
  desc: [
    "Return `true` if `s` reads the same forward and backward after you lowercase it and drop every character that isn't a letter or a digit.",
    "An empty string (after cleaning) counts as a palindrome."
  ],
  ex: [
    ["s = \"A man, a plan, a canal: Panama\"", "true", "it becomes \"amanaplanacanalpanama\""],
    ["s = \"race a car\"", "false"],
    ["s = \" \"", "true"]
  ],
  cons: ["1 <= s.length <= 2 * 10^5", "s is printable ASCII."],
  tests: [
    [["A man, a plan, a canal: Panama"], true],
    [["race a car"], false],
    [[" "], true],
    [["0P"], false],
    [["ab_a"], true],
    [["Madam"], true],
    [[".,"], true],
    [["a1b2b1a"], true],
    [["12321"], true],
    [["123"], false]
  ],
  time: "O(n)", space: "O(1)",
  idea: "Put one pointer at each end. Skip anything that isn't a letter or digit, compare the two characters in lowercase, and move both pointers inward. Any mismatch means it isn't a palindrome.",
  ans: `const isPalindrome = (s: string): boolean => {
    const isAlnum = (c: string) => /[a-z0-9]/i.test(c);
    let left = 0, right = s.length - 1;

    while (left < right) {
        if (!isAlnum(s[left])) { left++; continue; }
        if (!isAlnum(s[right])) { right--; continue; }
        if (s[left].toLowerCase() !== s[right].toLowerCase()) return false;
        left++;
        right--;
    }
    return true;
};`
},
{
  lc: 15, slug: "3sum", title: "3Sum", diff: "Medium", pattern: "Two Pointers",
  fn: "threeSum", params: "nums: number[]", ret: "number[][]", def: "[]",
  desc: [
    "Given an integer array `nums`, return every triplet `[a, b, c]` of values at three different positions where `a + b + c == 0`.",
    "Don't return the same triplet twice. The triplets, and the numbers inside each one, can be in any order."
  ],
  ex: [
    ["nums = [-1,0,1,2,-1,-4]", "[[-1,-1,2],[-1,0,1]]"],
    ["nums = [0,1,1]", "[]"],
    ["nums = [0,0,0]", "[[0,0,0]]"]
  ],
  cons: ["3 <= nums.length <= 3000", "-10^5 <= nums[i] <= 10^5"],
  cmp: "groups",
  tests: [
    [[[-1,0,1,2,-1,-4]], [[-1,-1,2],[-1,0,1]]],
    [[[0,1,1]], []],
    [[[0,0,0]], [[0,0,0]]],
    [[[0,0,0,0]], [[0,0,0]]],
    [[[-2,0,1,1,2]], [[-2,0,2],[-2,1,1]]],
    [[[1,2,-2,-1]], []],
    [[[3,0,-2,-1,1,2]], [[-2,-1,3],[-2,0,2],[-1,0,1]]]
  ],
  time: "O(n²)", space: "O(1) extra, apart from sorting",
  idea: "Sort first. Fix each number as the first of the triplet (skipping repeats), then solve Two Sum on the rest with two pointers: move the left one up if the sum is too small and the right one down if it's too big. After a hit, skip repeated values on both sides.",
  ans: `const threeSum = (nums: number[]): number[][] => {
    nums.sort((a, b) => a - b);
    const result: number[][] = [];

    for (let i = 0; i < nums.length - 2; i++) {
        if (i > 0 && nums[i] === nums[i - 1]) continue;   // same first number again
        let lo = i + 1, hi = nums.length - 1;

        while (lo < hi) {
            const sum = nums[i] + nums[lo] + nums[hi];
            if (sum < 0) lo++;
            else if (sum > 0) hi--;
            else {
                result.push([nums[i], nums[lo], nums[hi]]);
                lo++;
                hi--;
                while (lo < hi && nums[lo] === nums[lo - 1]) lo++;
                while (lo < hi && nums[hi] === nums[hi + 1]) hi--;
            }
        }
    }
    return result;
};`
},
{
  lc: 11, slug: "container-with-most-water", title: "Container With Most Water", diff: "Medium", pattern: "Two Pointers",
  fn: "maxArea", params: "height: number[]", ret: "number", def: "0",
  desc: [
    "`height[i]` is the height of a vertical line standing at position `i`. Choose two lines that, together with the x-axis, hold the most water.",
    "The water is as high as the shorter line and as wide as the distance between them. Return that largest amount."
  ],
  ex: [
    ["height = [1,8,6,2,5,4,8,3,7]", "49", "lines at index 1 and 8: min(8,7) × 7 = 49"],
    ["height = [1,1]", "1"]
  ],
  cons: ["2 <= height.length <= 10^5", "0 <= height[i] <= 10^4"],
  tests: [
    [[[1,8,6,2,5,4,8,3,7]], 49],
    [[[1,1]], 1],
    [[[4,3,2,1,4]], 16],
    [[[1,2,1]], 2],
    [[[1,2,4,3]], 4],
    [[[2,3,4,5,18,17,6]], 17],
    [[[0,0]], 0]
  ],
  time: "O(n)", space: "O(1)",
  idea: "Start with the widest pair: one pointer at each end. The shorter line limits the water, and moving the taller one inward can never help, so always move the pointer at the shorter line. Track the best area as you go.",
  ans: `const maxArea = (height: number[]): number => {
    let left = 0, right = height.length - 1, best = 0;

    while (left < right) {
        const water = Math.min(height[left], height[right]) * (right - left);
        best = Math.max(best, water);
        if (height[left] < height[right]) left++;
        else right--;
    }
    return best;
};`
},
{
  lc: 121, slug: "best-time-to-buy-and-sell-stock", title: "Best Time to Buy and Sell Stock", diff: "Easy", pattern: "Sliding Window",
  fn: "maxProfit", params: "prices: number[]", ret: "number", def: "0",
  desc: [
    "`prices[i]` is a stock's price on day `i`. Pick one day to buy and a later day to sell.",
    "Return the biggest profit you can make, or `0` if no trade makes money."
  ],
  ex: [
    ["prices = [7,1,5,3,6,4]", "5", "buy at 1 on day 1, sell at 6 on day 4"],
    ["prices = [7,6,4,3,1]", "0"]
  ],
  cons: ["1 <= prices.length <= 10^5", "0 <= prices[i] <= 10^4"],
  tests: [
    [[[7,1,5,3,6,4]], 5],
    [[[7,6,4,3,1]], 0],
    [[[1]], 0],
    [[[2,4,1]], 2],
    [[[3,2,6,5,0,3]], 4],
    [[[1,2]], 1],
    [[[2,1,2,1,0,1,2]], 2]
  ],
  time: "O(n)", space: "O(1)",
  idea: "Walk through the days keeping the lowest price seen so far. Each day, the best you could do by selling today is today's price minus that lowest price. Keep the largest such profit.",
  ans: `const maxProfit = (prices: number[]): number => {
    let lowest = Infinity, best = 0;

    for (const price of prices) {
        lowest = Math.min(lowest, price);
        best = Math.max(best, price - lowest);
    }
    return best;
};`
},
{
  lc: 3, slug: "longest-substring-without-repeating-characters", title: "Longest Substring Without Repeating Characters", diff: "Medium", pattern: "Sliding Window",
  fn: "lengthOfLongestSubstring", params: "s: string", ret: "number", def: "0",
  desc: [
    "Given a string `s`, return the length of the longest substring (a contiguous piece) in which no character appears twice."
  ],
  ex: [
    ["s = \"abcabcbb\"", "3", "\"abc\""],
    ["s = \"bbbbb\"", "1"],
    ["s = \"pwwkew\"", "3", "\"wke\"; \"pwke\" doesn't count because it isn't contiguous"]
  ],
  cons: ["0 <= s.length <= 5 * 10^4", "s has letters, digits, symbols and spaces."],
  tests: [
    [["abcabcbb"], 3],
    [["bbbbb"], 1],
    [["pwwkew"], 3],
    [[""], 0],
    [[" "], 1],
    [["dvdf"], 3],
    [["abba"], 2],
    [["au"], 2],
    [["tmmzuxt"], 5]
  ],
  time: "O(n)", space: "O(k), k = distinct characters",
  idea: "Slide a window over the string. Remember the last index where each character appeared. When the next character already appears inside the window, jump the window's left edge just past that earlier copy. The window never holds a repeat, so track its largest size.",
  ans: `const lengthOfLongestSubstring = (s: string): number => {
    const lastSeen = new Map<string, number>();
    let start = 0, best = 0;

    for (let i = 0; i < s.length; i++) {
        const prev = lastSeen.get(s[i]);
        if (prev !== undefined && prev >= start) start = prev + 1;
        lastSeen.set(s[i], i);
        best = Math.max(best, i - start + 1);
    }
    return best;
};`
},
{
  lc: 20, slug: "valid-parentheses", title: "Valid Parentheses", diff: "Easy", pattern: "Stack",
  fn: "isValid", params: "s: string", ret: "boolean", def: "false",
  desc: [
    "Given a string `s` made only of the characters `(`, `)`, `[`, `]`, `{` and `}`, return `true` if every opening bracket is closed by the same type of bracket, in the correct order."
  ],
  ex: [
    ["s = \"()[]{}\"", "true"],
    ["s = \"(]\"", "false"],
    ["s = \"([])\"", "true"]
  ],
  cons: ["1 <= s.length <= 10^4", "s contains only ()[]{}"],
  tests: [
    [["()"], true],
    [["()[]{}"], true],
    [["(]"], false],
    [["([])"], true],
    [["([)]"], false],
    [["{[]}"], true],
    [["("], false],
    [[")"], false],
    [["(("], false],
    [["){"], false],
    [["[({})]()"], true]
  ],
  time: "O(n)", space: "O(n)",
  idea: "Push each opening bracket onto a stack. On a closing bracket, the top of the stack must be its matching opener; pop it, or fail if it doesn't match or the stack is empty. At the end the stack must be empty.",
  ans: `const isValid = (s: string): boolean => {
    const pairs: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
    const stack: string[] = [];

    for (const ch of s) {
        if (ch in pairs) {
            if (stack.pop() !== pairs[ch]) return false;
        } else {
            stack.push(ch);
        }
    }
    return stack.length === 0;
};`
},
{
  lc: 33, slug: "search-in-rotated-sorted-array", title: "Search in Rotated Sorted Array", diff: "Medium", pattern: "Binary Search",
  fn: "search", params: "nums: number[], target: number", ret: "number", def: "-1",
  desc: [
    "A sorted array of distinct integers was rotated at an unknown point, so `[0,1,2,4,5,6,7]` might now be `[4,5,6,7,0,1,2]`.",
    "Return the index of `target` in `nums`, or `-1` if it isn't there. Your solution must run in O(log n)."
  ],
  ex: [
    ["nums = [4,5,6,7,0,1,2], target = 0", "4"],
    ["nums = [4,5,6,7,0,1,2], target = 3", "-1"],
    ["nums = [1], target = 0", "-1"]
  ],
  cons: ["1 <= nums.length <= 5000", "All values are distinct.", "nums was sorted ascending, then possibly rotated."],
  tests: [
    [[[4,5,6,7,0,1,2], 0], 4],
    [[[4,5,6,7,0,1,2], 3], -1],
    [[[1], 0], -1],
    [[[1], 1], 0],
    [[[3,1], 1], 1],
    [[[5,1,3], 5], 0],
    [[[1,3,5], 5], 2],
    [[[6,7,8,1,2,3,4,5], 8], 2],
    [[[6,7,8,1,2,3,4,5], 4], 6]
  ],
  time: "O(log n)", space: "O(1)",
  idea: "Binary search still works because at least one half around `mid` is always properly sorted. Check which half is sorted, then check whether the target falls inside that half's range. If it does, search there; otherwise search the other half.",
  ans: `const search = (nums: number[], target: number): number => {
    let lo = 0, hi = nums.length - 1;

    while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2);
        if (nums[mid] === target) return mid;

        if (nums[lo] <= nums[mid]) {
            // left half [lo..mid] is sorted
            if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {
            // right half [mid..hi] is sorted
            if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
};`
}
];
