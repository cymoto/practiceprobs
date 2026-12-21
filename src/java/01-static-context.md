# why | Why the "static context" error happens

You write a field or a method in the same file as `main`, call it from `main`, and Java refuses to compile. This topic explains what Java means. Every later topic is a way to fix it.

## The error

Here is the smallest program that shows it. `count` is a field and `addOne` is a method, both in the same class as `main`.

```java
public class Main {
    int count = 0;              // a field (no "static" in front)

    void addOne() {             // a method (no "static" in front)
        count++;
    }

    public static void main(String[] args) {
        addOne();               // error: main can't call addOne like this
        System.out.println(count);   // error: main can't read count like this
    }
}
```

```error
Main.java:9: error: non-static method addOne() cannot be referenced from a static context
        addOne();               // error: main can't call addOne like this
        ^
Main.java:10: error: non-static variable count cannot be referenced from a static context
        System.out.println(count);   // error: main can't read count like this
                           ^
2 errors
```

## A class is a blueprint, an object is a thing built from it

A class describes what an object will hold and what it can do. It doesn't hold anything itself.

- `class Main` is the blueprint.
- `new Main()` builds one object from that blueprint.
- Each object gets its **own** copy of every field that has no `static` in front. Two objects means two separate `count` fields.
- A field or method with **no** `static` in front is called an **instance** field or method. "Instance" just means "one object built from the class". An instance field only exists inside an object.

So `count` isn't one variable. It's "the `count` inside some `Main` object". Until an object is built with `new`, there is no `count` at all.

## static means "belongs to the class, not to an object"

A field or method with `static` in front belongs to the class itself. There is exactly one of it, and it exists before any object is built.

`main` is `static`. When you run `java Main`, Java calls `Main.main(args)` directly on the class. **It never builds a `Main` object.** So inside `main`:

- There is no object yet.
- There is no `this` (the word for "the object this code is running on").
- When you write `count`, Java reads it as `this.count`, and `this` doesn't exist. Which object's `count` should it read? There isn't one, so it's an error.
- `addOne()` means `this.addOne()`, the same problem.

That's the whole error: "static context" means "code that runs without an object", and "non-static" means "needs an object". The compiler is asking "which object?".

## Two ways out

| Fix | What you write | When to use it |
|---|---|---|
| Build an object and call through it | `Main app = new Main();` then `app.addOne();` | Almost always. This is how normal Java code works |
| Put `static` on the field and method | `static int count` and `static void addOne()` | Only for things that really don't belong to one object, like a helper that just uses its parameters |

Adding `static` everywhere makes the error go away, but it turns every field into one shared global variable, which causes the bugs shown in the topic on when to use static. The next topic shows the first fix.

# new-object | Fix it: build an object with new and call its methods

The usual fix is to make `main` do almost nothing except build an object and call one of its methods. Inside that object's methods you're no longer in a static context, so fields and other methods work normally.

## The same program, fixed

```java
public class Main {
    int count = 0;              // an instance field: each Main object has its own

    void addOne() {             // an instance method: it runs on one object
        count++;                // same as this.count++
    }

    public static void main(String[] args) {
        Main app = new Main();  // build one Main object and keep it in app
        app.addOne();           // run addOne on that object
        app.addOne();           // and again
        System.out.println(app.count);   // read that object's count
    }
}
```

```output
2
```

Read the new lines in `main` piece by piece:

- `Main app` declares a variable named `app` that can hold a `Main` object.
- `new Main()` builds the object (its `count` starts at 0).
- `app.addOne()` says "run `addOne` on the object in `app`". Inside `addOne`, `this` is that object, so `count++` changes `app`'s count.

## Move the real work into an instance method

When `main` would call lots of methods, don't put `app.` in front of every call. Build the object once and call one instance method, often named `run`. Inside `run` you're "inside the object", so plain calls work with no `app.` at all.

```java
public class Main {
    int total = 0;

    void add(int amount) {
        total += amount;
    }

    void printTotal() {
        System.out.println("Total: " + total);
    }

    // run is an instance method, so it can call add and printTotal directly
    void run() {
        add(5);
        add(10);
        printTotal();
    }

    public static void main(String[] args) {
        new Main().run();       // build an object and call run on it, in one line
    }
}
```

```output
Total: 15
```

