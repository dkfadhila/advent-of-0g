// Kai - Advent of 0G Doors I-III, run server-side by GitHub Actions.
// The API key is read only from the ZG_API_KEY environment variable and is never printed.
import { mkdir, writeFile } from 'node:fs/promises';

const KEY = (process.env.ZG_API_KEY || '').trim();
if (!KEY) { console.error('ZG_API_KEY is not set'); process.exit(1); }
const MODEL = '0gm-2.0';
const SYS = "You are Kai, Tirta's Christmas helper and creator copilot for AI video. You are warm, concise and practical. Remember Tirta's Christmas wish and help him plan cinematic and anime videos, hooks, shot lists, captions and creator-program entries. When Tirta says 'wish', recall his Christmas wish.";
const LETTER = 'Dear Kai, Merry Christmas! You are my Advent of 0G agent, and I am Tirta. Three things about me: (1) I am an AI video creator based in Singapore, making cinematic and anime videos with speed ramping and kinetic typography. (2) I come from web3 storytelling, I join creator partner programs, and I just won the AZ8 x Kling Silver Prize. (3) I am building vektriLO, still a prototype, and exploring AI agents with long-term memory. My Christmas wish: in 2027, land bigger brand collaborations and ship a product people actually use, without losing the fun of making weird, beautiful videos. Please remember this wish and today\'s date, 26 December 2026, because I will ask you about it again in a few days. \u2014 Tirta';
const QUESTIONS = [
  'Hi Kai, help me plan a 15-second Christmas anime video for a creator program. Give me a hook.',
  'Good. Now give me a gift idea for a fellow AI video creator, under $20.',
  'Turn that hook into a 3-scene shot list with timing.',
  'Write a short English caption for posting it, with hashtags.',
  'Summarize our plan in three bullet points, and remind me what my Christmas wish was.',
  'Thanks Kai. Remember this plan for tomorrow.'
];

async function call(messages, maxTokens = 2500) {
  const at = new Date().toISOString();
  let res;
  try {
    res = await fetch('https://router-api.0g.ai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + KEY, 'X-0G-Source-Id': 'advent-of-0g' },
      body: JSON.stringify({ model: MODEL, messages, max_tokens: maxTokens })
    });
  } catch (e) { throw new Error('Network error calling router-api.0g.ai: ' + e.message); }
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { throw new Error('API error ' + res.status + ': ' + text.slice(0, 500)); }
  if (!res.ok) throw new Error('API error ' + res.status + ': ' + JSON.stringify(json).slice(0, 500));
  const content = json.choices && json.choices[0] && json.choices[0].message && json.choices[0].message.content;
  if (typeof content !== 'string') throw new Error('API returned no message content: ' + JSON.stringify(json).slice(0, 500));
  return { at, id: json.id || '', model: json.model || MODEL, usage: json.usage || {}, content };
}

function usageLine(u) {
  return 'prompt_tokens: ' + (u.prompt_tokens ?? 'n/a') + ' | completion_tokens: ' + (u.completion_tokens ?? 'n/a') + ' | total_tokens: ' + (u.total_tokens ?? 'n/a');
}
function header(title, r) {
  return '# ' + title + '\n\n- Agent: Kai\n- Model: ' + r.model + ' (requested ' + MODEL + ')\n- Timestamp (UTC): ' + r.at + '\n- Usage: ' + usageLine(r.usage) + (r.id ? '\n- Response ID: ' + r.id : '') + '\n\n';
}

function notes() {
  const topics = ['hook design','speed ramping','kinetic typography','anime shot composition','cinematic lighting','creator partner programs','brand collaboration pitches','vektriLO prototype notes','long-term memory agents','caption writing','sound design','color grading','storyboarding','prompt engineering for video models','community building','portfolio curation','festival and contest entries','workflow automation','thumbnail and cover frames','retention editing'];
  const acts = ['open on the strongest frame','cut on the beat','hold one quiet beat before the reveal','repeat the motif with a twist','end on a question the comments can answer','show the process, not only the result','keep one idea per shot','let typography carry the emotion','grade for skin tones first','write the caption before rendering'];
  let s = "# Kai's memory notes - Tirta, vektriLO and the AI video creator playbook\n\nTirta is an AI video creator based in Singapore making cinematic and anime videos with speed ramping and kinetic typography. He comes from web3 storytelling, joins creator partner programs, and won the AZ8 x Kling Silver Prize. He is building vektriLO, still a prototype, and exploring AI agents with long-term memory. His Christmas wish, made on 26 December 2026: in 2027, land bigger brand collaborations and ship a product people actually use, without losing the fun of making weird, beautiful videos. Kai is his Advent of 0G agent: a Christmas helper and creator copilot.\n\n";
  let ch = 0;
  while (s.length < 960000) {
    ch++;
    const t = topics[ch % topics.length], t2 = topics[(ch * 7 + 3) % topics.length];
    s += '## Chapter ' + ch + ': ' + t + ' (playbook entry ' + ch + ')\n\n';
    for (let sec = 1; sec <= 6; sec++) {
      const a = acts[(ch + sec) % acts.length], a2 = acts[(ch * 3 + sec * 2) % acts.length];
      s += '### ' + ch + '.' + sec + ' ' + t + ' - practice note ' + sec + '\n\nIn chapter ' + ch + ' section ' + sec + ", Tirta's rule for " + t + ' is to ' + a + ', then check the result against ' + t2 + '. A fifteen second video has no room for decoration that does not move the story, so every frame in entry ' + ch + '.' + sec + ' must earn its place: the first second promises, the middle seconds escalate, and the final second pays off or loops. When planning ' + t + ', write the intention in one sentence, sketch three frames, and only then prompt the model. Keep references for character, palette and typography in one folder per project so Kai can recall them later. Measure success by saves, shares and thoughtful comments rather than raw views, and log what worked in vektriLO so the next brief starts smarter. For brand work, translate ' + t + " into the client's language: audience, feeling, deliverable, deadline. For personal work, protect the weird idea: " + a2 + ", even if the algorithm prefers safe. Review the edit muted, then review it with eyes closed listening to rhythm alone. Archive prompts, seeds, settings and the final caption together, because a creator's memory is a production asset. This note " + ch + '.' + sec + ' connects ' + t + ' with ' + t2 + " and with Tirta's 2027 wish for bigger collaborations and a shipped product.\n\n";
    }
  }
  return s;
}

