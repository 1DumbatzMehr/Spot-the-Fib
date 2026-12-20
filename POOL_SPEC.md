# Pool spec (for writing a fact pool)

Output: ONE valid JSON file. A JSON array of exactly 100 round objects. No comments, no trailing commas.

Each round:
{"d":"easy","s":["fact A","fact B","fact C"],"lie":1,"n":"short true correction, max 15 words"}

- d: "easy" (40 rounds), "medium" (35 rounds), "hard" (25 rounds).
- s: exactly 3 statements. Two are TRUE, one is FALSE. Each statement is one sentence, max 20 words.
- lie: index 0, 1 or 2 of the false statement. Spread the lie position evenly (about a third each). Do not always use the same slot.
- n: the true version of the false statement.
- Facts can be from all over the world. Some can be funny (a humorous tone is welcome, about 1 in 4).
- English only. Safe for work: no sex, no gore, no politics of today, nothing that insults a group.
- ACCURACY IS THE TOP RULE. Use only facts you are sure about and that any source can confirm. The false statement must be clearly false (not "disputed" or "depends"). No facts that change over time (no "current" records, populations, leaders).
- Easy: most people could guess it. Medium: needs some general knowledge. Hard: surprising, expert-level but still verifiable.
- Make the false statement believable: a twisted version of a real fact (change a number, place, name or animal), not an absurd one.
- No repeated topics inside the file. No two rounds about the same fact.
- Write the file in several chunks if needed, then validate: run a short PowerShell or Python check that the file parses, has 100 rounds, the right d counts, and every lie is 0, 1 or 2. Fix any error. Then reply with one line: "done, N rounds".