`new Main().run()` builds an object and calls `run` on it straight away. We don't need the object afterwards, so there's no variable to hold it.

## Local variables in main are fine

The error is only about fields and methods. Variables you declare **inside** `main` belong to that call of `main`, not to an object, so you use them freely.

```java
public class Main {
    public static void main(String[] args) {
        int count = 0;          // a local variable: lives only while main runs
        count++;
        count++;
        System.out.println(count);
    }
}
```

```output
2
```

## Static methods are fine to call from main

A method marked `static` doesn't need an object either, so `main` can call it directly. This is fine for small helpers that only use their parameters.

```java
public class Main {
    // static: works only with its parameters, needs no object
    static int square(int n) {
        return n * n;
    }

    public static void main(String[] args) {
        System.out.println(square(4));     // fine: no object needed
        System.out.println(Main.square(5));   // the same call, with the class name written out
    }
}
```

```output
16
25
```

> A static method has the same limit as `main`: it can't use instance fields or instance methods either. If `square` tried to read a non-static field, you'd get the same error.

# fields | Fields and constructors

Fields hold an object's data. A constructor sets them up when the object is built with `new`.

## A class with fields and a constructor

```java
// File: Main.java
class Dog {
    String name;                // instance field: every Dog has its own name
    int age;                    // instance field: every Dog has its own age

    // The constructor: same name as the class, no return type.
    // It runs once, when you write new Dog(...).
    Dog(String name, int age) {
        this.name = name;       // this.name is the field, name is the parameter
        this.age = age;
    }

    // An instance method: it uses this Dog's fields
    String describe() {
        return name + " is " + age;
    }

    void haveBirthday() {
        age++;                  // changes only this Dog's age
    }
}

public class Main {
    public static void main(String[] args) {
        Dog rex = new Dog("Rex", 3);    // calls the constructor with "Rex" and 3
        Dog luna = new Dog("Luna", 5);  // a second, separate Dog

        rex.haveBirthday();             // only rex gets older

        System.out.println(rex.describe());
        System.out.println(luna.describe());
    }
}
```

```output
Rex is 4
Luna is 5
```

Step by step:

- `Dog(String name, int age)` is the constructor. It looks like a method but has the class's name and no return type, not even `void`.
- The parameters are named the same as the fields, so `name` alone means the parameter. `this.name` means "the field of the object being built". That's why it's written `this.name = name`.
- `new Dog("Rex", 3)` builds a Dog, runs the constructor with those values, and gives you the object.
- `rex` and `luna` each have their own `name` and `age`. `rex.haveBirthday()` doesn't touch `luna`.

## Starting values and more than one constructor

A field can get a starting value right where it's declared. If you don't give one, Java uses a default: `0` for numbers, `false` for `boolean`, and `null` for objects like `String`.

You can also write several constructors with different parameters. One constructor can call another with `this(...)`, which must be its first line.

```java
// File: Main.java
class Counter {
    String label;
    int count = 0;              // starting value written on the field

    Counter(String label) {
        this.label = label;
    }

    // A second constructor with no parameters.
    // this("unnamed") calls the first constructor with "unnamed".
    Counter() {
        this("unnamed");
    }

    void increment() {
        count++;
    }
}

public class Main {
    public static void main(String[] args) {
        Counter clicks = new Counter("clicks");
        Counter other = new Counter();          // uses the no-parameter constructor

        clicks.increment();
        clicks.increment();

        System.out.println(clicks.label + ": " + clicks.count);
        System.out.println(other.label + ": " + other.count);
    }
}
```

```output
clicks: 2
unnamed: 0
```

> If you write no constructor at all, Java gives you an empty one with no parameters, so `new Counter()` works. As soon as you write any constructor yourself, that free one is gone.

## private fields with getter methods

In real code (and in interviews) fields are usually `private`, so only the class's own methods can change them. Other code reads them through small methods called getters.

```java
// File: Main.java
class BankAccount {
    private int balance;        // private: code outside this class can't touch it

    BankAccount(int startingBalance) {
        balance = startingBalance;   // no clash with a parameter name, so no "this." needed
    }

    void deposit(int amount) {
        balance += amount;
    }

    // A getter: lets other code read balance without being able to change it
    int getBalance() {
        return balance;
    }
}

public class Main {
    public static void main(String[] args) {
        BankAccount account = new BankAccount(100);
        account.deposit(50);
        // account.balance = 1_000_000;   // would not compile: balance is private
        System.out.println(account.getBalance());
    }
}
```

