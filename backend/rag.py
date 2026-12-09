"""FAISS-powered hint retrieval.

Hints are embedded with a hashing TF-IDF-style vectoriser (no model download, fully offline) and
stored in a FAISS inner-product index. Swap `embed()` for sentence-transformers to upgrade quality.
"""
import faiss
import numpy as np
from sklearn.feature_extraction.text import HashingVectorizer

DIM = 1024
_vec = HashingVectorizer(n_features=DIM, alternate_sign=False, norm="l2", ngram_range=(1, 2), stop_words="english")

KB = [
    ("two sum target indices two numbers add up adding pair complement hash map lookup frequency count duplicates seen", "Brute force compares every pair (O(n²)). Remember values you have already seen in a hash map so each lookup is O(1)."),
    ("stack brackets parentheses nested matching undo last in first out", "When the most recent item must be handled first, a stack fits. Push openers, pop and compare when you meet a closer."),
    ("two pointers sorted array reverse palindrome from both ends", "Place one pointer at each end and move them toward each other. This avoids extra memory and often turns O(n²) into O(n)."),
    ("sliding window substring longest subarray contiguous unique characters", "Keep a window [left, right] and a set or map of its contents. Grow right, and shrink left only when the window breaks the rule."),
    ("dynamic programming overlapping subproblems fibonacci number nth fibonacci fibonacci climbing stairs memoization maximum subarray", "If a subproblem repeats, store its answer. Often you only need the last one or two states, giving O(1) space."),
    ("kadane maximum largest subarray contiguous running best", "At each index decide: extend the current run or start fresh here. Track the best run seen so far."),
    ("binary search sorted array logarithmic half mid target", "Each step discards half the search space. Be careful with loop bounds (low <= high) and the mid calculation."),
    ("recursion base case call stack tree depth exponential", "Define the base case first, then express the answer in terms of a smaller input. Watch for exponential repeated calls."),
    ("big o time complexity space complexity nested loops optimize", "Count how many times the inner work runs. Nested loops over the same input usually mean O(n²). Look for a data structure that removes one loop."),
    ("number digits reverse integer modulo divide palindrome without string", "Use x % 10 to read the last digit and Math.floor(x / 10) to drop it. Handle negatives and trailing zeros first."),
    ("sorting comparator order merge quicksort intervals", "Sorting first (O(n log n)) often makes the rest a single linear pass."),
    ("breadth first search queue graph shortest path level order", "BFS uses a queue and explores level by level, which gives shortest paths in unweighted graphs."),
    ("depth first search graph tree visited backtracking", "DFS goes deep first using recursion or a stack. Track visited nodes to avoid cycles."),
    ("heap priority queue top k smallest largest", "A heap gives the min or max in O(log n). For top-k, keep a heap of size k."),
    ("edge cases empty input null single element negative numbers duplicates", "Test empty input, a single element, duplicates, negatives and very large values before submitting."),
    ("debug wrong answer failing test trace dry run", "Dry-run the failing case on paper. Print intermediate values at the first point where they differ from what you expect."),
    ("naming readability comments clean code variables", "Use descriptive names (seen, complement, left) instead of single letters, and add a one-line comment for the key idea."),
]
_index = faiss.IndexFlatIP(DIM)


def embed(texts):
    return _vec.transform(texts).toarray().astype("float32")


_index.add(embed([k for k, _ in KB]))


def search(query: str, k: int = 3):
    if not query.strip():
        return []
    scores, ids = _index.search(embed([query]), k)
    return [{"hint": KB[i][1], "score": float(s)} for s, i in zip(scores[0], ids[0]) if i >= 0 and s > 0.05]
