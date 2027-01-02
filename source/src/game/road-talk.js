// What people say whom one meets between two places (game/road.js). They are the travellers of visitors.js, on their way: every line has to be true on any road of the country, by day, to somebody on foot as well as on horseback.
export const ONROAD = {
  piotr: { say: s => 'One foot, and then the other one. No button. I have been walking since breakfast, and I have not once gone up.', opts: [
    { q: 'Where are you going?', a: 'Down the road. It seems to be the only direction they have out here. At home we have two.' },
    { q: 'Mind how you go.', a: 'I shall. There is nobody out here to mind it for me.', end: 1 }] },
  zadie: { say: s => 'Stand there a moment. No, there. You are throwing the only shade for half a mile, and I am measuring it.', opts: [
    { q: 'Will it rain?', a: 'At ten past, if I say so. I have stopped saying so. One gets tired of being obeyed.' },
    { q: 'I shall take my shade with me.', a: 'Walk slowly, then. I am still writing.', end: 1 }] },
  solberg: { say: s => 'This road belongs to nobody. I have asked. It makes one walk quite differently.', opts: [
    { q: 'Would you buy it?', a: 'And where would I put it? I would have to wish everybody a good journey, for nothing.' },
    { q: 'Good journey, then. For nothing.', a: 'You see? It works already.', end: 1 }] },
  isaac: { say: s => 'A road is a river for people who cannot swim. You are on the right bank of it, captain.', opts: [
    { q: 'How far is it to the next place?', a: 'One pipe. Two, if you listen to the birds.' },
    { q: 'Fair winds, Isaac.', a: 'There are none on a road. That is the one thing wrong with it.', end: 1 }] },
  tesfaye: { say: s => 'I am carrying a loaf to a friend. It was two loaves when I set out.', opts: [
    { q: 'What happened to the other one?', a: 'It was warm, and the road was long. One should not ask a baker such things.' },
    { q: 'I hope the second one gets there.', a: 'So do I. I have given it a good talking to.', end: 1 }] },
  fairchild: { say: s => 'An entrance! At last. I have been walking toward nobody for an hour, and I was beginning to lose my line.', opts: [
    { q: 'What are you doing out here?', a: 'Projecting. There is no back wall, so one never knows whether one has been heard.' },
    { q: 'I heard you.', a: 'Darling. Then it was not for nothing.', end: 1 }] },
  nair: { say: s => 'Excuse me. On my map this road bends here. It does not bend here. One of us is going to be corrected.', opts: [
    { q: 'What if the map is right?', a: 'Then we are both standing in a field, and I should have to fail myself.' },
    { q: 'I hope you get there.', a: 'I shall get somewhere. That is geography.', end: 1 }] },
  ferro: { say: s => 'Hush. Do you hear it? Gravel, in two four. I have been walking in three, and it hurts my hip.', opts: [
    { q: 'Can you not simply walk?', a: 'Can you simply listen? You see. Everybody has something.' },
    { q: 'I shall walk in two four, then.', a: 'Thank you. You cannot know what that means to a hip.', end: 1 }] },
  begay: { say: s => 'Walk on the side where the grass is. The road remembers wheels. The grass remembers you.', opts: [
    { q: 'Who has been through here?', a: 'Two horses, a cart with a bad wheel, and a child who was skipping. This morning. And yesterday morning.' },
    { q: 'Walk well.', a: 'You too. Slowly. It is all still going to be there.', end: 1 }] },
  novak: { say: s => 'Forty-one thousand and six. Forty-one thousand and seven. Steps. Wait, now I have lost it. No. Seven.', opts: [
    { q: 'Why do you count them?', a: 'Because yesterday it was the same number. I should like it to be one more. Only once.' },
    { q: 'Take a small step. Then it is one more.', a: 'I had not thought of that. That is cheating. I am going to do it.', end: 1 }] },
  okafor: { say: s => 'Whatever it is, I have not seen it. I am on foot, I am on my own, and these boots are quite new.', opts: [
    { q: 'Is the road safe?', a: 'It was when I set out. I have been on it ever since, so I take no credit.' },
    { q: 'Good luck with the boots.', a: 'They are winning.', end: 1 }] },
  farrokh: { say: s => 'Do not move. The dust behind you has exactly the right gold in it. There, now it is only dust. Thank you. It was lovely.', opts: [
    { q: 'Do you paint on the road?', a: 'I look on the road. One only paints when one has stopped looking.' },
    { q: 'I shall raise some more on my way.', a: 'Against the light, please!', end: 1 }] },
  lund: { say: s => 'There is a cow with a cough about two miles on. I do not know the cow. I know the cough.', opts: [
    { q: 'You walk all that way for a cow?', a: 'She would do it for me. More slowly.' },
    { q: 'I hope she gets well.', a: 'She will. They always do, by the morning.', end: 1 }] },
  nayeli: { say: s => 'You came the long way. I can see it on your hat. There is a shorter one, but it is full of people like me.', opts: [
    { q: 'What is wrong with people like you?', a: 'We talk. You will have noticed.' },
    { q: 'See you on the road.', a: 'You will not. You will see my dust.', end: 1 }] },
  reyes: { say: s => 'Listen to those heels of yours. The left one is going. There are four miles in it, and after that you will think of me.', opts: [
    { q: 'Can you mend it here?', a: 'With what? With talk? Come to my shop, and bring the foot.' },
    { q: 'I shall walk on the other one.', a: 'They all say that. And then I have two to mend.', end: 1 }] },
  cobb: { say: s => 'I helped to lay this road. It was over there, then. I like it better here.', opts: [
    { q: 'They moved a whole road?', a: 'Nobody moved it. One morning it was here, and everybody had always walked on it.' },
    { q: 'Take care, old man.', a: 'I do. It is the road that is careless.', end: 1 }] },
  baltasar: { say: s => 'You walk in three four! Has nobody told you? Come, a few steps. There is nobody looking but the crows.', opts: [
    { q: 'I do not dance.', a: 'You were dancing when you came. You had only forgotten to enjoy it.' },
    { q: 'Another time.', a: 'There is no other time! There is only this one, over and over. Good day, good day.', end: 1 }] },
  remedios: { say: s => 'I am picking what grows where the wheels do not go. You there, stand still. You are standing on a headache.', opts: [
    { q: 'On a headache?', a: 'On what takes it away. It comes to the same thing, if you stand on it long enough.' },
    { q: 'I shall leave you to it.', a: 'Go round the yellow ones. They bite back.', end: 1 }] },
  octavio: { say: s => 'Nothing to sell, nothing to buy. I only look at what people drop. A road is an honest shop.', opts: [
    { q: 'What have you found today?', a: 'A button, half a letter, and a horseshoe that somebody is going to miss in about a mile.' },
    { q: 'What does the letter say?', a: 'The half that I have says yes. I have been worried about the other half all day.', end: 1 }] },
  joaquin: { say: s => 'Halt! A face! Do you know how long I have been rhyming with fence posts?', opts: [
    { q: 'What rhymes with a fence post?', a: 'Grief, mostly. It is all in how one says it.' },
    { q: 'Good rhymes to you.', a: 'May your road be long and your creditors short!', end: 1 }] },
  ondine: { say: s => 'I am walking somewhere with nothing in my hands. I keep looking down to see what I have forgotten.', opts: [
    { q: 'What do you usually carry?', a: 'Other people\'s dinners. You cannot think how heavy nothing is, after that.' },
    { q: 'You will get used to it.', a: 'I hope not. I should have to stop enjoying it.', end: 1 }] },
  tobit: { say: s => 'The same dirt as at home. I took some from there, and some from here, and I have mixed them. Now I do not know which is which.', opts: [
    { q: 'Does it matter?', a: 'Not to the potatoes. I had hoped that it would.' },
    { q: 'I hope it grows.', a: 'It will. Everything here does, by the morning.', end: 1 }] },
  abel: { say: s => 'A good road. It has a little crown in the middle, so that the water runs off. Somebody thought about that. I should like to shake his hand.', opts: [
    { q: 'You look at roads?', a: 'I look at anything that has been put together well. It is how I say my prayers.' },
    { q: 'I shall walk on it with care.', a: 'No need. It was made for you. That is the whole beauty of it.', end: 1 }] },
  laszlo: { say: s => 'Softly, if you please. I have walked all this way to be where nobody is sawing anything.', opts: [
    { q: 'And is it quiet enough?', a: 'It was. There is a cricket. I am giving him until noon.' },
    { q: 'I shall go on tiptoe.', a: 'You are a good person. I said so to the cricket.', end: 1 }] },
  bram: { say: s => 'I have lost a sheep, or I am a day too early. Both have happened.', opts: [
    { q: 'What does it look like?', a: 'Like a sheep that is pleased with itself. You would know it. You would want to have a word with it.' },
    { q: 'I shall keep an eye open.', a: 'Keep both open. She is clever.', end: 1 }] },
  idris: { say: s => 'Three ways lead here, and you took this one. Good. The other two are for people in a hurry.', opts: [
    { q: 'And where do they lead?', a: 'Here. Only one does not see it so well.' },
    { q: 'I shall remember that.', a: 'The road will. It is better at it than we are.', end: 1 }] },
  kofi: { say: s => 'Wait, wait, wait. You are standing where I have no drawing yet. What do you call this place?', opts: [
    { q: 'It has no name.', a: 'Then I write: here I met somebody. It is a good name. I have used it eleven times.' },
    { q: 'Put me in with a hat.', a: 'You are in. You are this dot. It is a very good dot.', end: 1 }] },
  hume: { say: s => 'You are dressed for yesterday, my friend. I say so as a furrier, and as somebody who has seen tomorrow.', opts: [
    { q: 'What comes tomorrow?', a: 'The same as today. That is why I sell so few hats.' },
    { q: 'I shall wrap up warm.', a: 'Do. And if you meet anything with a good coat, tell it that I asked after it.', end: 1 }] },
  phila: { say: s => 'Look at me. Now at the road. Now at me again. You see badly at dusk, and you have told nobody.', opts: [
    { q: 'How can you tell?', a: 'You looked at the road twice. People who see well trust it.' },
    { q: 'I shall be careful at dusk.', a: 'Do. And come and see me. I have a pair in hazel that would suit you.', end: 1 }] },
  rocco: { say: s => 'Is it far? No, do not tell me. If it is far, say that it is near. If it is near, say nothing, and let me be happy.', opts: [
    { q: 'It is near.', a: 'Ah! A liar, and what manners! I thank you.' },
    { q: 'Courage!', a: 'Courage I have. What I need is a bench.', end: 1 }] },
  wanda: { say: s => 'One traveller, in good order. I write down who passes. It is not for anybody. It only calms me.', opts: [
    { q: 'How many have passed today?', a: 'You. And before you, you. I shall have to look into that.' },
    { q: 'Write that I was polite.', a: 'I have. I have also written down the hour, in case you change.', end: 1 }] },
  linus: { say: s => 'Do you feel it? Under the road. Somebody has laid it right over the top of water.', opts: [
    { q: 'What is down there?', a: 'A river that has not been told yet.' },
    { q: 'I shall tread lightly.', a: 'Tread as you like. It is asleep. I only wanted somebody else to know.', end: 1 }] },
};
/** in passing */
export const HAIL = { piotr: ['So much sky, and no roof on it!'],
  zadie: ['Wind from the west. As ordered.'],
  solberg: ['Good day. Keep to your half.'],
  isaac: ['Ahoy there, captain!'],
  tesfaye: ['Warm bread coming through!'],
  fairchild: ['You come on very well. Do it again.'],
  nair: ['One mile, or near it. I have counted.'],
  ferro: ['Left, right, and rest.'],
  begay: ['I heard you a while ago.'],
  novak: ['Seven hundred and twelve. Good day. Thirteen.'],
  okafor: ['How much farther? No, do not tell me.'],
  farrokh: ['Walk on! It is better when you move.'],
  lund: ['You want to rest that leg.'],
  nayeli: ['Hey there! Seen any strays?'],
  reyes: ['Long stride. That costs leather.'],
  cobb: ['This used to be farther.'],
  baltasar: ['And one, two, three, and one!'],
  remedios: ['Mind the little blue ones.'],
  octavio: ['You have dropped nothing. What a pity.'],
  joaquin: ['A traveller! That is two syllables too many.'],
  ondine: ['Table for one, in the shade? I am joking.'],
  tobit: ['Good walking ground, this.'],
  abel: ['No nails in it. I have looked.'],
  laszlo: ['Softly, softly.'],
  bram: ['You have not got a sheep on you? No.'],
  idris: ['Drink before you are thirsty.'],
  kofi: ['Stay there! I am drawing. Thank you!'],
  hume: ['Cold at the corners, this road.'],
  phila: ['Eyes on the road, dear. Lovely ones.'],
  rocco: ['My feet! They have written to my mother.'],
  wanda: ['Dust at noon. None to speak of. Good day.'],
  linus: ['Not here. A little farther on. Not there either.'] };