```output
150
```

# where | Where to put your other classes

Once you have more than one class, you can put it in its own file, in the same file as `Main`, or inside `Main`. All three work. The one that trips people up is a class **inside** `Main` without `static`, shown at the end.

## Option 1: each class in its own file (normal Java)

This is how real projects do it. The file name must match the `public` class name exactly, including capital letters.

```java
// File: Counter.java
public class Counter {
    private int count = 0;

    public void increment() {
        count++;
    }

    public int getCount() {
        return count;
    }
}
```

```java
// File: Main.java
public class Main {
    public static void main(String[] args) {
        Counter counter = new Counter();   // Counter comes from Counter.java
        counter.increment();
        counter.increment();
        counter.increment();
        System.out.println(counter.getCount());
    }
}
```

```output
3
```

To compile and run from a terminal, with both files in the same folder:

```shell
javac Main.java Counter.java     # or: javac *.java
java Main                        # run the class that has main
```

In IntelliJ, put both files in the same folder under `src` and press the green Run arrow next to `main`.

## Option 2: a second class in the same file

A file can hold several classes, but only **one** of them can be `public`, and the file is named after that one. Leave `public` off the others. This is handy in an interview editor or on LeetCode, where you only get one file.

```java
// File: Main.java
class Counter {                 // no "public": it's the second class in Main.java
    private int count = 0;

    void increment() {
        count++;
    }

    int getCount() {
        return count;
    }
}

public class Main {             // the public class matches the file name
    public static void main(String[] args) {
        Counter counter = new Counter();
        counter.increment();
        System.out.println(counter.getCount());
    }
}
```

```output
1
```

## Option 3: a static nested class inside Main

You can also write a class inside `Main`. Put `static` in front of it. Here `static` means "this class doesn't need a `Main` object to exist". It does **not** make its fields shared: every `Counter` still has its own `count`.

```java
public class Main {
    // A class inside Main. "static" means you can build one without a Main object.
    static class Counter {
        private int count = 0;  // still an instance field: each Counter has its own

        void increment() {
            count++;
        }

        int getCount() {
            return count;
        }
    }

    public static void main(String[] args) {
        Counter first = new Counter();
        Counter second = new Counter();
        first.increment();
        first.increment();
        second.increment();
        System.out.println(first.getCount() + " " + second.getCount());
    }
}
```

```output
2 1
```

Code outside `Main` would write `Main.Counter` for this class. Inside `Main`, plain `Counter` works.

## The trap: a nested class without static

If you leave `static` off a class inside `Main`, Java treats it as an **inner** class: every `Counter` must belong to some `Main` object. `main` has no `Main` object, so `new Counter()` fails with a message that looks strange because it mentions `this`:

```java
public class Main {
    class Counter {             // no "static": an inner class
        int count = 0;
    }

    public static void main(String[] args) {
        Counter counter = new Counter();   // error
        System.out.println(counter.count);
    }
}
```

```error
Main.java:7: error: non-static variable this cannot be referenced from a static context
        Counter counter = new Counter();   // error
                          ^
1 error
```

"non-static variable this" is Java saying "to build an inner `Counter` I need a `Main` object to attach it to, and there's no `this` in `main`". The fix is one word: write `static class Counter`, as in option 3, or move `Counter` out of `Main` as in options 1 and 2.

| Where the class is | How to write it | Can main do `new Counter()`? |
|---|---|---|
| Its own file | `public class Counter` in `Counter.java` | Yes |
| Same file, outside Main | `class Counter` (no `public`) | Yes |
| Inside Main, with static | `static class Counter` | Yes |
| Inside Main, without static | `class Counter` | No: "non-static variable this" error |

# when-static | When to make something static

Use `static` only for things that don't belong to any one object. Everything else should be an instance field or method, reached through an object.

## A quick rule

| Make it static | Make it an instance field or method (no static) |
|---|---|
| `main` (Java requires it) | Data that describes one object: a dog's name, an account's balance |
| Constants: `static final int MAX = 100;` | Methods that read or change that data |
| Helpers that only use their parameters, like `Math.max` or `square(n)` | Anything you'd want two separate copies of |
| One shared count across all objects (rare) | Your solution class's methods |
| Nested classes (as in the previous topic) | |

