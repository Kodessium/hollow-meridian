// Nine favours, one from every village to another: a rope, a loaf, a saw that whispers. Who carries them all has been round the whole land. ASK: what somebody wants taken, and what they say when it has arrived; GIVE: what the other one says to it. The words are read by tools/voice/lines.mjs too.
import { SAY } from './settlers.js'; import { JOBS } from './story.js';
export const CARRY = { q: 'Can I carry anything for you?' };
export const ASK = {
  marit: { id: 'rope', to: 'joost', pay: 14, title: 'A Rope for the Miller', t: 'Take the rope to Mulder, the miller in Long Acre', done: 'The mill is quiet now. He has not noticed.',
    a: 'You could, if you are going inland. This rope is for Mulder, the miller in Long Acre. His old one sings, and he is the only one who cannot hear it. Do not let him pay you in flour.',
    back: { q: 'Mulder has his rope.', a: 'Good. Then it is his knot now, and no longer mine.' } },
  liesl: { id: 'loaf', to: 'clemency', pay: 12, title: 'Still Warm', t: 'Take the loaf to Clemency Ashby in Dry Orchard', done: 'It was still warm. Nobody asks how.',
    a: 'There is a loaf going to Clemency Ashby, in Dry Orchard. It has to arrive warm, so do not dawdle. It always does arrive warm. I have never understood it, and I have stopped asking.',
    back: { q: 'Clemency has her loaf.', a: 'And was it warm? You see. Do not tell me how far you walked.' } },
  harlan: { id: 'wood', to: 'isla', pay: 30, title: 'The Nineteenth Tree', t: 'Take the apple wood to Isla in Farrow', done: 'The wheel is turning, and it smells of blossom.',
    a: 'You might take this wood to Isla, up in Farrow. Apple, from the nineteenth tree. She wants it for her wheel. Tell her that it is not dead. It is only helping out.',
    back: { q: 'Isla has your apple wood.', a: 'Then one of us is turning again. Thank you. I shall tell the tree.' } },
  rhona: { id: 'blanket', to: 'mette', pay: 16, title: 'The Thirteenth Sheep', t: 'Take the blanket to Mette, at the bathhouse in Elk Hollow', done: 'There were only ever twelve.',
    a: 'Take this blanket to Mette, at the bathhouse in Elk Hollow. It is off the thirteenth sheep, the one that nobody counted, so nobody can miss it.',
    back: { q: 'The blanket is in Elk Hollow.', a: 'Good. And if anybody asks, there were twelve.' } },
  tuva: { id: 'berries', to: 'anatole', pay: 34, title: 'Berries, Upright', t: 'Take the jar of berries to Anatole, the cook in Pine Ledger', done: 'There will be sauce. There will also be singing.',
    a: 'There is a jar of red berries for Anatole, the cook in Pine Ledger. Carry it upright, and softly. He told me that he would sing for it, so do not stay for that.',
    back: { q: 'Anatole has his berries.', a: 'Did he sing? I am sorry. I ought to have warned you twice.' } },
  laszlo: { id: 'saw', to: 'florin', pay: 30, title: 'A Saw That Whispers', t: 'Take the little saw to Florin, the carver in Highgate', done: 'One could cut a shadow with it.',
    a: 'You go up to Highgate? Then please, this little saw, for Florin, the carver. It has the finest teeth that I have ever made. It does not scream. It whispers.',
    back: { q: 'Florin has his saw.', a: 'And? Did it whisper? Good. Then there is one honest tool in this world.' } },
  agathe: { id: 'cheese', to: 'yusuf', pay: 40, title: 'A Cheese Sees the Desert', t: 'Take the cheese to Yusuf at the Three Wells', done: 'It did not sweat. It has character.',
    a: 'This wheel goes to Yusuf, at the Three Wells. A cheese should see the desert once in its life. Do not lay it in the sun, do not lay it on its side, and do not talk to it about milk.',
    back: { q: 'Your cheese has reached the desert.', a: 'Did it sweat? No. I knew that it had character.' } },
  parveen: { id: 'jar', to: 'maud', pay: 20, title: 'Nine Quarts of Nothing', t: 'Take the jar to Maud in Lastwater', done: 'It knows how to wait.',
    a: 'This jar is for Maud, in Lastwater. It holds nine quarts, and it sweats, so it stays cool. She will tell you that she has nothing to put in it. Tell her that it knows how to wait.',
    back: { q: 'Maud has her jar.', a: 'Good. Then there is one more thing in that town that is ready.' } },
  linus: { id: 'hook', to: 'ketil', pay: 26, title: 'One Water', t: 'Take the hook to Ketil at Stillwater Landing', done: 'It is all one water. Somebody only took the lid off.',
    a: 'You are going to the Landing? There are fish there. Would you take this to Ketil? It is a hook. I found it at the bottom of our lake, when it still had a bottom, and not only a floor.',
    back: { q: 'Ketil has the hook.', a: 'Then it is back in the water. I felt it. Something pulled.' } },
};
export const GIVE = {
  joost: { q: 'A rope, from Marit at the Landing.', a: 'SOAP? Oh. Rope! Ah, that is a good one, feel that. Tell her that the mill will be quiet from now on. I shall not notice, but the neighbours will.' },
  clemency: { q: 'A loaf, from Liesl. It is still warm.', a: 'So it is. She must think that I am feeding a whole harvest. Well, I shall lay two plates, and we shall see who comes.' },
  isla: { q: 'Apple wood, from Harlan.', a: 'Give it here. Oh, it still smells of blossom, and that orchard has not flowered since I had teeth. It will run beautifully. Listen, child, it is humming already.' },
  mette: { q: 'A blanket, from Rhona in Farrow.', a: 'Look at that. People come out of my door the colour of ham, and they all ask the same thing: is there a blanket? For eleven years I have said no. Now I shall have to think of something else to say.' },
  anatole: { q: 'Berries, from Tuva in Elk Hollow.', a: 'Ah! You are an angel with dirty boots. Tonight there will be sauce, and nobody at my table knows what they have done to deserve it. Sit! No? Then let me at least sing you out.' },
  florin: { q: 'A saw, from Laszlo in Pine Ledger.', a: 'So fine. One could cut a shadow with it. I shall begin with something small, and listen to what it wants to be. Thank you. You carried it with the teeth toward yourself. That was kind.' },
  yusuf: { q: 'A cheese, from Agathe in Highgate.', a: 'From the snow to the sand, and on your back! We shall cut it when the sun is down, and the first piece is for the one who carried it. That is the law here. I have just made it.' },
  maud: { q: 'A jar, from Parveen. She says that it knows how to wait.', a: 'Does she. Well, put it there by the edge, where it can see down. I shall let it down tonight, and if it comes up wet, I shall believe the whole lot of you.' },
  ketil: { q: 'A hook, from Linus in Lastwater.', a: 'That is one of mine. I lost it here, off the second boat, the year of the ice. And it turns up over there. Hm. Then it is all one water, and somebody has only taken the lid off.' },
};
const home = (g, id) => { const n = g.npc(id), L = n.host ?? n.land; return [L.at.x, L.at.z]; }, all = Object.values(ASK), key = k => 'fv_' + k, far = f => all.filter(k => f[key(k.id)] >= 2).length;
/* 1 on the way, 2 arrived, 3 and the sender knows it */
for (const [from, K] of Object.entries(ASK)) { const A = SAY[from], B = SAY[K.to], k = key(K.id); if (!A || !B) continue;
  A.opts.unshift({ q: CARRY.q, if: s => !s.f[k], a: K.a, do: s => { s.f[k] = 1; s.g.missions.start(k); if (!s.g.missions.has('round')) s.g.missions.start('round', true); s.g.missions.track = k; } }, { q: K.back.q, if: s => s.f[k] === 2, a: K.back.a, do: s => { s.f[k] = 3; } });
  B.opts.unshift({ q: GIVE[K.to].q, if: s => s.f[k] === 1, a: GIVE[K.to].a, do: s => { s.f[k] = 2; } });
  JOBS[k] = { title: K.title, kind: 'Errand', steps: [{ t: K.t, at: g => home(g, K.to), ok: g => g.story.f[k] >= 2 }], pay: K.pay, done: K.done }; }
JOBS.round = { title: 'The Long Round', kind: 'Errand', steps: [{ t: g => `Carry something for each of the nine villages: ${far(g.story.f)} of ${all.length}`, hint: 'Somebody in every village has a thing that belongs in another one.', ok: g => far(g.story.f) >= all.length }], pay: 150, done: 'Nine villages, and each of them has something from another.' };