export const CRY = { gun: ['Shots! Off the road!', 'Who is shooting at whom?'], hit: ['What have I done to you? I was only walking!'], down: ['Somebody is lying on the road!'], rain: ['No roof for a mile, and now this.', 'It is only water. I keep telling my hat.'], snow: ['Snow! And I can no longer see where the road stops.'], night: ['Late for the road. For both of us.'] };
/** what some of them have with them, far from any shop: bread, water, a bandage, cartridges that somebody has dropped */
export const WARES = {
  tesfaye: { q: 'I would buy the loaf. ($1)', if: s => s.g.money >= 1, a: 'Then I have nothing left to carry, and he has nothing left to eat. Done! You look as if you needed it more.', do: s => { const p = s.g.player; s.g.pay(-1); p.health = Math.min(1, p.health + .4); } },
  kofi: { q: 'Have you any water to spare?', if: s => (s.g.can ?? 3) < 5 || s.g.player.water < .8, a: 'Always. Who draws maps knows where there is none. Hold it still. There, full to the brim.', do: s => { s.g.can = 5; s.g.player.water = 1; } },
  idris: { q: 'May I fill my canteen?', if: s => (s.g.can ?? 3) < 5 || s.g.player.water < .8, a: 'You ask late, but you ask. Drink first, then fill it. The other way round one only carries one\'s thirst about.', do: s => { s.g.can = 5; s.g.player.water = 1; } },
  lund: { q: 'Would you look at this wound?', if: s => s.g.player.health < .9, a: 'Hold still. I do this to horses, and they complain less. So. Walk on it, and do not tell anybody that you were treated as a mule.', do: s => { s.g.player.health = 1; } },
  remedios: { q: 'I do have a headache.', a: 'I know. Chew this, and do not ask what it is called. Bitter? Good. It will be bitter until sundown, and then you will have forgotten both.', do: s => { const p = s.g.player; p.stamina = 1; p.health = Math.min(1, p.health + .25); } },
  octavio: { q: 'Any cartridges among it? ($3)', if: s => s.g.money >= 3 && !!s.g.player.bag, a: 'Nine. I picked them up one by one, all in the same place. I have not asked myself why.', do: s => { s.g.pay(-3); s.g.player.bag.pistol = (s.g.player.bag.pistol ?? 0) + 9; } },
};
for (const k in WARES) ONROAD[k].opts.splice(1, 0, WARES[k]);