A simple test: if the method never reads or changes a field, it can be static. If it uses a field, or you might want two objects with different values, don't make it static.

## static fields are shared by every object

A `static` field exists once, on the class. Every object sees the same one. That's right for a shared count, and wrong for per-object data.

```java
// File: Main.java
class Player {
    static int playersCreated = 0;   // ONE copy, shared by every Player
    String name;                     // each Player has its own
    int score = 0;                   // each Player has its own

    Player(String name) {
        this.name = name;
        playersCreated++;            // counts every Player ever built
    }
}

public class Main {
    public static void main(String[] args) {
        Player ana = new Player("Ana");
        Player ben = new Player("Ben");
        ana.score = 10;
        ben.score = 7;

        System.out.println(ana.name + " " + ana.score);
        System.out.println(ben.name + " " + ben.score);
        System.out.println("Players: " + Player.playersCreated);   // read it through the class name
    }
}
```

```output
Ana 10
Ben 7
Players: 2
```

## The bug that "make it all static" causes

If you fix the static context error by putting `static` on the fields, every object ends up sharing them. Here `score` was made static by mistake, so both players share one score:

```java
// File: Main.java
class Player {
    static int score = 0;            // BUG: static, so all Players share one score
    String name;

    Player(String name) {
        this.name = name;
    }
}

public class Main {
    public static void main(String[] args) {
        Player ana = new Player("Ana");
        Player ben = new Player("Ben");
        ana.score = 10;                // really sets Player.score
        ben.score = 7;                 // overwrites the same Player.score
        System.out.println(ana.name + " " + ana.score);   // Ana shows Ben's score
    }
}
```

```output
Ana 7
```

> The same thing bites on LeetCode: a `static` field in `Solution` can keep its value from one test case to the next, so a solution passes alone and fails when the tests run together. Keep fields as instance fields and they start fresh in every new `Solution` object.

## Instance methods can use static things, not the other way round

| From inside... | Can use instance fields and methods? | Can use static fields and methods? |
|---|---|---|
| An instance method | Yes | Yes |
| A static method (including `main`) | Only through an object, like `app.count` | Yes |

# leetcode | A LeetCode-style example

LeetCode gives you a `class Solution` with a method that isn't static. To try it on your own computer, add a `Main` class whose `main` builds a `Solution` and calls the method with test cases.

## Two Sum, with test cases in main

```java
// File: Main.java
import java.util.Arrays;
import java.util.HashMap;

class Solution {
    // LeetCode's method: not static, so it needs a Solution object
    public int[] twoSum(int[] nums, int target) {
        // maps a number we've seen to the index where we saw it
        HashMap<Integer, Integer> seenAt = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int needed = target - nums[i];          // the partner nums[i] needs
            if (seenAt.containsKey(needed)) {
                return new int[] { seenAt.get(needed), i };
            }
            seenAt.put(nums[i], i);                 // remember this number for later
        }
        return new int[0];                          // no pair found
    }
}

public class Main {
    public static void main(String[] args) {
        Solution solution = new Solution();         // build the object once

        // Each test: call the method, then print what came back
        int[] result1 = solution.twoSum(new int[] { 2, 7, 11, 15 }, 9);
        System.out.println(Arrays.toString(result1));   // expect [0, 1]

        int[] result2 = solution.twoSum(new int[] { 3, 2, 4 }, 6);
        System.out.println(Arrays.toString(result2));   // expect [1, 2]

        int[] result3 = solution.twoSum(new int[] { 3, 3 }, 6);
        System.out.println(Arrays.toString(result3));   // expect [0, 1]
    }
}
```

```output
[0, 1]
[1, 2]
[0, 1]
```

- `Arrays.toString` turns an array into text like `[0, 1]`. Printing the array directly would show something like `[I@1b6d3586`.
- `new int[] { 2, 7, 11, 15 }` builds an array right where it's needed.
- Building one `Solution` and reusing it is fine here because `twoSum` keeps nothing in fields.

## Let main check the answers for you

Instead of reading the output by eye, a small `check` method can compare each result with the expected answer and print PASS or FAIL. `check` is `static` because it only uses its parameters, so `main` can call it directly.

