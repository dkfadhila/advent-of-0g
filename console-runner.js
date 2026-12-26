// Kai — Advent of 0G console runner
// HOW TO USE: open https://advent.0g.ai or https://pc.0g.ai in Chrome, press F12 (or Ctrl+Shift+J),
// go to the Console tab, paste this whole file, press Enter. If Chrome blocks pasting, type
//   allow pasting
// first, then paste again. You will be asked for your pc.0g.ai API key (label: advent-of-0g)
// via prompt() — the key is never stored, printed, or sent anywhere except router-api.0g.ai.
// It runs Door I, Door II, Door III + recall in order, then copies a JSON summary
// (transcripts + token usage) to your clipboard. Paste that summary back to Muse /
// save it as outputs so it can be committed and submitted. Estimated spend: well under $1
// (the API key itself also has a $1 credit limit).
(async () => {
  const KEY = prompt('Paste your pc.0g.ai API key (label: advent-of-0g). It is used only for these calls.');
  if (!KEY) { console.warn('No key entered — nothing was run.'); return; }
  const SYS = "You are Kai, Tirta's Christmas helper and creator copilot for AI video. You are warm, concise and practical. Remember Tirta's Christmas wish and help him plan cinematic and anime videos, hooks, shot lists, captions and creator-program entries. When Tirta says 'wish', recall his Christmas wish.";
  const LETTER = `Dear Kai, Merry Christmas! You are my Advent of 0G agent, and I am Tirta. Three things about me: (1) I am an AI video creator based in Singapore, making cinematic and anime videos with speed ramping and kinetic typography. (2) I come from web3 storytelling, I join creator partner programs, and I just won the AZ8 x Kling Silver Prize. (3) I am building vektriLO, still a prototype, and exploring AI agents with long-term memory. My Christmas wish: in 2027, land bigger brand collaborations and ship a product people actually use, without losing the fun of making weird, beautiful videos. Please remember this wish and today's date, 26 December 2026, because I will ask you about it again in a few days. — Tirta`;
  const Q = ["Hi Kai, help me plan a 15-second Christmas anime video for a creator program. Give me a hook.", "Good. Now give me a gift idea for a fellow AI video creator, under $20.", "Turn that hook into a 3-scene shot list with timing.", "Write a short English caption for posting it, with hashtags.", "Summarize our plan in three bullet points, and remind me what my Christmas wish was.", "Thanks Kai. Remember this plan for tomorrow."];
  const results = {}; const log = [];
  async function call(messages, max = 700) {
    let r;
    try {
      r = await fetch('https://router-api.0g.ai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + KEY.trim(), 'X-0G-Source-Id': 'advent-of-0g' },
        body: JSON.stringify({ model: '0gm-2.0', messages, max_tokens: max })
      });
    } catch (e) {
      throw new Error('Network/CORS error (' + e.message + '). This origin (' + location.origin + ') is not allowed to call router-api.0g.ai from the browser. Try the other 0g.ai tab (advent.0g.ai vs pc.0g.ai), or use the local path in RUN-LOCALLY.md. No further calls were made after this failure.');
    }
    const t = await r.text(); let j; try { j = JSON.parse(t); } catch (e) { throw new Error(r.status + ' ' + t.slice(0, 500)); }
    if (!r.ok) throw new Error(r.status + ' ' + t.slice(0, 500));
    return { at: new Date().toISOString(), id: j.id, model: j.model, usage: j.usage, content: j.choices[0].message.content };
  }
  function notes() {
    const topics = ['hook design','speed ramping','kinetic typography','anime shot composition','cinematic lighting','creator partner programs','brand collaboration pitches','vektriLO prototype notes','long-term memory agents','caption writing','sound design','color grading','storyboarding','prompt engineering for video models','community building','portfolio curation','festival and contest entries','workflow automation','thumbnail and cover frames','retention editing'];
    const acts = ['open on the strongest frame','cut on the beat','hold one quiet beat before the reveal','repeat the motif with a twist','end on a question the comments can answer','show the process, not only the result','keep one idea per shot','let typography carry the emotion','grade for skin tones first','write the caption before rendering'];
    let s = "# Kai's memory notes — Tirta, vektriLO and the AI video creator playbook\n\nTirta is an AI video creator based in Singapore making cinematic and anime videos with speed ramping and kinetic typography. He comes from web3 storytelling, joins creator partner programs, and won the AZ8 x Kling Silver Prize. He is building vektriLO, still a prototype, and exploring AI agents with long-term memory. His Christmas wish, made on 26 December 2026: in 2027, land bigger brand collaborations and ship a product people actually use, without losing the fun of making weird, beautiful videos. Kai is his Advent of 0G agent: a Christmas helper and creator copilot.\n\n";
    let ch = 0;
    while (s.length < 305000) {
      ch++; const t = topics[ch % topics.length], t2 = topics[(ch * 7 + 3) % topics.length];
      s += `## Chapter ${ch}: ${t} (playbook entry ${ch})\n\n`;
      for (let sec = 1; sec <= 6; sec++) {
        const a = acts[(ch + sec) % acts.length], a2 = acts[(ch * 3 + sec * 2) % acts.length];
        s += `### ${ch}.${sec} ${t} — practice note ${sec}\nIn chapter ${ch} section ${sec}, Tirta's rule for ${t} is to ${a}, then check the result against ${t2}. A fifteen second video has no room for decoration that does not move the story, so every frame in entry ${ch}.${sec} must earn its place: the first second promises, the middle seconds escalate, and the final second pays off or loops. When planning ${t}, write the intention in one sentence, sketch three frames, and only then prompt the model. Keep references for character, palette and typography in one folder per project so Kai can recall them later. Measure success by saves, shares and thoughtful comments rather than raw views, and log what worked in vektriLO so the next brief starts smarter. For brand work, translate ${t} into the client's language: audience, feeling, deliverable, deadline. For personal work, protect the weird idea: ${a2}, even if the algorithm prefers safe. Review the edit muted, then review it with eyes closed listening to rhythm alone. Archive prompts, seeds, settings and the final caption together, because a creator's memory is a production asset. This note ${ch}.${sec} connects ${t} with ${t2} and with Tirta's 2027 wish for bigger collaborations and a shipped product.\n\n`;
      }
    }
    return s;
  }
  try {
    console.log('Door I: sending the letter to Kai...');
    const r1 = await call([{ role: 'system', content: SYS }, { role: 'user', content: LETTER }]);
    results.door1 = { letter: LETTER, ...r1 };
    log.push({ role: 'user', content: LETTER }, { role: 'assistant', content: r1.content });
    console.log('Door I done. Usage:', r1.usage);
    console.log('Door II: 6-message chat...');
    let hist = [{ role: 'system', content: SYS }]; results.door2 = [];
    for (const q of Q) {
      hist.push({ role: 'user', content: q });
      const r = await call(hist);
      hist.push({ role: 'assistant', content: r.content });
      results.door2.push({ question: q, ...r });
      log.push({ role: 'user', content: q }, { role: 'assistant', content: r.content });
      console.log('  answered:', q.slice(0, 50), r.usage);
    }
    console.log('Door III: building the memory save...');
    const doc = notes(); const msgs = [...log]; let parts = 0;
    for (let i = 0; i < doc.length; i += 16000) {
      parts++;
      msgs.push({ role: 'user', content: `Part ${parts} of my notes:\n\n` + doc.slice(i, i + 16000) });
      msgs.push({ role: 'assistant', content: 'Noted.' });
    }
    msgs.push({ role: 'user', content: 'That is all of my notes for now. Thank you for keeping them.' });
    const est = Math.round(msgs.reduce((n, m) => n + m.content.length, 0) / 4);
    console.log(`Door III: ${parts} parts, ~${est} estimated tokens (must be over 65,536), sending one multi-turn call...`);
    const r3 = await call(msgs, 512);
    results.door3 = { parts, estimatedTokens: est, notesChars: doc.length, ...r3 };
    console.log('Door III done. Usage:', r3.usage);
    const rec = await call([{ role: 'user', content: 'What was my Christmas wish, and what am I building?' }], 512);
    results.recall = { question: 'What was my Christmas wish, and what am I building?', ...rec };
    console.log('Recall answer:', rec.content);
  } catch (e) {
    results.error = String(e && e.message || e);
    console.error('STOPPED:', results.error);
    console.log('Partial results so far are in the summary below.');
  }
  const summary = JSON.stringify(results, null, 2);
  window.KAI_RESULTS = results;
  console.log('===== KAI RESULTS (copy everything between the markers) =====');
  console.log(summary);
  console.log('===== END KAI RESULTS =====');
  try { await navigator.clipboard.writeText(summary); console.log('Summary copied to clipboard — paste it back to Muse.'); }
  catch (e) { console.log('Clipboard copy failed; copy the summary above manually, or run: copy(JSON.stringify(KAI_RESULTS, null, 2))'); }
})();