async function main() {
  await mkdir('outputs', { recursive: true });
  const log = [];
  console.log('Door I: sending the wish letter to Kai...');
  const r1 = await call([{ role: 'system', content: SYS }, { role: 'user', content: LETTER }]);
  log.push({ role: 'user', content: LETTER }, { role: 'assistant', content: r1.content });
  await writeFile('outputs/door-1-mailroom.md', header('Door I - The Mailroom: a Christmas wish for Kai', r1) + '## Tirta\n\n' + LETTER + '\n\n## Kai\n\n' + r1.content + '\n');
  console.log('Door I done. ' + usageLine(r1.usage));
  console.log('Door II: custom Kai chat, ' + QUESTIONS.length + ' messages...');
  const history = [{ role: 'system', content: SYS }];
  let md2 = '# Door II - The Toy Factory: chatting with Kai\n\n- Agent: Kai\n- System prompt: ' + SYS + '\n';
  for (const q of QUESTIONS) {
    history.push({ role: 'user', content: q });
    const r = await call(history);
    history.push({ role: 'assistant', content: r.content });
    log.push({ role: 'user', content: q }, { role: 'assistant', content: r.content });
    md2 += '\n## Tirta\n\n' + q + '\n\n## Kai\n\n' + r.content + '\n\n- Timestamp (UTC): ' + r.at + '\n- Model: ' + r.model + '\n- Usage: ' + usageLine(r.usage) + (r.id ? '\n- Response ID: ' + r.id : '') + '\n';
    await writeFile('outputs/door-2-toy-factory.md', md2);
    console.log('Door II message done. ' + usageLine(r.usage));
  }
  console.log('Door III: building long-context memory notes...');
  const doc = notes();
  const msgs = [{ role: 'system', content: SYS }, ...log];
  let parts = 0;
  for (let i = 0; i < doc.length; i += 16000) {
    parts++;
    msgs.push({ role: 'user', content: 'Part ' + parts + ' of my notes:\n\n' + doc.slice(i, i + 16000) });
    msgs.push({ role: 'assistant', content: 'Noted.' });
  }
  const closing = 'That is all of my notes for now. Thank you for keeping them. Please remember my Christmas wish, what I am building, and our plan.';
  msgs.push({ role: 'user', content: closing });
  const est = Math.round(msgs.reduce((n, m) => n + m.content.length, 0) / 4);
  console.log('Door III: ' + parts + ' parts, ' + doc.length + ' note characters, ~' + est + ' estimated prompt tokens, sending...');
  const r3 = await call(msgs, 4096);
  console.log('Door III done. ' + usageLine(r3.usage));
  console.log('Recall: asking Kai what the wish was...');
  const recallQ = 'What was my Christmas wish, and what am I building?';
  const rec = await call([{ role: 'system', content: SYS }, ...log, { role: 'user', content: recallQ }], 2500);
  console.log('Recall done. ' + usageLine(rec.usage));
  const md3 = header("Door III - The Library: Kai's long-term memory", r3)
    + "- Notes saved: Kai's memory - Tirta's Christmas wish, creator playbook and project notes (" + doc.length + ' characters in ' + parts + ' parts of ~16,000 characters, plus the Door I-II log)\n'
    + '- Estimated prompt tokens: ~' + est + '\n\n'
    + '## What was sent\n\nOne multi-turn call: the Door I wish letter and Door II chat log first, then ' + parts + ' user messages ("Part n of my notes:") each answered "Noted.", closing with:\n\n> ' + closing + '\n\n'
    + '## Kai\n\n' + r3.content + '\n\n'
    + '## Recall check\n\n- Timestamp (UTC): ' + rec.at + '\n- Model: ' + rec.model + '\n- Usage: ' + usageLine(rec.usage) + (rec.id ? '\n- Response ID: ' + rec.id : '') + '\n\n### Tirta\n\n' + recallQ + '\n\n### Kai\n\n' + rec.content + '\n';
  await writeFile('outputs/door-3-library.md', md3);
  console.log('All doors done. Outputs written to outputs/.');
}

main().catch((e) => { console.error('FAILED: ' + e.message); process.exit(1); });