```java
// File: Main.java
class Solution {
    // Returns true if s reads the same forwards and backwards,
    // looking only at letters and digits and ignoring upper/lower case.
    public boolean isPalindrome(String s) {
        int left = 0;
        int right = s.length() - 1;
        while (left < right) {
            char a = s.charAt(left);
            char b = s.charAt(right);
            if (!Character.isLetterOrDigit(a)) {
                left++;                             // skip spaces and punctuation
            } else if (!Character.isLetterOrDigit(b)) {
                right--;
            } else if (Character.toLowerCase(a) != Character.toLowerCase(b)) {
                return false;                       // a mismatch: not a palindrome
            } else {
                left++;
                right--;
            }
        }
        return true;
    }
}

public class Main {
    // static helper: prints PASS or FAIL for one test
    static void check(String name, boolean actual, boolean expected) {
        String result = actual == expected ? "PASS" : "FAIL";
        System.out.println(result + " " + name + ": got " + actual + ", expected " + expected);
    }

    public static void main(String[] args) {
        Solution solution = new Solution();
        check("sentence", solution.isPalindrome("A man, a plan, a canal: Panama"), true);
        check("not one", solution.isPalindrome("race a car"), false);
        check("only a space", solution.isPalindrome(" "), true);
    }
}
```

```output
PASS sentence: got true, expected true
PASS not one: got false, expected false
PASS only a space: got true, expected true
```

## A design problem: build the object, then call its methods

Design problems (Min Stack, LRU Cache) give you a class whose constructor and methods LeetCode calls in order. In `main` you do the same thing by hand: build the object with `new`, then call methods on it.

```java
// File: Main.java
import java.util.ArrayList;

class MinStack {
    private ArrayList<Integer> values = new ArrayList<>();      // every pushed value
    private ArrayList<Integer> minSoFar = new ArrayList<>();    // smallest value at each depth

    public MinStack() {
        // nothing else to set up: the fields above already start empty
    }

    public void push(int value) {
        values.add(value);
        if (minSoFar.isEmpty()) {
            minSoFar.add(value);
        } else {
            int currentMin = minSoFar.get(minSoFar.size() - 1);
            minSoFar.add(Math.min(value, currentMin));
        }
    }

    public void pop() {
        values.remove(values.size() - 1);           // remove the last item
        minSoFar.remove(minSoFar.size() - 1);
    }

    public int top() {
        return values.get(values.size() - 1);
    }

    public int getMin() {
        return minSoFar.get(minSoFar.size() - 1);
    }
}

public class Main {
    public static void main(String[] args) {
        // LeetCode's example: ["MinStack","push","push","push","getMin","pop","top","getMin"]
        //                     [[],[-2],[0],[-3],[],[],[],[]]
        MinStack stack = new MinStack();
        stack.push(-2);
        stack.push(0);
        stack.push(-3);
        System.out.println(stack.getMin());   // expect -3
        stack.pop();
        System.out.println(stack.top());      // expect 0
        System.out.println(stack.getMin());   // expect -2
    }
}
```

```output
-3
0
-2
```

> `values.remove(values.size() - 1)` removes by **position** because the argument is an `int`. On an `ArrayList<Integer>`, `values.remove(Integer.valueOf(5))` would instead remove the first item equal to 5. Always pass an index when you mean "the last one".

# template | A template to copy

Start every practice file from this shape and the static context error won't come up: `main` only builds objects and calls methods on them.

## The template

```java
// File: Main.java
import java.util.*;            // ArrayList, HashMap, Arrays and friends

class Solution {
    // Instance fields go here if you need them (no static).

    public int solve(int[] nums) {
        // Your solution. Plain calls to other methods of Solution work here.
        return helper(nums);
    }

    private int helper(int[] nums) {
        int sum = 0;
        for (int n : nums) {
            sum += n;
        }
        return sum;
    }
}

public class Main {
    public static void main(String[] args) {
        Solution solution = new Solution();               // 1. build the object
        System.out.println(solution.solve(new int[] { 1, 2, 3 }));   // 2. call its method
    }
}
```

```output
6
```

## Checklist when you see the error

- Is the line inside `main` (or another `static` method)? Then it has no object.
- Does it use a field or method without `static`? Build an object with `new` and call through it: `obj.method()`.
- Is it `new Something()` where `Something` is a class written inside `Main`? Add `static` to that class, or move it out of `Main`.
- Don't fix it by adding `static` to fields. That makes one shared copy for every object.
