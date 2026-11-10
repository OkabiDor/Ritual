export interface Quote {
  text: string;
  author: string;
  source?: string;
}

/**
 * Short, widely cited lines from self-improvement books, philosophers, and speakers.
 * One is shown per day. Keep each line short (the tests check this) and attributed.
 */
export const QUOTES: Quote[] = [
  // James Clear
  { text: "You do not rise to the level of your goals. You fall to the level of your systems.", author: "James Clear", source: "Atomic Habits" },
  { text: "Every action you take is a vote for the type of person you wish to become.", author: "James Clear", source: "Atomic Habits" },
  { text: "Habits are the compound interest of self-improvement.", author: "James Clear", source: "Atomic Habits" },
  { text: "Never miss twice.", author: "James Clear", source: "Atomic Habits" },
  { text: "Be the designer of your world and not merely the consumer of it.", author: "James Clear", source: "Atomic Habits" },
  { text: "Habits do not restrict freedom. They create it.", author: "James Clear", source: "Atomic Habits" },
  { text: "Professionals stick to the schedule; amateurs let life get in the way.", author: "James Clear", source: "Atomic Habits" },
  { text: "You should be far more concerned with your current trajectory than with your current results.", author: "James Clear", source: "Atomic Habits" },
  { text: "The most practical way to change who you are is to change what you do.", author: "James Clear", source: "Atomic Habits" },

  // Mark Manson
  { text: "Who you are is defined by what you're willing to struggle for.", author: "Mark Manson", source: "The Subtle Art of Not Giving a F*ck" },
  { text: "Action isn't just the effect of motivation; it's also the cause of it.", author: "Mark Manson", source: "The Subtle Art of Not Giving a F*ck" },
  { text: "Don't just sit there. Do something. The answers will follow.", author: "Mark Manson", source: "The Subtle Art of Not Giving a F*ck" },
  { text: "Happiness comes from solving problems.", author: "Mark Manson", source: "The Subtle Art of Not Giving a F*ck" },
  { text: "The more something threatens your identity, the more you will avoid it.", author: "Mark Manson", source: "The Subtle Art of Not Giving a F*ck" },
  { text: "Everything worthwhile in life is won through surmounting the associated negative experience.", author: "Mark Manson", source: "The Subtle Art of Not Giving a F*ck" },

  // Naval Ravikant
  { text: "Seek wealth, not money or status.", author: "Naval Ravikant" },
  { text: "Learn to sell. Learn to build. If you can do both, you will be unstoppable.", author: "Naval Ravikant" },
  { text: "Play long-term games with long-term people.", author: "Naval Ravikant" },
  { text: "Desire is a contract that you make with yourself to be unhappy until you get what you want.", author: "Naval Ravikant" },
  { text: "Specific knowledge is knowledge that you cannot be trained for.", author: "Naval Ravikant" },
  { text: "Escape competition through authenticity.", author: "Naval Ravikant" },
  { text: "Read what you love until you love to read.", author: "Naval Ravikant" },
  { text: "Earn with your mind, not your time.", author: "Naval Ravikant" },
  { text: "If you can't see yourself working with someone for life, don't work with them for a day.", author: "Naval Ravikant" },
  { text: "Arm yourself with specific knowledge, accountability, and leverage.", author: "Naval Ravikant" },
  { text: "Code and media are permissionless leverage.", author: "Naval Ravikant" },
  { text: "Impatience with actions, patience with results.", author: "Naval Ravikant" },
  { text: "All the returns in life, whether in wealth, relationships, or knowledge, come from compound interest.", author: "Naval Ravikant" },
  { text: "The fundamental delusion: there is something out there that will make me happy and fulfilled forever.", author: "Naval Ravikant" },
  { text: "Productize yourself.", author: "Naval Ravikant" },

  // Stoics
  { text: "What stands in the way becomes the way.", author: "Marcus Aurelius", source: "Meditations" },
  { text: "Waste no more time arguing about what a good man should be. Be one.", author: "Marcus Aurelius", source: "Meditations" },
  { text: "The happiness of your life depends upon the quality of your thoughts.", author: "Marcus Aurelius", source: "Meditations" },
  { text: "Very little is needed to make a happy life.", author: "Marcus Aurelius", source: "Meditations" },
  { text: "If it is not right, do not do it; if it is not true, do not say it.", author: "Marcus Aurelius", source: "Meditations" },
  { text: "You have power over your mind, not outside events. Realize this, and you will find strength.", author: "Marcus Aurelius", source: "Meditations" },
  { text: "We suffer more often in imagination than in reality.", author: "Seneca" },
  { text: "While we are postponing, life speeds by.", author: "Seneca", source: "Letters from a Stoic" },
  { text: "Difficulties strengthen the mind, as labor does the body.", author: "Seneca" },
  { text: "If a man knows not to which port he sails, no wind is favorable.", author: "Seneca", source: "Letters from a Stoic" },
  { text: "Begin at once to live, and count each separate day as a separate life.", author: "Seneca", source: "Letters from a Stoic" },
  { text: "No man is free who is not master of himself.", author: "Epictetus" },
  { text: "First say to yourself what you would be; and then do what you have to do.", author: "Epictetus", source: "Discourses" },
  { text: "Wealth consists not in having great possessions, but in having few wants.", author: "Epictetus" },
  { text: "It's not what happens to you, but how you react to it that matters.", author: "Epictetus" },
  { text: "Don't explain your philosophy. Embody it.", author: "Epictetus" },

  // Ancient philosophers and proverbs
  { text: "The unexamined life is not worth living.", author: "Socrates", source: "Plato, Apology" },
  { text: "The first and greatest victory is to conquer yourself.", author: "Plato" },
  { text: "No man ever steps in the same river twice.", author: "Heraclitus" },
  { text: "Pleasure in the job puts perfection in the work.", author: "Aristotle" },
  { text: "The journey of a thousand miles begins with one step.", author: "Lao Tzu", source: "Tao Te Ching" },
  { text: "Nature does not hurry, yet everything is accomplished.", author: "Lao Tzu" },
  { text: "He who conquers others is strong; he who conquers himself is mighty.", author: "Lao Tzu", source: "Tao Te Ching" },
  { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
  { text: "The man who moves a mountain begins by carrying away small stones.", author: "Confucius" },
  { text: "The best time to plant a tree was 20 years ago. The second best time is now.", author: "Chinese proverb" },
  { text: "Fall seven times, stand up eight.", author: "Japanese proverb" },

  // Later philosophers and writers
  { text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.", author: "Will Durant", source: "The Story of Philosophy" },
  { text: "He who has a why to live can bear almost any how.", author: "Friedrich Nietzsche" },
  { text: "That which does not kill us makes us stronger.", author: "Friedrich Nietzsche", source: "Twilight of the Idols" },
  { text: "Become who you are.", author: "Friedrich Nietzsche" },
  { text: "Life can only be understood backwards; but it must be lived forwards.", author: "Søren Kierkegaard" },
  { text: "One must imagine Sisyphus happy.", author: "Albert Camus", source: "The Myth of Sisyphus" },
  { text: "In the midst of winter, I found there was, within me, an invincible summer.", author: "Albert Camus" },
  { text: "Talent hits a target no one else can hit; genius hits a target no one else can see.", author: "Arthur Schopenhauer" },
  { text: "Knowing is not enough; we must apply. Willing is not enough; we must do.", author: "Johann Wolfgang von Goethe" },
  { text: "When we are no longer able to change a situation, we are challenged to change ourselves.", author: "Viktor Frankl", source: "Man's Search for Meaning" },
  { text: "Our life is frittered away by detail. Simplify, simplify.", author: "Henry David Thoreau", source: "Walden" },
  { text: "Finish each day and be done with it.", author: "Ralph Waldo Emerson" },
  { text: "Well done is better than well said.", author: "Benjamin Franklin" },
  { text: "Lost time is never found again.", author: "Benjamin Franklin" },
  { text: "Energy and persistence conquer all things.", author: "Benjamin Franklin" },
  { text: "Life is either a daring adventure or nothing.", author: "Helen Keller" },
  { text: "You must do the thing you think you cannot do.", author: "Eleanor Roosevelt" },
  { text: "We may encounter many defeats but we must not be defeated.", author: "Maya Angelou" },

  // Leaders, builders, athletes
  { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
  { text: "I have not failed. I've just found 10,000 ways that won't work.", author: "Thomas Edison" },
  { text: "Whether you think you can, or you think you can't, you're right.", author: "Henry Ford" },
  { text: "Faith is taking the first step even when you don't see the whole staircase.", author: "Martin Luther King Jr." },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { text: "Start where you are. Use what you have. Do what you can.", author: "Arthur Ashe" },
  { text: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" },
  { text: "You miss 100% of the shots you don't take.", author: "Wayne Gretzky" },
  { text: "I've failed over and over and over again in my life. And that is why I succeed.", author: "Michael Jordan" },
  { text: "Be water, my friend.", author: "Bruce Lee" },
  { text: "Stay hungry, stay foolish.", author: "Steve Jobs" },
  { text: "Your time is limited, so don't waste it living someone else's life.", author: "Steve Jobs" },
  { text: "Be so good they can't ignore you.", author: "Steve Martin" },
  { text: "Make something people want.", author: "Paul Graham" },
  { text: "Spend each day trying to be a little wiser than you were when you woke up.", author: "Charlie Munger" },
  { text: "The big money is not in the buying or selling, but in the waiting.", author: "Charlie Munger" },
  { text: "Someone's sitting in the shade today because someone planted a tree a long time ago.", author: "Warren Buffett" },

  // Motivators, speakers, and self-improvement authors
  { text: "Motivation is what gets you started. Habit is what keeps you going.", author: "Jim Rohn" },
  { text: "Discipline is the bridge between goals and accomplishment.", author: "Jim Rohn" },
  { text: "Either you run the day or the day runs you.", author: "Jim Rohn" },
  { text: "Take care of your body. It's the only place you have to live.", author: "Jim Rohn" },
  { text: "Where focus goes, energy flows.", author: "Tony Robbins" },
  { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
  { text: "Shoot for the moon. Even if you miss, you'll land among the stars.", author: "Les Brown" },
  { text: "Whatever the mind can conceive and believe, it can achieve.", author: "Napoleon Hill", source: "Think and Grow Rich" },
  { text: "Inaction breeds doubt and fear. Action breeds confidence and courage.", author: "Dale Carnegie" },
  { text: "We become what we think about.", author: "Earl Nightingale", source: "The Strangest Secret" },
  { text: "If you change the way you look at things, the things you look at change.", author: "Wayne Dyer" },
  { text: "Change is hard at first, messy in the middle and gorgeous at the end.", author: "Robin Sharma" },
  { text: "People don't buy what you do; they buy why you do it.", author: "Simon Sinek", source: "Start with Why" },
  { text: "Vulnerability is the birthplace of innovation, creativity and change.", author: "Brené Brown", source: "Daring Greatly" },
  { text: "Becoming is better than being.", author: "Carol Dweck", source: "Mindset" },
  { text: "Enthusiasm is common. Endurance is rare.", author: "Angela Duckworth", source: "Grit" },
  { text: "The obstacle is the way.", author: "Ryan Holiday", source: "The Obstacle Is the Way" },
  { text: "Ego is the enemy.", author: "Ryan Holiday", source: "Ego Is the Enemy" },
  { text: "Don't stop when you're tired. Stop when you're done.", author: "David Goggins" },
  { text: "Discipline equals freedom.", author: "Jocko Willink", source: "Discipline Equals Freedom" },
  { text: "Compare yourself to who you were yesterday, not to who someone else is today.", author: "Jordan Peterson", source: "12 Rules for Life" },
  { text: "Set your house in perfect order before you criticize the world.", author: "Jordan Peterson", source: "12 Rules for Life" },
  { text: "Realize deeply that the present moment is all you have.", author: "Eckhart Tolle", source: "The Power of Now" },
  { text: "Begin with the end in mind.", author: "Stephen R. Covey", source: "The 7 Habits of Highly Effective People" },
  { text: "Seek first to understand, then to be understood.", author: "Stephen R. Covey", source: "The 7 Habits of Highly Effective People" },
  { text: "The key is not to prioritize what's on your schedule, but to schedule your priorities.", author: "Stephen R. Covey" },
  { text: "If you don't prioritize your life, someone else will.", author: "Greg McKeown", source: "Essentialism" },
  { text: "Clarity about what matters provides clarity about what does not.", author: "Cal Newport", source: "Deep Work" },
  { text: "What we fear doing most is usually what we most need to do.", author: "Tim Ferriss" },
  { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
  { text: 'If you\'re not saying "HELL YEAH!" about something, say no.', author: "Derek Sivers" },
  { text: "The professional has learned that success, like happiness, comes as a by-product of work.", author: "Steven Pressfield", source: "The War of Art" },
];

/** Small seeded random generator (mulberry32): same seed, same sequence, on every device. */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A random order of all quotes for one round. Each day takes the author who is furthest
 * behind their fair share so far (random tie-breaks, random starting point per author),
 * so prolific authors are spaced out evenly, and never the same author twice in a row.
 */
function shuffledRound(round: number): Quote[] {
  const rand = seeded(round * 2654435761 + 12345);
  const n = QUOTES.length;
  const authors = new Map<string, { left: Quote[]; total: number; used: number; phase: number }>();
  for (const q of QUOTES) {
    const a = authors.get(q.author) ?? { left: [], total: 0, used: 0, phase: 0 };
    a.left.push(q);
    a.total++;
    authors.set(q.author, a);
  }
  for (const a of authors.values()) a.phase = rand() * (n / a.total); // where in the round they start

  const list: Quote[] = [];
  let prev = "";
  for (let day = 0; day < n; day++) {
    let best: string | null = null;
    let bestScore = -Infinity;
    for (const [name, a] of authors) {
      if (a.left.length === 0) continue;
      const score = (a.total * (day + a.phase)) / n - a.used + rand() * 0.01; // how far behind schedule
      if (name !== prev && score > bestScore) { best = name; bestScore = score; }
    }
    if (best === null) best = prev; // only the previous author has quotes left
    const a = authors.get(best)!;
    list.push(a.left.splice(Math.floor(rand() * a.left.length), 1)[0]!);
    a.used++;
    prev = best;
  }
  return list;
}

const rounds = new Map<number, Quote[]>();

/** The final order for a round: also avoids repeating the author from the end of the previous round. */
function roundOrder(round: number): Quote[] {
  const cached = rounds.get(round);
  if (cached) return cached;
  const list = shuffledRound(round);
  const prevLast = shuffledRound(round - 1).at(-1)!.author;
  if (list[0]!.author === prevLast) {
    // Swap the first quote with one in the middle (never the last, which the next round relies on).
    const ok = (k: number) =>
      list[k]!.author !== prevLast && list[k]!.author !== list[1]!.author &&
      list[0]!.author !== list[k - 1]!.author && list[0]!.author !== list[k + 1]!.author;
    for (let k = 2; k < list.length - 1; k++) {
      if (ok(k)) { [list[0], list[k]] = [list[k]!, list[0]!]; break; }
    }
  }
  rounds.set(round, list);
  return list;
}

/**
 * The quote for a given day: the same all day on every page, a new one each day.
 * Every quote shows once per round (in a shuffled order) before any repeats.
 */
export function quoteForDay(d: Date): Quote {
  const dayNumber = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  const n = QUOTES.length;
  return roundOrder(Math.floor(dayNumber / n))[dayNumber % n]!;
}
