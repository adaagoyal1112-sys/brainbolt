const questions = [
  // Difficulty 1 - Very Easy
  {
    difficulty: 1,
    prompt: "What is 2 + 2?",
    choices: [{ id: "A", text: "3" }, { id: "B", text: "4" }, { id: "C", text: "5" }, { id: "D", text: "6" }],
    correct_answer: "B",
    tags: ["math", "arithmetic"]
  },
  {
    difficulty: 1,
    prompt: "What color is the sky on a clear day?",
    choices: [{ id: "A", text: "Green" }, { id: "B", text: "Red" }, { id: "C", text: "Blue" }, { id: "D", text: "Yellow" }],
    correct_answer: "C",
    tags: ["general", "nature"]
  },
  {
    difficulty: 1,
    prompt: "How many days are in a week?",
    choices: [{ id: "A", text: "5" }, { id: "B", text: "6" }, { id: "C", text: "7" }, { id: "D", text: "8" }],
    correct_answer: "C",
    tags: ["general"]
  },
  {
    difficulty: 1,
    prompt: "Which animal says 'moo'?",
    choices: [{ id: "A", text: "Dog" }, { id: "B", text: "Cat" }, { id: "C", text: "Cow" }, { id: "D", text: "Horse" }],
    correct_answer: "C",
    tags: ["general", "animals"]
  },
  {
    difficulty: 1,
    prompt: "What is the first letter of the alphabet?",
    choices: [{ id: "A", text: "B" }, { id: "B", text: "A" }, { id: "C", text: "C" }, { id: "D", text: "Z" }],
    correct_answer: "B",
    tags: ["general", "literacy"]
  },

  // Difficulty 2 - Easy
  {
    difficulty: 2,
    prompt: "What is the capital of France?",
    choices: [{ id: "A", text: "London" }, { id: "B", text: "Berlin" }, { id: "C", text: "Madrid" }, { id: "D", text: "Paris" }],
    correct_answer: "D",
    tags: ["geography", "europe"]
  },
  {
    difficulty: 2,
    prompt: "How many sides does a triangle have?",
    choices: [{ id: "A", text: "2" }, { id: "B", text: "3" }, { id: "C", text: "4" }, { id: "D", text: "5" }],
    correct_answer: "B",
    tags: ["math", "geometry"]
  },
  {
    difficulty: 2,
    prompt: "What is the largest planet in our solar system?",
    choices: [{ id: "A", text: "Earth" }, { id: "B", text: "Mars" }, { id: "C", text: "Jupiter" }, { id: "D", text: "Saturn" }],
    correct_answer: "C",
    tags: ["science", "astronomy"]
  },
  {
    difficulty: 2,
    prompt: "Who wrote Romeo and Juliet?",
    choices: [{ id: "A", text: "Charles Dickens" }, { id: "B", text: "William Shakespeare" }, { id: "C", text: "Jane Austen" }, { id: "D", text: "Mark Twain" }],
    correct_answer: "B",
    tags: ["literature", "history"]
  },
  {
    difficulty: 2,
    prompt: "What is H2O commonly known as?",
    choices: [{ id: "A", text: "Salt" }, { id: "B", text: "Air" }, { id: "C", text: "Water" }, { id: "D", text: "Ice" }],
    correct_answer: "C",
    tags: ["science", "chemistry"]
  },

  // Difficulty 3
  {
    difficulty: 3,
    prompt: "What is the chemical symbol for Gold?",
    choices: [{ id: "A", text: "Go" }, { id: "B", text: "Gd" }, { id: "C", text: "Au" }, { id: "D", text: "Ag" }],
    correct_answer: "C",
    tags: ["science", "chemistry"]
  },
  {
    difficulty: 3,
    prompt: "In which year did World War II end?",
    choices: [{ id: "A", text: "1943" }, { id: "B", text: "1944" }, { id: "C", text: "1945" }, { id: "D", text: "1946" }],
    correct_answer: "C",
    tags: ["history"]
  },
  {
    difficulty: 3,
    prompt: "What is the square root of 144?",
    choices: [{ id: "A", text: "10" }, { id: "B", text: "11" }, { id: "C", text: "12" }, { id: "D", text: "13" }],
    correct_answer: "C",
    tags: ["math"]
  },
  {
    difficulty: 3,
    prompt: "Which element has the atomic number 1?",
    choices: [{ id: "A", text: "Helium" }, { id: "B", text: "Hydrogen" }, { id: "C", text: "Lithium" }, { id: "D", text: "Oxygen" }],
    correct_answer: "B",
    tags: ["science", "chemistry"]
  },
  {
    difficulty: 3,
    prompt: "What is the largest continent by area?",
    choices: [{ id: "A", text: "Africa" }, { id: "B", text: "North America" }, { id: "C", text: "Asia" }, { id: "D", text: "Europe" }],
    correct_answer: "C",
    tags: ["geography"]
  },

  // Difficulty 4
  {
    difficulty: 4,
    prompt: "Who painted the Mona Lisa?",
    choices: [{ id: "A", text: "Michelangelo" }, { id: "B", text: "Raphael" }, { id: "C", text: "Leonardo da Vinci" }, { id: "D", text: "Donatello" }],
    correct_answer: "C",
    tags: ["art", "history"]
  },
  {
    difficulty: 4,
    prompt: "What is the speed of light approximately?",
    choices: [{ id: "A", text: "3 × 10⁶ m/s" }, { id: "B", text: "3 × 10⁸ m/s" }, { id: "C", text: "3 × 10¹⁰ m/s" }, { id: "D", text: "3 × 10⁴ m/s" }],
    correct_answer: "B",
    tags: ["physics", "science"]
  },
  {
    difficulty: 4,
    prompt: "In which country is the Amazon River primarily located?",
    choices: [{ id: "A", text: "Colombia" }, { id: "B", text: "Peru" }, { id: "C", text: "Venezuela" }, { id: "D", text: "Brazil" }],
    correct_answer: "D",
    tags: ["geography"]
  },
  {
    difficulty: 4,
    prompt: "What is the powerhouse of the cell?",
    choices: [{ id: "A", text: "Nucleus" }, { id: "B", text: "Ribosome" }, { id: "C", text: "Mitochondria" }, { id: "D", text: "Golgi apparatus" }],
    correct_answer: "C",
    tags: ["biology", "science"]
  },
  {
    difficulty: 4,
    prompt: "Which programming language was created by Guido van Rossum?",
    choices: [{ id: "A", text: "Java" }, { id: "B", text: "Python" }, { id: "C", text: "Ruby" }, { id: "D", text: "Perl" }],
    correct_answer: "B",
    tags: ["technology", "programming"]
  },

  // Difficulty 5
  {
    difficulty: 5,
    prompt: "What is the derivative of sin(x)?",
    choices: [{ id: "A", text: "-sin(x)" }, { id: "B", text: "cos(x)" }, { id: "C", text: "-cos(x)" }, { id: "D", text: "tan(x)" }],
    correct_answer: "B",
    tags: ["math", "calculus"]
  },
  {
    difficulty: 5,
    prompt: "Which treaty ended World War I?",
    choices: [{ id: "A", text: "Treaty of Paris" }, { id: "B", text: "Treaty of Vienna" }, { id: "C", text: "Treaty of Versailles" }, { id: "D", text: "Treaty of Utrecht" }],
    correct_answer: "C",
    tags: ["history"]
  },
  {
    difficulty: 5,
    prompt: "What is the time complexity of binary search?",
    choices: [{ id: "A", text: "O(n)" }, { id: "B", text: "O(n²)" }, { id: "C", text: "O(log n)" }, { id: "D", text: "O(n log n)" }],
    correct_answer: "C",
    tags: ["computer science", "algorithms"]
  },
  {
    difficulty: 5,
    prompt: "Which planet has the most moons?",
    choices: [{ id: "A", text: "Jupiter" }, { id: "B", text: "Saturn" }, { id: "C", text: "Uranus" }, { id: "D", text: "Neptune" }],
    correct_answer: "B",
    tags: ["science", "astronomy"]
  },
  {
    difficulty: 5,
    prompt: "Who formulated the theory of general relativity?",
    choices: [{ id: "A", text: "Isaac Newton" }, { id: "B", text: "Niels Bohr" }, { id: "C", text: "Albert Einstein" }, { id: "D", text: "Max Planck" }],
    correct_answer: "C",
    tags: ["physics", "history"]
  },

  // Difficulty 6
  {
    difficulty: 6,
    prompt: "What is the Heisenberg Uncertainty Principle?",
    choices: [
      { id: "A", text: "Energy and mass are equivalent" },
      { id: "B", text: "Position and momentum cannot both be precisely determined simultaneously" },
      { id: "C", text: "Objects in motion stay in motion" },
      { id: "D", text: "Every action has an equal and opposite reaction" }
    ],
    correct_answer: "B",
    tags: ["physics", "quantum"]
  },
  {
    difficulty: 6,
    prompt: "In graph theory, what is a Hamiltonian path?",
    choices: [
      { id: "A", text: "A path that visits every edge exactly once" },
      { id: "B", text: "A path that visits every vertex exactly once" },
      { id: "C", text: "The shortest path between two nodes" },
      { id: "D", text: "A path with no repeated edges" }
    ],
    correct_answer: "B",
    tags: ["math", "computer science", "graph theory"]
  },
  {
    difficulty: 6,
    prompt: "What does the CAP theorem state in distributed systems?",
    choices: [
      { id: "A", text: "You can only have Consistency and Availability at the same time" },
      { id: "B", text: "A distributed system can guarantee all of Consistency, Availability, and Partition tolerance simultaneously" },
      { id: "C", text: "A distributed system cannot simultaneously guarantee Consistency, Availability, and Partition tolerance" },
      { id: "D", text: "Consistency always trumps Availability in distributed systems" }
    ],
    correct_answer: "C",
    tags: ["computer science", "distributed systems"]
  },
  {
    difficulty: 6,
    prompt: "What is the Krebs cycle also known as?",
    choices: [{ id: "A", text: "Glycolysis" }, { id: "B", text: "Citric acid cycle" }, { id: "C", text: "Calvin cycle" }, { id: "D", text: "Electron transport chain" }],
    correct_answer: "B",
    tags: ["biology", "biochemistry"]
  },
  {
    difficulty: 6,
    prompt: "In economics, what does 'elasticity' measure?",
    choices: [
      { id: "A", text: "The total revenue of a company" },
      { id: "B", text: "The responsiveness of quantity demanded to a change in price" },
      { id: "C", text: "The supply of goods in a market" },
      { id: "D", text: "The profit margin of a business" }
    ],
    correct_answer: "B",
    tags: ["economics"]
  },

  // Difficulty 7
  {
    difficulty: 7,
    prompt: "What is the Fourier Transform used for?",
    choices: [
      { id: "A", text: "Sorting algorithms efficiently" },
      { id: "B", text: "Converting a time-domain signal into its frequency components" },
      { id: "C", text: "Solving differential equations numerically" },
      { id: "D", text: "Compressing images losslessly" }
    ],
    correct_answer: "B",
    tags: ["math", "signal processing"]
  },
  {
    difficulty: 7,
    prompt: "What is P vs NP in computer science?",
    choices: [
      { id: "A", text: "Whether polynomial algorithms are faster than non-polynomial ones" },
      { id: "B", text: "The question of whether every problem whose solution can be quickly verified can also be quickly solved" },
      { id: "C", text: "The relationship between procedural and non-procedural programming" },
      { id: "D", text: "Whether parallel computing is always better than sequential" }
    ],
    correct_answer: "B",
    tags: ["computer science", "complexity theory"]
  },
  {
    difficulty: 7,
    prompt: "What is Gödel's incompleteness theorem?",
    choices: [
      { id: "A", text: "Every mathematical system is either complete or consistent, but not both" },
      { id: "B", text: "Any sufficiently powerful axiomatic system cannot be both complete and consistent" },
      { id: "C", text: "Mathematics can solve all problems given enough axioms" },
      { id: "D", text: "Logical paradoxes can be eliminated with proper axioms" }
    ],
    correct_answer: "B",
    tags: ["math", "logic", "philosophy"]
  },
  {
    difficulty: 7,
    prompt: "In quantum computing, what is quantum entanglement?",
    choices: [
      { id: "A", text: "The ability of qubits to be 0 and 1 simultaneously" },
      { id: "B", text: "When quantum particles are correlated such that measurement of one instantly affects the other regardless of distance" },
      { id: "C", text: "The process of measuring a quantum state" },
      { id: "D", text: "The interference of quantum wave functions" }
    ],
    correct_answer: "B",
    tags: ["physics", "quantum computing"]
  },
  {
    difficulty: 7,
    prompt: "What is the Nash Equilibrium in game theory?",
    choices: [
      { id: "A", text: "The state where all players cooperate for maximum collective gain" },
      { id: "B", text: "A state where no player can benefit by unilaterally changing their strategy" },
      { id: "C", text: "The optimal strategy for a zero-sum game" },
      { id: "D", text: "When one player dominates all others" }
    ],
    correct_answer: "B",
    tags: ["math", "economics", "game theory"]
  },

  // Difficulty 8
  {
    difficulty: 8,
    prompt: "What is the Riemann Hypothesis?",
    choices: [
      { id: "A", text: "All non-trivial zeros of the Riemann zeta function have real part 1/2" },
      { id: "B", text: "Prime numbers follow a predictable pattern after 10^100" },
      { id: "C", text: "Every even integer greater than 2 is the sum of two primes" },
      { id: "D", text: "The distribution of primes follows a geometric series" }
    ],
    correct_answer: "A",
    tags: ["math", "number theory"]
  },
  {
    difficulty: 8,
    prompt: "What is Amdahl's Law in parallel computing?",
    choices: [
      { id: "A", text: "Adding more processors always doubles performance" },
      { id: "B", text: "The speedup of a program using parallel processors is limited by the sequential portion of the program" },
      { id: "C", text: "Memory bandwidth limits all parallel computation" },
      { id: "D", text: "The number of transistors doubles every two years" }
    ],
    correct_answer: "B",
    tags: ["computer science", "parallel computing"]
  },
  {
    difficulty: 8,
    prompt: "In category theory, what is a functor?",
    choices: [
      { id: "A", text: "A function that maps between sets" },
      { id: "B", text: "A structure-preserving map between categories" },
      { id: "C", text: "A type of monad in functional programming" },
      { id: "D", text: "An object that contains other objects" }
    ],
    correct_answer: "B",
    tags: ["math", "category theory"]
  },
  {
    difficulty: 8,
    prompt: "What is the holographic principle in physics?",
    choices: [
      { id: "A", text: "Light can be used to create 3D images" },
      { id: "B", text: "The information content of a region of space is encoded on its boundary" },
      { id: "C", text: "The universe is a simulation" },
      { id: "D", text: "Quantum gravity unifies all forces" }
    ],
    correct_answer: "B",
    tags: ["physics", "theoretical physics"]
  },
  {
    difficulty: 8,
    prompt: "What is Shor's algorithm known for?",
    choices: [
      { id: "A", text: "Searching unsorted databases on quantum computers" },
      { id: "B", text: "Efficiently factoring large integers on quantum computers, breaking RSA encryption" },
      { id: "C", text: "Optimizing quantum circuit depth" },
      { id: "D", text: "Simulating quantum systems classically" }
    ],
    correct_answer: "B",
    tags: ["quantum computing", "cryptography"]
  },

  // Difficulty 9
  {
    difficulty: 9,
    prompt: "What is the AdS/CFT correspondence?",
    choices: [
      { id: "A", text: "A mathematical equivalence between Adaptive Data Systems and Computational Field Theory" },
      { id: "B", text: "A conjectured duality between Anti-de Sitter space gravity and conformal field theory on its boundary" },
      { id: "C", text: "The relationship between the speed of light and gravitational fields" },
      { id: "D", text: "A model for quantum chromodynamics at high energies" }
    ],
    correct_answer: "B",
    tags: ["physics", "string theory", "quantum gravity"]
  },
  {
    difficulty: 9,
    prompt: "What does Kolmogorov complexity measure?",
    choices: [
      { id: "A", text: "The computational complexity of sorting algorithms" },
      { id: "B", text: "The length of the shortest computer program that produces a given string as output" },
      { id: "C", text: "The entropy of a random variable" },
      { id: "D", text: "The minimum number of operations in a Turing machine" }
    ],
    correct_answer: "B",
    tags: ["computer science", "information theory"]
  },
  {
    difficulty: 9,
    prompt: "What is the Langlands program?",
    choices: [
      { id: "A", text: "A programming language designed by Robert Langlands" },
      { id: "B", text: "A vast network of conjectures connecting number theory, automorphic forms, and representation theory" },
      { id: "C", text: "A theory about language acquisition in humans" },
      { id: "D", text: "A framework for artificial intelligence reasoning" }
    ],
    correct_answer: "B",
    tags: ["math", "number theory", "representation theory"]
  },

  // Difficulty 10
  {
    difficulty: 10,
    prompt: "In the context of proof theory, what does Gentzen's consistency proof of Peano Arithmetic use?",
    choices: [
      { id: "A", text: "The axiom of choice and transfinite induction" },
      { id: "B", text: "Transfinite induction up to the ordinal ε₀ (epsilon-naught)" },
      { id: "C", text: "The large cardinal axioms from set theory" },
      { id: "D", text: "Gödel's completeness theorem for predicate logic" }
    ],
    correct_answer: "B",
    tags: ["math", "logic", "proof theory"]
  },
  {
    difficulty: 10,
    prompt: "What is the Monstrous Moonshine conjecture (proven by Borcherds)?",
    choices: [
      { id: "A", text: "The Monster group is the largest sporadic simple group" },
      { id: "B", text: "The coefficients of the j-function are dimensions of representations of the Monster group" },
      { id: "C", text: "All finite simple groups can be classified into families" },
      { id: "D", text: "String theory predicts the existence of the Monster group" }
    ],
    correct_answer: "B",
    tags: ["math", "group theory", "number theory"]
  }
];

module.exports = questions;
