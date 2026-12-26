# Run Kai locally (Advent of 0G Doors I–III)

Fallback path because router-api.0g.ai blocks browser calls from github.io (CORS).
Everything below runs on your own PC. Estimated spend: well under $1 of the $2 credit
(the API key also has a $1 credit limit). Golden Stamp cutoff: Doors I–III stamped
before 27 Dec 2026, 13:00 WIB.

## 1. Setup (once)

Requires Node 22+.

```bash
git clone https://github.com/0gfoundation/advent-of-0g-starter
cd advent-of-0g-starter
npm install
cp .env.example .env
```

Edit `.env` and set your key (the one labelled `advent-of-0g` at
https://pc.0g.ai/dashboard/api-keys — it was copied to your clipboard when created;
if you lost it, reveal/regenerate it there). Never commit `.env`.

```
ZG_API_KEY=<paste key here>
```

Edit `agent.config.json`: set the agent name to `Kai` and keep
`"sourceId": "advent-of-0g"` exactly as is — that header is how doors get stamped.
Suggested system prompt:

> You are Kai, Tirta's Christmas helper and creator copilot for AI video. You are warm,
> concise and practical. Remember Tirta's Christmas wish and help him plan cinematic
> and anime videos, hooks, shot lists, captions and creator-program entries.

## 2. Door I — The Mailroom

Run `npm run chat` and send this letter as the first message:

> Dear Kai, Merry Christmas! You are my Advent of 0G agent, and I am Tirta. Three things about me: (1) I am an AI video creator based in Singapore, making cinematic and anime videos with speed ramping and kinetic typography. (2) I come from web3 storytelling, I join creator partner programs, and I just won the AZ8 x Kling Silver Prize. (3) I am building vektriLO, still a prototype, and exploring AI agents with long-term memory. My Christmas wish: in 2027, land bigger brand collaborations and ship a product people actually use, without losing the fun of making weird, beautiful videos. Please remember this wish and today's date, 26 December 2026, because I will ask you about it again in a few days. — Tirta

Keep `data/log.jsonl` — Door III saves it.

## 3. Door II — The Toy Factory

Make `src/chat.ts` yours (the Kai system prompt above counts; add a small feature if
 you like, e.g. a `wish` command). Then run `npm run chat` again and have a real
conversation of at least 5 messages, e.g.:

1. Hi Kai, help me plan a 15-second Christmas anime video for a creator program. Give me a hook.
2. Good. Now give me a gift idea for a fellow AI video creator, under $20.
3. Turn that hook into a 3-scene shot list with timing.
4. Write a short English caption for posting it, with hashtags.
5. Summarize our plan in three bullet points, and remind me what my Christmas wish was.
6. Thanks Kai. Remember this plan for tomorrow.

## 4. Door III — The Library

One multi-turn call over 65,536 tokens. Either save your own long notes:

```bash
npm run save -- --with notes.md
```

or use the bundled sample stories:

```bash
npm run save -- --with samples/a-christmas-carol.txt samples/the-cricket-on-the-hearth.txt
```

Confirm the prompt when it shows the estimated tokens/cost. Then ask Kai:
`What was my Christmas wish, and what am I building?` (via `npm run chat` or
`npm run ask` if available) and keep the answer as recall proof.

## 5. Send back for commit + submit

Send Muse / paste back (no API key anywhere):

- Door I: Kai's reply to the letter (+ timestamp/usage if shown)
- Door II: the full chat transcript
- Door III: the save output (tokens used, cost, `data/saves.jsonl` line) and the recall answer
- Your final balance from https://pc.0g.ai/dashboard/overview

Those get committed to https://github.com/dkfadhila/advent-of-0g as
`outputs/door-1-mailroom.md`, `outputs/door-2-toy-factory.md`,
`outputs/door-3-library.md`, and submitted at https://advent.0g.ai
(Door I agent name: Kai; Door III opt-in for the Golden Stamp).
