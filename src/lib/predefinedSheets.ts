export interface TopicDefinition {
  name: string;
  selfDifficulty: number; // 1-5
  selfConfidence: number; // 1-5
  subtopics: string[];
}

export interface SheetDefinition {
  id: string;
  name: string;
  description: string;
  category: "DSA Sheets" | "Interview Experience" | "Core CS Subjects" | "System Design";
  accentColor: string; // hex color for themes
  topics: TopicDefinition[];
}

export const PREDEFINED_SHEETS: SheetDefinition[] = [
  // DSA Sheets
  {
    id: "a2z",
    name: "A2Z Sheet",
    description: "Master DSA from Basics to Advanced",
    category: "DSA Sheets",
    accentColor: "#FF8A65", // Coral
    topics: [
      {
        name: "Arrays & Hashing",
        selfDifficulty: 2,
        selfConfidence: 3,
        subtopics: ["Find Duplicate in Array", "Valid Anagram Check", "Group Anagrams by key"],
      },
      {
        name: "Sliding Window",
        selfDifficulty: 3,
        selfConfidence: 2,
        subtopics: ["Longest Substring Without Repeating", "Minimum Window Substring"],
      },
      {
        name: "Two Pointers",
        selfDifficulty: 2,
        selfConfidence: 3,
        subtopics: ["Valid Palindrome", "3Sum sorted search", "Container With Most Water"],
      },
      {
        name: "Binary Search",
        selfDifficulty: 3,
        selfConfidence: 2,
        subtopics: ["Search in Rotated Sorted Array", "Median of Two Sorted Arrays"],
      },
      {
        name: "Linked List",
        selfDifficulty: 2,
        selfConfidence: 4,
        subtopics: ["Reverse Linked List (Iterative)", "Merge Two Sorted Lists", "Detect Cycle in List"],
      },
      {
        name: "Trees & BST",
        selfDifficulty: 4,
        selfConfidence: 2,
        subtopics: ["Inorder/Preorder Traversal", "Validate Binary Search Tree", "Lowest Common Ancestor"],
      },
      {
        name: "Graphs",
        selfDifficulty: 5,
        selfConfidence: 1,
        subtopics: ["DFS & BFS Traversal loops", "Dijkstra Shortest Path", "Kruskal's Minimum Spanning Tree"],
      },
      {
        name: "Dynamic Programming",
        selfDifficulty: 5,
        selfConfidence: 1,
        subtopics: ["0-1 Knapsack core DP", "Longest Common Subsequence", "Climbing Stairs optimization"],
      },
      {
        name: "Greedy Algorithms",
        selfDifficulty: 3,
        selfConfidence: 3,
        subtopics: ["Activity Selection problem", "Fractional Knapsack", "Huffman Coding trees"],
      },
      {
        name: "Bit Manipulation",
        selfDifficulty: 3,
        selfConfidence: 2,
        subtopics: ["Single Number lookup", "Number of 1 Bits", "Counting Bits array"],
      },
    ],
  },
  {
    id: "blind75",
    name: "Blind 75 Sheet",
    description: "Interview Problems with Video Solutions",
    category: "DSA Sheets",
    accentColor: "#FF8A65",
    topics: [
      {
        name: "Two Sum",
        selfDifficulty: 1,
        selfConfidence: 5,
        subtopics: ["Hash Map O(N) Approach", "Optimal Two-Pointer (if sorted)"],
      },
      {
        name: "Best Time to Buy & Sell Stock",
        selfDifficulty: 2,
        selfConfidence: 4,
        subtopics: ["Single Pass Greedy Approach", "Max Profit Calculation logic"],
      },
      {
        name: "Product of Array Except Self",
        selfDifficulty: 3,
        selfConfidence: 3,
        subtopics: ["Prefix Product array values", "Suffix Product accumulation"],
      },
      {
        name: "Maximum Subarray",
        selfDifficulty: 2,
        selfConfidence: 4,
        subtopics: ["Kadane's Algorithm loop", "Divide and Conquer subproblem analysis"],
      },
      {
        name: "3Sum",
        selfDifficulty: 3,
        selfConfidence: 3,
        subtopics: ["Sorting base values", "Two-pointer search loops"],
      },
      {
        name: "Container With Most Water",
        selfDifficulty: 3,
        selfConfidence: 3,
        subtopics: ["Two-pointer boundary convergence", "Area maximization evaluation"],
      },
      {
        name: "Reverse Linked List",
        selfDifficulty: 1,
        selfConfidence: 5,
        subtopics: ["Iterative pointer rewires", "Recursive call stack swaps"],
      },
      {
        name: "Longest Substring Without Repeating Characters",
        selfDifficulty: 3,
        selfConfidence: 4,
        subtopics: ["Sliding window contraction", "Character indexing lookup map"],
      },
    ],
  },
  {
    id: "sde",
    name: "SDE Sheet",
    description: "Most Frequently Asked Interview Questions",
    category: "DSA Sheets",
    accentColor: "#FF8A65",
    topics: [
      {
        name: "Set Matrix Zeroes",
        selfDifficulty: 2,
        selfConfidence: 4,
        subtopics: ["First Row/Col marker scheme", "O(1) Auxiliary Space optimization"],
      },
      {
        name: "Pascal Triangle",
        selfDifficulty: 1,
        selfConfidence: 5,
        subtopics: ["Row generation formula", "Complete triangle calculation loops"],
      },
      {
        name: "Next Permutation",
        selfDifficulty: 4,
        selfConfidence: 2,
        subtopics: ["Find break point index", "Reverse suffix array indices"],
      },
      {
        name: "Kadane's Algorithm",
        selfDifficulty: 2,
        selfConfidence: 5,
        subtopics: ["Maximum subarray sum tracker", "Print subarray indices bounds"],
      },
      {
        name: "Merge Overlapping Subintervals",
        selfDifficulty: 3,
        selfConfidence: 4,
        subtopics: ["Sort intervals by start value", "Linear sweep overlap merging"],
      },
      {
        name: "Find the Duplicate Number",
        selfDifficulty: 2,
        selfConfidence: 4,
        subtopics: ["Floyd's Tortoise & Hare cycle detection", "Binary search on range values"],
      },
    ],
  },
  {
    id: "striver79",
    name: "Striver 79 Sheet",
    description: "Last Minute Preparation",
    category: "DSA Sheets",
    accentColor: "#FF8A65",
    topics: [
      {
        name: "Subarray with Given XOR",
        selfDifficulty: 3,
        selfConfidence: 3,
        subtopics: ["Prefix XOR map lookups", "Subarray count evaluation"],
      },
      {
        name: "4-Sum Problem",
        selfDifficulty: 4,
        selfConfidence: 2,
        subtopics: ["Sorting + Nested Loops search", "Avoid duplicate search paths"],
      },
      {
        name: "Longest Consecutive Sequence",
        selfDifficulty: 3,
        selfConfidence: 3,
        subtopics: ["Set lookup search optimization", "Longest streak counter update"],
      },
      {
        name: "Largest Subarray with 0 Sum",
        selfDifficulty: 2,
        selfConfidence: 4,
        subtopics: ["Prefix sum map checks", "Max length bounds update"],
      },
      {
        name: "Grid Unique Paths",
        selfDifficulty: 3,
        selfConfidence: 3,
        subtopics: ["Recursive combination counting", "DP grid tabulation lookup"],
      },
    ],
  },
  // Core CS Subjects
  {
    id: "cn",
    name: "CN Sheet",
    description: "Most Asked Computer Networks Interview Questions",
    category: "Core CS Subjects",
    accentColor: "#B39DDB", // Purple
    topics: [
      {
        name: "OSI Model",
        selfDifficulty: 2,
        selfConfidence: 4,
        subtopics: ["Physical & Data Link Layers", "Network & Transport Layers", "Upper Application Layers"],
      },
      {
        name: "TCP/IP Suite",
        selfDifficulty: 2,
        selfConfidence: 4,
        subtopics: ["IP Routing", "Port Mapping and sockets", "Suite protocol headers"],
      },
      {
        name: "TCP vs UDP",
        selfDifficulty: 1,
        selfConfidence: 5,
        subtopics: ["Connection setup (3-way handshake)", "Header overhead comparison parameters"],
      },
      {
        name: "DNS Resolution",
        selfDifficulty: 2,
        selfConfidence: 4,
        subtopics: ["Recursive vs Iterative queries", "DNS caching hierarchy levels"],
      },
      {
        name: "HTTP & HTTPS",
        selfDifficulty: 1,
        selfConfidence: 5,
        subtopics: ["Request/Response headers and methods", "SSL/TLS handshake encryption flows"],
      },
      {
        name: "IP Subnetting",
        selfDifficulty: 4,
        selfConfidence: 2,
        subtopics: ["Subnet mask calculation equations", "CIDR notation parsing rules"],
      },
    ],
  },
  {
    id: "dbms",
    name: "DBMS Sheet",
    description: "Most Asked DBMS Interview Questions",
    category: "Core CS Subjects",
    accentColor: "#B39DDB",
    topics: [
      {
        name: "Database Normalization (1NF, 2NF, 3NF, BCNF)",
        selfDifficulty: 3,
        selfConfidence: 4,
        subtopics: ["Functional dependency search", "Lossless decomposition tests"],
      },
      {
        name: "Transactions & ACID Properties",
        selfDifficulty: 2,
        selfConfidence: 5,
        subtopics: ["Atomicity & Consistency criteria", "Isolation levels & Durability guarantees"],
      },
      {
        name: "SQL Joins",
        selfDifficulty: 1,
        selfConfidence: 5,
        subtopics: ["Inner & Outer joins details", "Self & Cross joins query syntax"],
      },
      {
        name: "Indexing (B-Trees / Hash Indexes)",
        selfDifficulty: 4,
        selfConfidence: 3,
        subtopics: ["Index traversal complexity calculations", "Clustered vs Non-clustered search lookups"],
      },
      {
        name: "Concurrency Control (Locks & Deadlocks)",
        selfDifficulty: 4,
        selfConfidence: 2,
        subtopics: ["Two-phase locking (2PL) protocols", "Deadlock detection & prevention techniques"],
      },
    ],
  },
  {
    id: "os",
    name: "OS Sheet",
    description: "Most Asked Operating System Interview Questions",
    category: "Core CS Subjects",
    accentColor: "#B39DDB",
    topics: [
      {
        name: "Process vs Thread",
        selfDifficulty: 2,
        selfConfidence: 5,
        subtopics: ["Process control block (PCB) structure", "Shared thread address space resources"],
      },
      {
        name: "CPU Scheduling (FIFO, Round Robin, SRTF)",
        selfDifficulty: 3,
        selfConfidence: 4,
        subtopics: ["Average waiting time calculations", "Gantt chart rendering visual check"],
      },
      {
        name: "Memory Management & Virtual Memory",
        selfDifficulty: 4,
        selfConfidence: 3,
        subtopics: ["Paging & Segmentation architectures", "Page replacement policies (LRU, FIFO)"],
      },
      {
        name: "Deadlock (Prevention, Avoidance - Banker's)",
        selfDifficulty: 3,
        selfConfidence: 4,
        subtopics: ["Resource allocation graph analysis", "Safe state check algorithm calculation"],
      },
      {
        name: "Semaphores & Mutex",
        selfDifficulty: 4,
        selfConfidence: 2,
        subtopics: ["Critical section isolation controls", "Producer-Consumer problem locks"],
      },
    ],
  },
  // Interview Experience
  {
    id: "google",
    name: "Google Experience",
    description: "Google interview preparation path & guidelines",
    category: "Interview Experience",
    accentColor: "#88D49E", // Green
    topics: [
      {
        name: "Phone Screen Coding",
        selfDifficulty: 3,
        selfConfidence: 3,
        subtopics: ["Clarify constraints parameters", "Time & Space complexity analysis bounds"],
      },
      {
        name: "Hard Algorithmic Round",
        selfDifficulty: 5,
        selfConfidence: 1,
        subtopics: ["Optimize brute force models", "Edge cases validation checklist"],
      },
      {
        name: "Googleyness & Leadership",
        selfDifficulty: 2,
        selfConfidence: 4,
        subtopics: ["Hypothetical situation response styles", "Inclusive teamwork core values"],
      },
    ],
  },
  {
    id: "microsoft",
    name: "Microsoft Experience",
    description: "Microsoft interview structure & core systems design",
    category: "Interview Experience",
    accentColor: "#88D49E",
    topics: [
      {
        name: "Coding & Data Structures",
        selfDifficulty: 3,
        selfConfidence: 4,
        subtopics: ["Array/List data modifications", "Tree/Graph recursive searches"],
      },
      {
        name: "System Design Chat",
        selfDifficulty: 4,
        selfConfidence: 2,
        subtopics: ["High-level architecture blocks", "Scalability trade-off parameters"],
      },
      {
        name: "HR & Behavioral",
        selfDifficulty: 1,
        selfConfidence: 5,
        subtopics: ["STAR method situation storytelling", "Collaboration mindset cases"],
      },
    ],
  },
  // System Design
  {
    id: "hld",
    name: "HLD Sheet",
    description: "High Level System Design & Architecture",
    category: "System Design",
    accentColor: "#90CAF9", // Blue
    topics: [
      {
        name: "Load Balancers & Reverse Proxies",
        selfDifficulty: 3,
        selfConfidence: 3,
        subtopics: ["Nginx vs HAProxy routing strategies", "Round-Robin vs Least-Connections algorithms"],
      },
      {
        name: "Consistent Hashing",
        selfDifficulty: 4,
        selfConfidence: 2,
        subtopics: ["Hash ring nodes distribution maps", "Virtual nodes density concept"],
      },
      {
        name: "Database Sharding & Replication",
        selfDifficulty: 4,
        selfConfidence: 2,
        subtopics: ["Horizontal partitioning sharding keys", "Primary-Secondary replication sync models"],
      },
      {
        name: "Caching Strategies (Redis / Memcached)",
        selfDifficulty: 3,
        selfConfidence: 4,
        subtopics: ["Cache Aside vs Write Through policies", "Cache Eviction controls (LRU, LFU)"],
      },
      {
        name: "Rate Limiters",
        selfDifficulty: 3,
        selfConfidence: 3,
        subtopics: ["Token Bucket algorithm logic", "Leaky Bucket queue implementation"],
      },
    ],
  },
  {
    id: "lld",
    name: "LLD Sheet",
    description: "Low Level & Object Oriented Software Design",
    category: "System Design",
    accentColor: "#90CAF9",
    topics: [
      {
        name: "Object Oriented Design Principles (SOLID)",
        selfDifficulty: 2,
        selfConfidence: 5,
        subtopics: ["Single Responsibility & Open-Closed", "Liskov Substitution & Interface Segregation"],
      },
      {
        name: "Design Patterns (Singleton, Factory, Strategy)",
        selfDifficulty: 3,
        selfConfidence: 4,
        subtopics: ["Creational pattern rules definition", "Behavioral pattern class models"],
      },
      {
        name: "Parking Lot LLD",
        selfDifficulty: 3,
        selfConfidence: 3,
        subtopics: ["Class diagrams design structures", "Vehicle slot assignment logic check"],
      },
      {
        name: "Movie Ticket Booking LLD",
        selfDifficulty: 4,
        selfConfidence: 2,
        subtopics: ["Concurrency seating transaction locks", "Showtimes slot model search algorithms"],
      },
    ],
  },
];
