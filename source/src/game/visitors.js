// People who are away from home today. A village has three to six people of its own, and most of them are at work behind a door; what fills its lane is whoever has come over the road (borough.js, `guests`). They are people of the other towns, which do not stand while the player is here, so nobody is ever in two places.
// Away from home they speak of the road, not of their own counter: ABROAD in place of SAY, PASSING in place of HAIL. Every line has to be true in any of the nine villages.
export const ABROAD = {
  piotr: { say: s => 'Ah, somebody who looks up! Wolny, glass and lifts. I have come to see a place that has neither. It is very restful.', opts: [
    { q: 'What does a man of glass do in a village?', a: 'I look at windows. Here they have four panes, and each of them shows a slightly different tree. At home I would send that back. Here I have been standing in front of it for an hour.' },
    { q: 'How was the road?', a: 'Flat. I kept feeling for the button.' },
    { q: 'Good day, Mr. Wolny.', a: 'Good day! Mind the step. There is only the one, and they are proud of it.', end: 1 }] },
  zadie: { say: s => s.g.env.cur.rain > .15 ? 'There! Rain! I said so on Tuesday, and they laughed. May I have that in writing from you?' : 'Do not mind me. I am measuring. Zadie Mensah, weather. I have come to see whether it does down here what I tell it to.', opts: [
    { q: 'And does it?', a: 'To the minute. That is what worries me. I get it wrong on purpose now and then, and the sky comes round to my opinion.' },
    { q: 'What will it be tomorrow?', a: 'The same as it was. I have looked it up, and then I looked up where I had looked it up, and it was my own handwriting.' },
    { q: 'Keep dry.', a: 'I have it under control. That is a figure of speech. I hope.', end: 1 }] },
  solberg: { say: s => 'Solberg. I hold four parts in a hundred of a city, and today I wanted to stand on something that I do not own. It is a curious feeling in the feet.', opts: [
    { q: 'Are you buying here?', a: 'I made an offer for a bench. They asked me whether I wished to sit down. I said no, I wish to own it. They said that it was the same thing, if one sat long enough.' },
    { q: 'Long way for a walk.', a: 'I had a carriage. I sent it back. Then I walked for an hour and found out that I have a left knee.' },
    { q: 'Enjoy the bench.', a: 'I intend to. Ten minutes at a time, so that it does not become an investment.', end: 1 }] },
  isaac: { say: s => 'Do not get up. Or do, if you were up. Old Isaac. I took boats down that river for forty years, and now I am going round to see what was behind the trees.', opts: [
    { q: 'And what was behind them?', a: 'This. All the time. I must have blown my whistle at these people twice a day, and they tell me that they set the clock by it. I never knew that I was a clock.' },
    { q: 'Do you miss the river?', a: 'I can hear it from here. Nobody else can, they say. I think that they have just stopped listening. It turns over at night, like somebody who cannot sleep.' },
    { q: 'Travel well, Isaac.', a: 'I do not travel. I drift, with an opinion.', end: 1 }] },
  tesfaye: { say: s => 'Smell that? They bake with the door shut here. A great mistake! Dawit Tesfaye, baker. I am on my holiday. I have been in three kitchens since breakfast.', opts: [
    { q: 'Is the bread good here?', a: 'It is honest. A little proud at the edges. I told them: more water, less fear. They wrote it on the wall.' },
    { q: 'Who bakes while you are here?', a: 'My oven. You think that I am joking. I left the dough, and I know that when I come back it will be bread. It always is. I used to think that somebody helped me. Now I do not ask, I leave out a plate.' },
    { q: 'Enjoy your holiday.', a: 'One more kitchen! Then I rest.', end: 1 }] },
  fairchild: { say: s => s.g.env.hour > 17 ? 'The light is going. I should be in front of a mirror by now. Say something, quickly, so that I have somebody to play to.' : 'You may look. I prefer it, in fact. Adela Fairchild. I am studying how people walk when nobody has paid to see it.', opts: [
    { q: 'And how do they walk?', a: 'Beautifully. That man over there has crossed this lane four times, and always with the same small pause. If I did that on a stage, they would say that it was too much.' },
    { q: 'Are you playing here?', a: 'For one night, to eleven people and a dog. The dog left before the end. He is the only one who has understood the piece.' },
    { q: 'Good evening, Miss Fairchild.', a: 'Good evening. Go off to the left, if you would. It looks better.', end: 1 }] },
  nair: { say: s => 'Good day. Arjun Nair, I teach. I have set my class to draw a map, and now I am walking about in it, to see whom I shall have to apologise to.', opts: [
    { q: 'Was the map right?', a: 'Far too right. One boy put in a well that I told him to rub out. I am standing beside it. He has never been out of the harbour.' },
    { q: 'What do you teach them?', a: 'To ask why. I had not considered that they would do it all day, and that I would begin to do it at night.' },
    { q: 'Good luck with the class.', a: 'Thank you. They are kind. They only laugh when it is deserved.', end: 1 }] },
  ferro: { say: s => 'Is there a piano in this place? No? Then I can breathe. Luca Ferro. I play every night of the week, and on my free day I go where there is none.', opts: [
    { q: 'You do not like to play?', a: 'I love it. But it has begun to play back. I put down my hands, and the next bar is there already, warm, like a chair that somebody has just got up from.' },
    { q: 'What do you do here, then?', a: 'I listen to a gate. That one. It is in F. It will drive me mad by the evening, and I shall go home happy.' },
    { q: 'I will not sing, then.', a: 'You are a good person. Go quietly.', end: 1 }] },
  begay: { say: s => 'You came on foot? I can tell. People who ride look at the ground later. Begay. I am bringing back a horse.', opts: [
    { q: 'Whose horse?', a: 'That is the thing. It knows the way here, it knows which door, and it knows where the bucket stands. And nobody here has ever owned it. So we are all standing about being polite to it.' },
    { q: 'How is the road?', a: 'Good for hooves. Bad for thinking. There is a stretch where you come to yourself on the far side of it, and you have not been anywhere else.' },
    { q: 'Ride well.', a: 'I let the horse do that. I only sit where it can see me.', end: 1 }] },
  novak: { say: s => 'A moment. Hold out your hand. Yes. Dust like everybody else\'s. Novak, assayer. I weigh things, and I came to weigh a few that are not mine.', opts: [
    { q: 'Found any gold?', a: 'None, thank God. Where there is none, people tell you what the weather was like. Where there is some, they ask you to keep your voice down.' },
    { q: 'What do you weigh, then?', a: 'Stones out of the road. Every one of them comes to a whole number. That is not how stones are. I have told nobody yet, so now there are two of us who have to sleep with it.' },
    { q: 'I shall be going.', a: 'A hundred and some pounds. Roughly. Good day.', end: 1 }] },
  okafor: { say: s => 'Benedict Okafor, cattle. Do not be alarmed by the coat, I am here as a private person. I have counted nothing since breakfast, and it shows.', opts: [
    { q: 'Buying stock?', a: 'Listening. In a town a man tells you what his cow is worth. In a village his neighbour does. It saves me a fifth.' },
    { q: 'How did you come over?', a: 'By the night road, with a lantern and a ledger. I do my best sums in the dark. Nobody interrupts, except that one owl, and it only ever asks who.' },
    { q: 'Good business, Mr. Okafor.', a: 'It is never good. It is always excellent. That is the trouble with it.', end: 1 }] },
  farrokh: { say: s => 'Stay there! The light is on your left side, and it will not come back. Daruwala. I am making a book of villages, and you are standing in the middle of page nine.', opts: [
    { q: 'What do you photograph here?', a: 'Doors. People do not hold still for me, but a door will wait. I have thirty now. When I lay them next to each other, it is the same hand that has planed them all.' },
    { q: 'Where is your camera?', a: 'In the cart, under a blanket. I do not fetch it until I have been bored by a place for at least two hours. Before that one only takes pictures of oneself.' },
    { q: 'I am off page nine now.', a: 'What a pity. You gave it scale.', end: 1 }] },
  lund: { say: s => s.g.player.health < .6 ? 'You are bleeding on a public road. I am here for a cow, but sit down, she can wait. She has better manners than you.' : 'Lund. I was sent for because of a cow that will not lie down. There is nothing the matter with her. She is waiting for somebody.', opts: [
    { q: 'Can you patch me up? ($2)', if: s => s.g.money >= 2 && s.g.player.health < .98, a: 'I have the needle out already. It is the large one. Think of something green.', do: s => { s.g.pay(-2); s.g.player.health = 1; } },
    { q: 'Waiting for whom?', a: 'If I knew that, I should charge for it. She stands with her head to the road, every evening, until the dust has settled. Then she sighs. I have written down: sighs.' },
    { q: 'Good day, doctor.', a: 'Good day. Walk on the soft side.', end: 1 }] },
  nayeli: { say: s => 'If you are looking for the herd, it is where I left it. If you are looking for me, I am not here. Nayeli. I have one day off in the month, and this is it.', opts: [
    { q: 'And what do you do with it?', a: 'I stand where nothing moves. Look at that wall. It is going nowhere. You cannot imagine how good that is for the eyes.' },
    { q: 'Did you ride far?', a: 'Half a day. I let her have her head, and she took me in a big circle and stopped here as if she had been paid for it.' },
    { q: 'Enjoy your day.', a: 'I have six hours left of it. I am going to spend two of them on an egg.', end: 1 }] },
  reyes: { say: s => 'Good boots. Who made them? No, do not tell me, I want to be angry on my own. Tomás Reyes, saddles. I am delivering one.', opts: [
    { q: 'Who is it for?', a: 'For a man who wrote me a beautiful letter, with the measures of his horse to the quarter inch. I am here, and the name is right, and the house is right, and he says that he has never learned to write.' },
    { q: 'Could you mend my belt?', a: 'With what? I have left my needles at home, so that for once my hands can be in my pockets. They do not like it in there.' },
    { q: 'Good day, Don Tomás.', a: 'Good day. Heel first, and the left one will last you another year.', end: 1 }] },
  cobb: { say: s => 'Sit down, sit down, it costs nothing. Wendell Cobb. I drove cattle through here when there was nothing but a stick in the ground. I have come to see how the stick is doing.', opts: [
    { q: 'And how is it doing?', a: 'They have built a whole village round it. Very nice. Nobody can tell me where the stick is, though, and I did not ride all this way for a village.' },
    { q: 'When was that?', a: 'The year of the big dust. Or the one after. There was a boy with us who sang. I can hear the tune. I have been trying to see his face since breakfast, and do you know, he looks like me.' },
    { q: 'Take care, Mr. Cobb.', a: 'I do. I have got nothing else to take.', end: 1 }] },
  baltasar: { say: s => 'Shh. Do you hear? No, now you have walked on it. Baltasar Reina, guitar. I go from village to village and collect the quiet ones. They are all different.', opts: [
    { q: 'What is this one like?', a: 'A little lower than ours. There is a hum at the bottom of it, as from a big animal that is being considerate. I have tuned to it. Everything else sounds wrong to me now.' },
    { q: 'Will you play?', a: 'In the evening, if somebody cries. I do not mean that they must. But one can usually find somebody who has been putting it off.' },
    { q: 'I shall walk softly.', a: 'You have a good step. Slightly after the beat. Keep it.', end: 1 }] },
  remedios: { say: s => 'Give me your hand. No, the other one, that one tells lies. Remedios Oliva. I am looking for a weed that grows only where nobody has asked for it.', opts: [
    { q: 'What is it good for?', a: 'For remembering. One boils it, and drinks it, and then one knows where one has left the key. I drank a whole pot of it once. I do not recommend it. I remembered a door.' },
    { q: 'I could do with something. ($1)', if: s => s.g.money >= 1 && s.g.player.health < .98, a: 'Chew this, and do not ask what it is. It is bitter, because it is working. Sweet things only keep you company.', do: s => { s.g.pay(-1); s.g.player.health = Math.min(1, s.g.player.health + .4); } },
    { q: 'I hope that you find it.', a: 'I shall. It is standing behind you. Do not turn round, it is shy.', end: 1 }] },
  octavio: { say: s => 'Octavio Bravo, silver. I sell nothing today. I am only walking round and looking at what people have hung about their necks.', opts: [
    { q: 'And what do they wear?', a: 'Small things, on old chains. I ask who gave it to them, and they say: my mother. I turn it over, and there is my mark on the back, and I am younger than their mothers.' },
    { q: 'Could you make me something?', a: 'I could. I would have to know what you are afraid of. It always comes out in the shape, so one may as well say it beforehand.' },
    { q: 'Good day, Don Octavio.', a: 'Good day. You are wearing nothing round your neck. That is a statement, too.', end: 1 }] },
  joaquin: { say: s => 'You have the face of somebody who has never been offered anything! Joaquín Salas. I make a drink, and I am looking for a place that is sad enough for it.', opts: [
    { q: 'Is this one sad enough?', a: 'It is at about four in the afternoon. In the mornings, no. In the mornings they whistle. I have noted it down: come back in November.' },
    { q: 'May I try it? ($1)', if: s => s.g.money >= 1, a: 'To your health! It goes down like a saint, and stands up again like a horse. Breathe out. Not at the lamp!', do: s => { s.g.pay(-1); s.g.player.water = Math.min(1, s.g.player.water + .15); } },
    { q: 'Another time.', a: 'There is always another time. I have built a whole trade on that.', end: 1 }] },
  ondine: { say: s => 'I do not work here, so do not ask me where anything is. Ondine Farr. I have my wages in my shoe, and until they are gone I am a lady.', opts: [
    { q: 'How long will they last?', a: 'I had a coffee. So, until about three o\'clock.' },
    { q: 'You came all that way for a coffee?', a: 'I came all that way so that somebody would put it down in front of me and go away again. You have no idea. At home I am the one who goes away again.' },
    { q: 'Good day, my lady.', a: 'You see? You see how easy it is?', end: 1 }] },
  tobit: { say: s => 'Hm? Oh. Tobit Quince. I grow things. I thought that I would have a look at what other people\'s ground is up to.', opts: [
    { q: 'And what is it up to?', a: 'The same as mine. I took up a handful behind that fence. Same colour, same grit, same small white root. I have a feeling that there is only one field, and that it gets moved about.' },
    { q: 'Good harvest this year?', a: 'It is standing there. It was standing there when I got up. I have given up asking who sows it, it only makes the turnips nervous.' },
    { q: 'I will let you look.', a: 'There is no hurry. It is not going anywhere. I hope.', end: 1 }] },
  abel: { say: s => 'Abel Long. I am looking at how they have hung that roof. Do not tell them, but it should not be up there.', opts: [
    { q: 'Is it dangerous?', a: 'It has no reason to hold. I have gone round it three times. There is a beam missing, just where I would have put the last one. And still there it is, like somebody who has not been told yet.' },
    { q: 'You build houses?', a: 'I built one, and it got longer. That happens, if one does not stop in time. I come to places like this to learn where to stop.' },
    { q: 'I will walk round it.', a: 'I would. But give it a nod. It is doing its best.', end: 1 }] },
  laszlo: { say: s => 'Please, not so loud. I have had a saw in my ear for nine years. Laszlo Feher. I have come here because somebody told me that it is quiet.', opts: [
    { q: 'Is it?', a: 'It is magnificent. I have heard a hen think. I have heard a shadow go round a post. I may have to lie down.' },
    { q: 'What do you do up there?', a: 'I file the teeth. Two hundred and eight of them, and in the morning they are blunt again. Nobody has sawn in the night. I have asked them all. They looked at me kindly, and that was the worst of it.' },
    { q: 'I shall whisper.', a: 'Thank you. Whisper it once more, it was nice.', end: 1 }] },
  bram: { say: s => 'Adair, wool. I do not see any, so this must be my holiday. What does one do on one? I have been standing here since ten.', opts: [
    { q: 'You could sit down.', a: 'I had thought of that. But if one sits down, somebody brings one something, and then one has to have an opinion of it. I have sheep to do my standing about for me. They make it look so easy.' },
    { q: 'How was the journey?', a: 'I was followed. A single sheep, at a distance of about fifty yards. When I stopped, it stopped. When I said something, it looked away. I believe that it thinks I am its holiday.' },
    { q: 'Good luck with it.', a: 'I shall give it until four. Then I shall buy something.', end: 1 }] },
  idris: { say: s => 'You have come out of the wind, and you have brought some of it with you. Idris. I walked here. I walk everywhere, it is the only way to be sure.', opts: [
    { q: 'Sure of what?', a: 'That there is something in between. Those who ride tell me: I got on, I got off. I ask them what was in the middle, and they look at me as if I had been rude.' },
    { q: 'And what is in the middle?', a: 'Mostly grass. But there is a place, half a day from here, where my own footprints were in front of me. I stepped into them. They fitted. I thought that it would be impolite to make new ones.' },
    { q: 'Walk well, Idris.', a: 'And you. Put your feet down as if the ground were asleep.', end: 1 }] },
  kofi: { say: s => 'Salt! No, do not run away, I have none with me. It is a habit, like taking off one\'s hat. Kofi Mensah. I am on the road because of my map.', opts: [
    { q: 'What is the matter with the map?', a: 'It ends. So I said to myself: Kofi, go and stand where it says that there is nothing. And I did, and there was this village, and a woman with a basket, who asked me whether I was lost. I said: madam, I am not, but you are.' },
    { q: 'Are you drawing it in?', a: 'With a pencil. I do not trust ink any more. Yesterday I drew a bridge, and this morning I came to it. I do not know which of us was first.' },
    { q: 'Good road, Mr. Mensah.', a: 'If you find an edge anywhere, do not lean on it. Send me a letter.', end: 1 }] },
  hume: { say: s => 'Castellan, furs. You need not look so grave, I am only passing through. Everybody is only passing through. I merely say it out loud.', opts: [
    { q: 'What brings you here?', a: 'A hat. I sold it in the spring to a gentleman with a cough. It came back to me by post, brushed, with a note: it fits, but it is not mine. I am going round asking who has a head like that.' },
    { q: 'Is trade good?', a: 'People buy for the winter. I ask them which one, and they laugh. Then they stop laughing and buy a second pair of gloves.' },
    { q: 'Pass through well.', a: 'One does one\'s best. Good day.', end: 1 }] },
  phila: { say: s => 'Oh, do hold still. Brown, with a little green at the rim. Lovely. Philippa Ashdown. I make eyes, so I do stare. I have stopped apologising for it, it took up the whole day.', opts: [
    { q: 'Eyes for whom?', a: 'For foxes and bears, mostly. Stuffed ones. But now and then there comes an order for a pair in a size that no animal has, and very well paid. They are to be blue. They are to look kind.' },
    { q: 'Have you seen good ones here?', a: 'Every pair. That is what I came to draw. Do you know how rare that is, a whole village without one dull eye in it? I ought to be delighted.' },
    { q: 'I shall close mine now.', a: 'What a waste. Good day!', end: 1 }] },
  rocco: { say: s => 'Salute! No mules today, I have brought only my feet. They complain more, but they do not kick. Rocco! From the top of the road, and very glad to be at the bottom of it.', opts: [
    { q: 'What are you doing down here?', a: 'I bring a cheese to a lady, and a letter to a gentleman, and then I bring the lady what the gentleman says about the cheese. It is the most beautiful trade in the world, and nobody pays me for it.' },
    { q: 'Who is with the mules?', a: 'They are with themselves! I told them: I am back tomorrow. They looked at each other. I think that they have plans.' },
    { q: 'Ciao, Rocco.', a: 'Ciao! Eat something! You are walking like a man who has not eaten!', end: 1 }] },
  wanda: { say: s => 'Would you move one step to the left? You are standing in my wind. Thank you. Kessler. I write down the weather, and today I am writing down somebody else\'s.', opts: [
    { q: 'How does it compare?', a: 'It is one hour behind ours. To the minute, and in the same order: sun, a small cloud, a gust, sun. I have brought my book from home, and I am reading it to them, and they think that I am a witch.' },
    { q: 'What do you need it for?', a: 'For nothing. That is what makes it clean. The day on which somebody needs it, I shall have to begin to lie.' },
    { q: 'I am out of your wind.', a: 'So you are. North-west, light, one person, leaving.', end: 1 }] },
  linus: { say: s => 'Do not look at the picture, it is not finished. Do not look at the village, either, it is not finished. Linus Marchetti. I paint lakes. There is none here. It is a great relief.', opts: [
    { q: 'Then what do you paint here?', a: 'The place where I would put one. Over there, behind the last house. Do you see how everything leans towards it? I asked an old man, and he said: yes, yes, it is a good lake, in the wet years.' },
    { q: 'May I see the picture?', a: 'I have only done the sky. It took me an afternoon, and then I looked up, and the sky had taken over two of my clouds. Word for word.' },
    { q: 'I shall leave you to it.', a: 'Walk along the lower edge, please. I need something small and dark there.', end: 1 }] },
};
/** in passing */
export const PASSING = {
  piotr: ['Not one lift. Wonderful.', 'Good day! Is that window always like that?'], zadie: ['A gust, and... now. Thank you.', 'You will want a coat at six.'], solberg: ['Good day. I am not buying.', 'How do people stand on this all day?'], isaac: ['Morning, captain. Everybody is a captain.', 'You walk like low water.'],
  tesfaye: ['Something is burning. No, it is only brown. Good!', 'Have you eaten? Here, smell my sleeve.'], fairchild: ['Do that again, with the shoulder.', 'Good day. You have missed the matinee.'], nair: ['Good day. Are you on my map?', 'Excuse me, is this north? It was, in class.'], ferro: ['No piano. I have looked everywhere. Bliss.', 'You hum. Flat, but with feeling.'],
  begay: ['Good ground, this. Somebody has looked after it.', 'Slowly. You frighten the flies.'], novak: ['Good day. You dropped some dust.', 'That stone is four pounds. Exactly. It is always exactly.'], okafor: ['Private person. I am a private person today.', 'Nice fence. What did it cost?'], farrokh: ['Oh, that is good. And now it is gone.', 'You have walked through my picture. It was better with you.'],
  lund: ['You favour the right leg. So does my mule.', 'Good day. I am here for the cow.'], nayeli: ['No dust. I keep wiping my face, and there is no dust.', 'Hey. You do not happen to have an egg?'], reyes: ['Heel first, friend. Heel first.', 'I can hear your belt from here.'], cobb: ['I knew this place when it was a stick.', 'Hello there. Have we met? I would remember. I think.'],
  baltasar: ['Listen. There it is again.', 'You are in three four today.'], remedios: ['You sleep badly. It is the left side.', 'Do not tread on that. It is tomorrow\'s soup.'], octavio: ['Good day. That is a good buckle. It was mine, once.', 'Silver goes dark when one is not looking. Like everything.'], joaquin: ['Good day! Are you sad? No? A pity.', 'It is not yet four. Patience.'],
  ondine: ['I am having a day off. Look at me. I am having it.', 'Somebody else is carrying that. Oh, it is beautiful.'], tobit: ['Same dirt. I knew it.', 'Good day. Your boots have come a long way.'], abel: ['How does that stay up?', 'Good joints. Whoever you are, good joints.'], laszlo: ['Do you hear that? Nothing! Nothing at all!', 'Softly, softly. It is asleep.'],
  bram: ['Is this a holiday? Am I doing it right?', 'Good day. You have not seen a sheep? One? Looking casual?'], idris: ['You came by the third way. It is the nice one.', 'Water first. Then the talking.'], kofi: ['My friend! You are on my map, just here.', 'A door, a dog, a well. I am putting it all in.'], hume: ['Only passing through.', 'Good day. What size is your head?'],
  phila: ['Hazel! Oh, lucky you.', 'Look at me. Now at the light. Thank you, that is all.'], rocco: ['Ciao, bella gente! Where is the soup?', 'So flat! How do you know which way is home?'], wanda: ['One person, going south. Noted.', 'In four minutes it will blow. You will see.'], linus: ['Stay! No. Too late. You were a good brown.', 'There ought to be water here. Do you not feel it?'],
};
/** who sets out today: n = the day, the same all day long; never two of one town, never anybody from here */
const dice = (a, b) => { let h = 2166136261; for (const c of `${a}/${b}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
export const travellers = (L, here, day, most) => { const from = new Set(), out = []; for (const n of L.filter(n => ABROAD[n.id]).map(n => [dice(day, here + n.id), n]).sort((a, b) => a[0] - b[0]).map(x => x[1])) { if (from.has(n.land.D.id)) continue; from.add(n.land.D.id); out.push(n); if (out.length >= most) break; } return out; };
/** when they come and go, each at a time of their own: up the road after breakfast, back down it in the evening */
export const visit = (id, day) => { const a = dice(id, day), b = dice(day, id); return [[6.6 + a * 2.6, 'stroll'], [12.6 + b, 'rest'], [13.6 + a, 'stroll'], [18.6 + b * 2.6, 'gate']]; };
