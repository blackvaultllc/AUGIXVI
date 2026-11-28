/**
 * THE STUDY LIBRARY — Captain Zero's private study, inside
 * his Office (owner order 2026-11-28 ~14:51 CST): "put all
 * types of documentation on learning — all computer
 * languages, computer codes, binary, hex — I want to know
 * it all, and that's going to be my private study."
 *
 * Structured as DATA — subjects, each with sections, each
 * section plain paragraphs plus worked examples — so a new
 * subject is a new entry here, never a restructure. Every
 * lesson is written plain and checked for correctness;
 * accuracy over volume. Gold on black, no blue (the dress
 * lives in styles.css).
 */

export interface StudyExample {
  title: string;
  code: string;
  note?: string;
}

export interface StudySection {
  heading: string;
  paragraphs: string[];
  examples?: StudyExample[];
}

export interface StudySubject {
  id: string;
  title: string;
  intro: string;
  sections: StudySection[];
}

export const STUDY_SUBJECTS: StudySubject[] = [
  {
    id: "binary",
    title: "Binary",
    intro:
      "Binary is the counting system every computer runs on — only two digits, 0 and 1. This page is the short orientation. The full school is already built for you: the Binary window in your area carries the whole fifteen-module program, Foundations through Practice & Mastery, with drills and your progress saved. This page just puts you on the road.",
    sections: [
      {
        heading: "Two digits, real counting",
        paragraphs: [
          "A binary digit is called a bit. A bit is either 0 (off) or 1 (on). Eight bits together make a byte. Everything a computer stores — numbers, letters, pictures, sound — is bytes underneath, and every byte is eight bits.",
          "Binary counts the same way decimal does, only the places are worth twos instead of tens. Reading right to left, the places are worth 1, 2, 4, 8, 16, 32, 64, 128. A 1 in a place means add that place's worth; a 0 means skip it.",
        ],
        examples: [
          {
            title: "Reading 1010",
            code: "1 0 1 0\n8 4 2 1   <- place values\n8 + 0 + 2 + 0 = 10",
            note: "So binary 1010 is ten.",
          },
          {
            title: "Reading 1111",
            code: "8 + 4 + 2 + 1 = 15",
            note: "Four bits can count from 0 up to 15 — sixteen values in all.",
          },
        ],
      },
      {
        heading: "Where the full program lives",
        paragraphs: [
          "Open the Binary window in your area — it is there every login. It starts with the two states and the place values, teaches the tap-the-bits builder and the two-way translator, counts 0 to 20 the slow way, and then runs the full fifteen modules in order. Your progress is saved on the copy you are using.",
          "Binary is also the ground the rest of this Study stands on: hexadecimal is binary in a shorter coat, and every computer code in the Codes shelf is numbers — which means bits — underneath.",
        ],
      },
    ],
  },
  {
    id: "hexadecimal",
    title: "Hexadecimal",
    intro:
      "Hexadecimal — hex for short — is counting in sixteens. Programmers use it because it is a short way to write binary: every hex digit is exactly four bits, so long bit patterns become short, readable codes.",
    sections: [
      {
        heading: "The sixteen digits",
        paragraphs: [
          "Hex uses sixteen digits: 0 through 9, then A, B, C, D, E, F for the values ten through fifteen. A = 10, B = 11, C = 12, D = 13, E = 14, F = 15. Hex numbers are often written with 0x in front — 0x2F — so you know they are hex and not decimal.",
          "The places are worth sixteens: reading right to left, 1, 16, 256, 4096. Same idea as binary, bigger steps.",
        ],
        examples: [
          {
            title: "Reading 0x2F",
            code: "2 x 16 = 32\nF = 15\n32 + 15 = 47",
            note: "0x2F is forty-seven.",
          },
          {
            title: "Binary to hex, in groups of four",
            code: "1010 1111\n  A    F\n= 0xAF",
            note: "Group the bits by four, trade each group for one hex digit. That is the whole trick.",
          },
        ],
      },
      {
        heading: "Where you will meet hex",
        paragraphs: [
          "Colors on screens are written in hex: #FFD94D is a gold — the three pairs are the red, green, and blue amounts, each from 00 (none) to FF (full, 255). Memory addresses in a computer are shown in hex because the real binary addresses are far too long to read. And the MAC address on every network device — the string of pairs separated by colons, like 18:EF:3C:16:7B:DB — is hex too: six bytes, written short.",
          "One byte is always exactly two hex digits, from 00 to FF. If you can read a byte in hex, you can read colors, addresses, and device fingerprints anywhere they appear.",
        ],
      },
    ],
  },
  {
    id: "codes",
    title: "Computer Codes",
    intro:
      "A code is an agreement: this number stands for that thing. Computers store everything as numbers, so letters, symbols, and signs all need a table that says which number means what. These are the tables that run the world.",
    sections: [
      {
        heading: "ASCII — the first table",
        paragraphs: [
          "ASCII (say: ASS-kee) was the first standard table. It gives every English letter, digit, and common symbol a number from 0 to 127. Capital A is 65, capital B is 66, and so on. Lowercase a is 97 — exactly 32 more than the capital. The digits 0 to 9 sit at 48 to 57. A space is 32, and Enter (a new line) is 10.",
          "Because ASCII fits in seven bits, one character is one byte with room to spare. Almost everything newer is built so ASCII still works inside it.",
        ],
        examples: [
          {
            title: "A word as ASCII numbers",
            code: "H   i\n72  105",
            note: "Two letters, two numbers, two bytes.",
          },
        ],
      },
      {
        heading: "Unicode — the table for every language",
        paragraphs: [
          "ASCII only covers English. Unicode is the bigger table: it gives every character in every writing system its own number, called a code point, written like U+0041 (that one is A). Egyptian hieroglyphs have code points. So do Arabic, Chinese, and emoji.",
          "UTF-8 is the standard way to store Unicode as bytes: plain ASCII characters stay one byte, and characters beyond ASCII take two, three, or four bytes. That is why a file of English text and a file of hieroglyphs can live in the same system without breaking each other.",
        ],
      },
      {
        heading: "Morse — the code before computers",
        paragraphs: [
          "Morse code is older than the telephone: letters sent as short dots and long dashes over a wire, by sound, or by light. E is one dot, T is one dash, A is dot-dash, O is three dashes. The distress call SOS is three dots, three dashes, three dots — chosen because it is impossible to mistake.",
          "Morse matters here for one reason: it proves the idea behind every code in this Study. Agree on the table first, and any signal — clicks, flashes, bits — can carry words.",
        ],
        examples: [
          {
            title: "SOS",
            code: "... --- ...",
            note: "Three dots, three dashes, three dots.",
          },
        ],
      },
    ],
  },
  {
    id: "python",
    title: "Python",
    intro:
      "Python is the language most people learn first, because it reads close to plain words and it runs almost everywhere. Indentation — the spaces at the start of a line — is part of the language: it is how Python knows what belongs inside what.",
    sections: [
      {
        heading: "Printing and variables",
        paragraphs: [
          "print() shows something on the screen. A variable is a name holding a value: write the name, an equals sign, and the value. Python figures out the kind of value on its own — a whole number is an int, a number with a decimal point is a float, words in quotes are a str (a string), and True or False is a bool.",
        ],
        examples: [
          {
            title: "First steps",
            code: 'name = "Zero"\nlevel = 9\nprint(name, level)',
            note: "Shows: Zero 9",
          },
          {
            title: "A comment",
            code: "# This line is a note. Python skips it.",
            note: "Everything after # on a line is a comment.",
          },
        ],
      },
      {
        heading: "Choices and loops",
        paragraphs: [
          "if asks a yes-or-no question and runs its block only when the answer is true; else covers the other road. A for loop walks through a list one item at a time. A while loop repeats until its condition stops being true — give it a way to stop, or it runs forever.",
        ],
        examples: [
          {
            title: "if and else",
            code: 'power = 9\nif power >= 9:\n    print("Ready")\nelse:\n    print("Charge first")',
          },
          {
            title: "A for loop",
            code: 'for n in [1, 2, 3]:\n    print(n * 2)',
            note: "Shows 2, then 4, then 6, each on its own line.",
          },
        ],
      },
      {
        heading: "Functions and collections",
        paragraphs: [
          "A function is a named block you can call again and again: def names it, the lines under it are the work, and return hands a value back. A list holds an ordered row of values in square brackets. A dict (dictionary) holds pairs — a key and its value — in curly braces, so you can look things up by name.",
        ],
        examples: [
          {
            title: "A function",
            code: "def double(x):\n    return x * 2\n\nprint(double(21))",
            note: "Shows 42.",
          },
          {
            title: "A dict",
            code: 'agent = {"name": "One", "number": 1}\nprint(agent["name"])',
            note: "Shows: One",
          },
        ],
      },
    ],
  },
  {
    id: "javascript",
    title: "JavaScript",
    intro:
      "JavaScript is the language of web pages — it is what makes a page respond when you tap, type, and scroll. It also runs outside pages, on servers, through a program called Node. Same language, two homes.",
    sections: [
      {
        heading: "Variables and types",
        paragraphs: [
          "let names a value that can change; const names one that cannot be reassigned — use const unless you mean to change it. (The older var exists; new code avoids it.) Types work like Python's: numbers, strings in quotes, true/false booleans, and undefined for a name with no value yet. Statements end with a semicolon — the machine forgives a missing one, but writing them keeps the code honest.",
        ],
        examples: [
          {
            title: "First steps",
            code: 'const name = "Zero";\nlet level = 9;\nlevel = level + 1;\nconsole.log(name, level);',
            note: "console.log is JavaScript's print — it writes to the console. Shows: Zero 10",
          },
        ],
      },
      {
        heading: "Functions, choices, and loops",
        paragraphs: [
          "The function keyword names a block of work; the arrow form, (x) => x * 2, writes a small function in one line. if / else make choices like Python's, but the blocks wear curly braces instead of indentation. Compare with === — it checks value AND type, so it never lets a quiet conversion fool you; == converts first and lies by accident. Loops: for counts, while repeats until a condition fails, and arrays carry their own walking tools.",
        ],
        examples: [
          {
            title: "A function, two ways",
            code: "function double(x) {\n  return x * 2;\n}\nconst triple = (x) => x * 3;",
          },
          {
            title: "Walking an array",
            code: "const crew = ['One', 'Zero'];\nfor (const person of crew) {\n  console.log(person);\n}",
          },
        ],
      },
      {
        heading: "Arrays, objects, and the page",
        paragraphs: [
          "An array is an ordered list in square brackets; .push() adds to its end and .length says how long it is. An object is key-and-value pairs in curly braces — the same idea as Python's dict. In a web page, JavaScript reaches the page through the DOM — a live model of the page's elements — so it can read a tap, change words on the screen, or open a window. Outside a page, in Node, there is no DOM; the same language works on files and servers instead.",
        ],
      },
    ],
  },
  {
    id: "cpp",
    title: "C++",
    intro:
      "C++ is the language of speed — operating systems, games, and machines are built in it. It is stricter than Python: you declare the type of every variable, every statement ends with a semicolon, and the program is compiled — translated whole into machine code — before it runs.",
    sections: [
      {
        heading: "The shape of a program",
        paragraphs: [
          "Every C++ program starts in a function named main. The #include line at the top borrows a ready-made library: <iostream> brings in cout (say: see-out), which prints to the screen, and cin (see-in), which reads what the user types. Curly braces hold blocks; the compiler checks everything before a single line runs.",
        ],
        examples: [
          {
            title: "A whole program",
            code: '#include <iostream>\n\nint main() {\n    std::cout << "Zero online\\n";\n    return 0;\n}',
            note: "return 0 tells the system: finished, no error.",
          },
        ],
      },
      {
        heading: "Variables, choices, and loops",
        paragraphs: [
          "A variable is declared with its type first: int for whole numbers, double for decimals, char for one character, std::string for words, bool for true or false. if / else and the for and while loops work the way they do in the other languages on this shelf — the braces mark the blocks, and == compares while = assigns. Mixing those two up is the classic beginner bug in every C-family language.",
        ],
        examples: [
          {
            title: "Reading and answering",
            code: 'int level;\nstd::cin >> level;\nif (level >= 9) {\n    std::cout << "Ready\\n";\n}',
          },
          {
            title: "Counting",
            code: "for (int i = 1; i <= 3; i++) {\n    std::cout << i << \"\\n\";\n}",
            note: "Prints 1, 2, 3. i++ means: add one to i.",
          },
        ],
      },
      {
        heading: "Functions and pointers, in plain words",
        paragraphs: [
          "A function in C++ declares what it hands back and what it takes: int doubleIt(int x) takes an int and returns an int. A pointer is a variable that holds an address — the location in memory where a value lives, instead of the value itself. Think of it as holding the house address instead of the house. The & symbol asks for a value's address; * follows an address to the value stored there. Pointers are C++'s power and its sharp edge: they let a program work directly with memory, which is fast — and unforgiving when the address is wrong.",
        ],
        examples: [
          {
            title: "An address, held",
            code: "int level = 9;\nint* p = &level;\nstd::cout << *p;",
            note: "Shows 9 — p holds level's address, and *p is the value at that address.",
          },
        ],
      },
    ],
  },
  {
    id: "html-css",
    title: "HTML & CSS",
    intro:
      "HTML is the skeleton of every web page — it says what things are: a heading, a paragraph, a button, a picture. CSS is the dress — it says how those things look: color, size, spacing, position. Two languages, one page: structure and style, kept separate on purpose.",
    sections: [
      {
        heading: "The skeleton",
        paragraphs: [
          "An HTML page is elements wrapped in tags: <p> opens a paragraph and </p> closes it. The whole page lives inside <html>, split into <head> (facts about the page, not shown) and <body> (everything shown). Headings run <h1> (biggest) down to <h6>. A link is <a> with an href saying where it goes; a picture is <img> with a src saying where the image lives.",
        ],
        examples: [
          {
            title: "A small page",
            code: '<!DOCTYPE html>\n<html>\n  <head><title>Zero</title></head>\n  <body>\n    <h1>Captain Zero</h1>\n    <p>The room is yours.</p>\n  </body>\n</html>',
          },
        ],
      },
      {
        heading: "CSS — selectors and rules",
        paragraphs: [
          "A CSS rule names what it dresses — the selector — then lists the changes in curly braces: property, colon, value, semicolon. A plain word selects every element of that kind (p dresses all paragraphs). A dot selects a class: .card dresses anything carrying class=\"card\". A # selects one id. The browser reads the page, matches the rules, and dresses every element that matches.",
        ],
        examples: [
          {
            title: "Gold on black",
            code: "body {\n  background: black;\n  color: gold;\n}\n.plate {\n  letter-spacing: 0.2em;\n  text-transform: uppercase;\n}",
          },
        ],
      },
      {
        heading: "The box model",
        paragraphs: [
          "Every element on a page is a box, and the box has layers, inside to outside: the content itself; padding, the breathing room inside the box; the border, its edge; and margin, the space between this box and its neighbors. When a layout looks wrong, it is almost always one of those four layers being bigger than you thought. Name the layer, fix the layer.",
        ],
      },
    ],
  },
  {
    id: "bash",
    title: "Bash",
    intro:
      "Bash is the shell — the program that takes your typed commands on Linux and runs them. The Special Commands area holds the cheat sheets; this page teaches the grammar underneath them, so a sheet of commands becomes a language you can build with.",
    sections: [
      {
        heading: "Commands and the prompt",
        paragraphs: [
          "At the prompt you type a command, then its options (starting with -, they change how the command behaves), then its arguments (what it works on): ls -la /home lists that folder, long form, hidden files included. Press Enter and the shell runs it, prints the result, and gives you a fresh prompt. Ctrl+C stops a command that is running; the up arrow walks back through commands you already ran.",
        ],
      },
      {
        heading: "Pipes and redirection — the power tools",
        paragraphs: [
          "Redirection moves a command's output. > writes it into a file, replacing what was there. >> adds it to the end of the file. < feeds a file in as a command's input. A pipe, |, connects two commands: the output of the first becomes the input of the second. Chained pipes are how small tools do big work — each command does one thing, and the pipe carries the result down the line.",
        ],
        examples: [
          {
            title: "Redirect and pipe",
            code: "ls > files.txt\ncat files.txt | grep augi",
            note: "First: save the listing to a file. Second: show the file, keep only the lines containing augi.",
          },
        ],
      },
      {
        heading: "Variables and a simple script",
        paragraphs: [
          "A variable holds a value: NAME=Zero (no spaces around the =). Read it back with a dollar sign: echo $NAME shows Zero. A script is just commands saved in a file, run in order — the first line, #!/bin/bash, tells the system which shell should run it. Make it executable once with chmod +x, then run it by its path.",
        ],
        examples: [
          {
            title: "A small script",
            code: '#!/bin/bash\nNAME="Zero"\necho "Welcome, $NAME"\ndate',
            note: "Save as welcome.sh, chmod +x welcome.sh, run ./welcome.sh.",
          },
        ],
      },
    ],
  },
  {
    id: "sql",
    title: "SQL",
    intro:
      "SQL (say: sequel, or S-Q-L) is the language databases answer to. A database holds tables — rows and columns, like a ledger page: each row is one record, each column is one fact about it. SQL asks for rows, adds rows, and changes rows. Four verbs do most of the work.",
    sections: [
      {
        heading: "Reading — SELECT and WHERE",
        paragraphs: [
          "SELECT names the columns you want; FROM names the table; WHERE sets the condition a row must meet to be included. Leave WHERE out and you get every row in the table — powerful, and the classic way to flood yourself. ORDER BY sorts the answer; LIMIT caps how many rows come back.",
        ],
        examples: [
          {
            title: "Asking the ledger",
            code: "SELECT name, level\nFROM agents\nWHERE level >= 9\nORDER BY level DESC\nLIMIT 5;",
            note: "The five highest-level agents, best first: their names and levels.",
          },
        ],
      },
      {
        heading: "Writing — INSERT, UPDATE, DELETE",
        paragraphs: [
          "INSERT INTO adds a new row, naming the columns and the values in the same order. UPDATE changes rows that already exist — SET says what changes, and WHERE says which rows. DELETE removes rows that match its WHERE. The law of the writing verbs: UPDATE and DELETE without a WHERE touch EVERY row in the table. Always write the WHERE first, and mean it.",
        ],
        examples: [
          {
            title: "Add and change",
            code: "INSERT INTO agents (name, level)\nVALUES ('One', 1);\n\nUPDATE agents\nSET level = 2\nWHERE name = 'One';",
          },
        ],
      },
    ],
  },
];
