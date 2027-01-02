// Who lives in High Terrace, what they do all day, and every word they say. They are people, not Regulars: nobody winds them up at midnight. How they get about is in city.js.
import { bus } from '../core/bus.js';
// Schedule rows: [hour, place, activity?]; place = markId@part:index, 'stroll', 'home:<tower>' (behind a door until later) or 'at:<building>/<floor>:x,z,yaw' in the frame of that building ('city': the whole rock; floor 'v': the stop in the valley).
const N = (id, name, role, day, o = {}) => ({ id, body: id, name, role, loop: 'HIGH TERRACE', day, zone: 'terrace', human: 1, ...o });
export const FOLK = [
  N('teodor', 'Teodor Lind', 'Architect of High Terrace', [[6.5, 'stroll'], [8, 'seat@terrace-helix:5'], [12.2, 'seat@terrace-cafe:9'], [13.4, 'at:city/0:40.5,3.9,-1.9'], [14.4, 'stroll'], [16.6, 'seat@terrace-helix:12'], [18.4, 'seat@terrace-north:9'], [22.4, 'home:crystal']]),
  N('imani', 'Imani Sesay', 'Keeper of The Edge', [[5.8, 'at:cafe/0:.5,-.35,3.14', 'serve'], [15.2, 'seat@terrace-garden:0'], [16, 'at:cafe/0:.5,-.35,3.14', 'serve'], [18.8, 'stroll'], [20, 'barstool@terrace-north:0'], [22.6, 'home:vase']]),
  N('kaia', 'Kaia Rautio', 'Gardener', [[6, 'at:garden/0:2.4,-3.6,1.57', 'tend'], [8.2, 'at:garden/0:-2.4,-3.6,-1.57', 'tend'], [9.6, 'at:city/0:28.5,5.85,0', 'tend'], [11, 'at:city/0:52,-5.85,3.14', 'tend'], [12.4, 'seat@terrace-cafe:0'], [13.3, 'at:garden/0:0,-3.75,3.14', 'tend'], [16.6, 'at:city/0:28.5,-5.85,3.14', 'tend'], [18, 'seat@terrace-green:0'], [19.4, 'seat@terrace-south:4'], [21.4, 'home:wave4']]),
  N('devika', 'Devika Rao', 'Librarian', [[7.6, 'at:helix/1:.4,-5.7,3.14', 'shelve'], [9, 'seat@terrace-helix:8'], [12.8, 'seat@terrace-south:6'], [13.8, 'at:helix/1:-2.31,-5.16,3.56', 'shelve'], [15, 'seat@terrace-helix:8'], [18.2, 'seat@terrace-garden:1'], [19.6, 'seat@terrace-north:3'], [21.6, 'home:sail']]),
  N('yuna', 'Yuna Seo', 'Greeter at the glass lift', [[6.8, 'at:city/0:63.3,1.2,1.75'], [11.6, 'seat@terrace-cafe:13'], [12.4, 'at:city/0:63.3,1.2,1.75'], [15.6, 'at:city/v:73.3,1.7,1.4'], [17.4, 'at:city/0:63.3,1.2,1.75'], [20, 'stroll'], [21.8, 'home:wave2']]),
  N('leander', 'Leander Cruz', 'Bar on the skyway', [[.8, 'home:bullet'], [10.5, 'stroll'], [12.6, 'seat@terrace-cafe:4'], [14, 'seat@terrace-green:6'], [15.4, 'at:north/8:6.1,.4,-1.57', 'serve']]),
  N('solberg', 'Henrik Solberg', 'Shareholder, four parts in a hundred', [[8.4, 'seat@terrace-north:0'], [9.6, 'stroll'], [10.8, 'seat@terrace-green:4'], [12.6, 'seat@terrace-cafe:2'], [14, 'seat@terrace-north:2'], [16, 'at:city/0:66.7,11,1.57'], [17.2, 'seat@terrace-green:3'], [19, 'seat@terrace-north:8'], [21.2, 'home:spire']], { gait: 'walkStrollK' }),
  N('haddad', 'Omar Haddad', 'Investor', [[7.8, 'seat@terrace-south:0'], [9.4, 'seat@terrace-south:5'], [11.4, 'at:city/8:-13.1,0,1.57'], [12.8, 'seat@terrace-cafe:14'], [14.2, 'seat@terrace-south:3'], [16, 'stroll'], [18, 'barstool@terrace-north:1'], [22.8, 'home:bullet']]),
  N('margaux', 'Margaux Delorme', 'Resident since the first winter', [[8.8, 'seat@terrace-garden:0'], [10.4, 'seat@terrace-cafe:11'], [12, 'seat@terrace-helix:11'], [14.4, 'stroll'], [15.5, 'at:city/0:61.1,-8,1.57'], [17, 'seat@terrace-helix:14'], [18.6, 'seat@terrace-green:5'], [20, 'seat@terrace-south:9'], [22, 'home:vase']]),
  N('piotr', 'Piotr Wolny', 'Glass and lifts', [[5.6, 'at:city/0:65.7,-1.1,2.4', 'check'], [7.4, 'seat@terrace-cafe:6'], [8.2, 'at:helix/0:1.05,2.5,3.14', 'check'], [9.6, 'at:north/n:1.05,2.5,3.14', 'check'], [11, 'at:south/1:1.05,2.5,3.14', 'check'], [12.2, 'seat@terrace-cafe:5'], [13.2, 'at:city/v:71.6,-1.4,-2.2', 'check'], [15.2, 'at:south/n:1.05,2.5,3.14', 'check'], [17, 'seat@terrace-south:10'], [18.4, 'barstool@terrace-north:2'], [21.6, 'home:wave3']]),
  N('zadie', 'Zadie Mensah', 'Weather, incoming', [[7.2, 'seat@terrace-cafe:3'], [8.3, 'at:helix/n:-3,-5.9,3.14', 'check'], [10, 'seat@terrace-helix:3'], [12, 'seat@terrace-cafe:12'], [13.2, 'at:north/n:-5,0,-1.57', 'check'], [15, 'stroll'], [17, 'seat@terrace-garden:1'], [18.1, 'seat@terrace-green:7'], [19.8, 'home:wave1']]),
  N('milo', 'Milo Mensah', 'Twelve, and not allowed on the edge', [[7.4, 'seat@terrace-cafe:7'], [8.4, 'stroll'], [10, 'seat@terrace-helix:4'], [11.2, 'at:city/0:65.4,12.2,1.2'], [12, 'seat@terrace-cafe:15'], [13, 'stroll'], [16.4, 'at:garden/0:.2,3.2,3.14'], [17.4, 'stroll'], [19.6, 'home:wave1']], { gait: 'walkChild' })];
/** how somebody walks, and the ways they like to stand: as in npc.js */
export const GAITS = { teodor: ['walkHandsBack', 'idleBack', 'idleE'], imani: ['walkElated', 'idleHips', 'idleE'], kaia: ['walk', 'idleHips', 'idleFold'], devika: ['walkCalm', 'idleE', 'idleFold'], yuna: ['walkLady', 'idleE', 'idleBack'], leander: ['walkPocket', 'idleE', 'idlePocket'], solberg: ['walkStrollK', 'idleOld', 'idleBack'], haddad: ['walkGrand', 'idlePocket', 'idleProud'], margaux: ['walkLady', 'idleE', 'idleBack'], piotr: ['walkHeavyset', 'idleHips', 'idleHeavy'], zadie: ['walkBrisk', 'idleFold', 'idleHips'], milo: ['walkChild', 'idleE', 'idleBack'] };
/** what they do with a quiet minute (errands.js) */
export const QUIET = { teodor: ['shelf', 'call'], imani: ['shelf', 'shelf', 'call'], kaia: ['shelf', 'call'], devika: ['shelf', 'shelf', 'call'], yuna: ['shelf', 'call'], leander: ['shelf', 'shelf', 'call'], solberg: ['call'], haddad: ['shelf', 'call'], margaux: ['call'], piotr: ['shelf', 'shelf', 'call'], zadie: ['shelf', 'call'], milo: ['shelf', 'call'] };
export const SAY = {
  teodor: { say: s => s.g.env.hour > 19 ? 'Look at it now, with the lamps lit. This is what I drew. The daytime is only what they built.' : 'Mind the third step. It is not loose. I only ever remember it too late, and I drew it.', opts: [
    { q: 'You built all this?', a: 'I drew it. Other people built it, and the wind has been correcting us both ever since.' },
    { q: 'Why glass?', a: 'So that nobody up here could pretend not to see the valley. It did not work. They bought curtains.' },
    { q: 'What is under the rock?', a: 'Foundations. Also something that hums, and a bill for electricity that I was told not to ask about twice.' },
    { q: 'I will walk on.', a: 'Keep to the inside of the ring. The view is on the outside, but so is the wind.', end: 1 }] },
  imani: { say: s => s.g.env.hour < 11 ? 'Morning. The coffee is real. Up here that counts as a view of its own.' : 'Sit anywhere. Every table has a long way down.', opts: [
    { q: 'A cup of coffee. ($1)', if: s => s.g.money >= 1, a: 'There. Mind the saucer. It has been over the edge once, and it is not proud of it.', do: s => { s.g.pay(-1); s.g.player.water = Math.min(1, s.g.player.water + .6); bus.emit('glass', s.g.player.pos); } },
    { q: 'Do you ever go down there?', a: 'Once. A woman in a saloon poured me a drink and asked after my mother. I had not told her I have one. I came back up.' },
    { q: 'Who comes here?', a: 'Everybody, by the second week. The first week they look at the valley. After that they look for somebody to talk to.' },
    { q: 'Not today, thank you.', a: 'Then lean on something that is not the railing.', end: 1 }] },
  kaia: { say: 'Do not lean on the fern. It is the only thing up here that is not insured.', opts: [
    { q: 'How does a garden live on a rock?', a: 'It rains in the dome at four every morning, for eleven minutes. Nobody has complained. The ferns cannot, and nobody else is up.' },
    { q: 'Do you miss real weather?', a: 'That, out there, is real weather. I stand in the door and hate it, as my grandmother did. It is wonderful.' },
    { q: 'What do you grow?', a: 'Whatever dies everywhere else. I have a cottonwood that thinks it is beside a river. I have not had the heart to tell it.' },
    { q: 'I will leave you to it.', a: 'Shut the door behind you. The desert is always trying to get in.', end: 1 }] },
  devika: { say: 'You may speak. It is a library, not a chapel. You would be surprised how few can tell.', opts: [
    { q: 'Are those real books?', a: 'Paper, glue and thread. People come up to smell them, and now and then one of them reads.' },
    { q: 'Is there anything about the valley?', a: 'A great deal, and all of it in the future tense. Somebody wrote down what would happen on Tuesday, and then it did. I have shelved it under fiction.' },
    { q: 'What should I read?', a: 'Something with a wrong ending. It will do you good, after down there.' },
    { q: 'Thank you.', a: 'Back on the shelf where you found it. The book, I mean. You may stand where you like.', end: 1 }] },
  yuna: { say: s => s.n.pos.y < 300 ? 'Going up? It is the only way to go. I have looked.' : 'Welcome to High Terrace. Please mind the gap, the drop, and the gentlemen by the window.', opts: [
    { q: 'What is there to see?', a: 'The ring walk is up the stairs. Coffee is on the edge, books are in the blue tower, and between the twins there is a bar that does not touch the ground. The roofs are open.' },
    { q: 'How fast does this lift go?', a: 'Six metres a second, for two hundred and eighteen metres. I can hold my breath the whole way. I have been asked to stop doing that with guests in it.' },
    { q: 'Do you like it here?', a: 'I send my mother a picture of the sky every evening. She says it looks painted. I had not noticed, until she said it.' },
    { q: 'Good day.', a: 'And to you. If your ears hurt, swallow.', end: 1 }] },
  leander: { say: 'What will it be? Everything is the best you have ever had. It is in my contract that I say so.', opts: [
    { q: 'Something strong. ($2)', if: s => s.g.money >= 2, a: 'There. It is called a Short Fall. I named it before I had looked out of the window.', do: s => { s.g.pay(-2); bus.emit('glass', s.g.player.pos); } },
    { q: 'It is a long way up for a bar.', a: 'People tell the truth at about this height. A little higher, and they go quiet. I work on the right floor.' },
    { q: 'What do they talk about up here?', a: 'The valley. Which of them they met, and what it said to them. Nobody ever says he, or she. They say it. I have started noticing.' },
    { q: 'Nothing for me.', a: 'Then stand there and be interesting. It is a slow evening.', end: 1 }] },
  solberg: { say: s => s.m.met ? 'You again. Good. At my age one likes to see a thing twice, to be sure of it.' : 'I am eighty-four, and I own four parts in a hundred of that train.', opts: [
    { q: 'You own the valley?', a: 'A corner of it. On paper I own a church, half a mine, and a man called Hollis. I went down to meet him once. He sold me a ticket. He was very kind about it.' },
    { q: 'Does it pay?', a: 'It did, for thirty years. Now I look at it from up here and count what it costs. There is no column for that.' },
    { q: 'Do you regret anything?', a: 'One thing. At the very first meeting somebody asked whether they would mind. And I said: who?' },
    { q: 'Good day, sir.', a: 'It generally is. They see to that.', end: 1 }] },
  haddad: { say: 'Are you selling, buying, or lost? I can help you with two of them.', opts: [
    { q: 'What do you do here?', a: 'I decide whether there will be a second valley. Rain, perhaps. Monks. The drawings are very pretty.' },
    { q: 'Is one not enough?', a: 'One is a place. Two is a business.' },
    { q: 'Have you met anybody down there?', a: 'A blacksmith. I asked him what he would do with a million dollars. He thought about it for a long time, and then he asked me what was wrong with his anvil.' },
    { q: 'Only lost.', a: 'Ah. That one is free.', end: 1 }] },
  margaux: { say: s => s.g.env.hour > 15 && s.g.env.hour < 17 ? 'Hush a moment. No. It is only the wind.' : 'Do not get up. Oh, you were not sitting. Then do not sit on my account.', opts: [
    { q: 'Have you lived here long?', a: 'Since the glass still had stickers on it. I came for a weekend, after a funeral. It has been a very long weekend.' },
    { q: 'What do you look at from the railing?', a: 'There is a woman down there who plays the piano from half past three. One cannot hear it from here. On Thursdays I go down, and stand outside the door.', opts: [{ q: 'You could go in.', a: 'And be introduced again? She has met me forty times. It is the loveliest thing in the world, and I cannot bear it.' }, { q: 'I will not tell anybody.', a: 'You may. Nobody here would understand it, and nobody there would remember it.' }] },
    { q: 'Good day, madam.', a: 'You have manners. You must be from below.', end: 1 }] },
  piotr: { say: 'Do not press two buttons at once. It can take it. I am not sure that I can.', opts: [
    { q: 'Is the lift safe?', a: 'Four ropes, and any one of them would hold it. The glass would hold a horse. We tried it with sandbags. The horse would not sign.' },
    { q: 'How is all this glass kept clean?', a: 'At night, by hand, by me, on a rope. At six in the morning the dust comes up from the valley, and we begin again. It is the only honest work up here.' },
    { q: 'What is it that hums under the rock?', a: 'Not mine. My plans stop at forty metres down. The next sheet is black, and somebody has written on it: not yours.' },
    { q: 'I will let you work.', a: 'If it stops between two floors, wave. I am usually looking.', end: 1 }] },
  zadie: { say: 'If you see a boy of twelve moving at speed, he is mine, and he is not allowed on the edge.', opts: [
    { q: 'What do you do up here?', a: 'I check the weather. Not the forecast. The weather. Somebody orders it, and I see that it arrives.' },
    { q: 'Somebody orders snow?', a: 'On a form, in three copies. I once asked who reads them. The answer came back as hail.' },
    { q: 'Is it a good place for a child?', a: 'It is clean, it is safe, and he can see for sixty miles. Last week he asked me where the dirt is.' },
    { q: 'I will watch out for him.', a: 'Thank you. Look up as well as down. He climbs.', end: 1 }] },
  milo: { say: s => s.m.met ? 'I have a new record. I am not allowed to say at what.' : 'You came up from down there! Is it true that everything smells?', opts: [
    { q: 'What do you do all day?', a: 'I watch the town. There is a boy down there who wins at marbles every day, at the same time, with the same marble. I think I would be his friend, if he could keep it.' },
    { q: 'Have you ever been down?', a: 'Not until I am sixteen. They say it is because of the guns. Nobody says whose.' },
    { q: 'Is the glass floor not frightening?', a: 'Only the first time. After that it is only frightening for whoever is with you.' },
    { q: 'Keep away from the edge.', a: 'You sound like my mother. She sounds like the sign.', end: 1 }] } };
/** a word in passing */
export const HAIL = {
  teodor: ['Good day. Try the stairs, they are better than they look.', 'Ah. A visitor. Do look up.'], imani: ['There is coffee, if you want it.', 'You look as if you came up on foot.'], kaia: ['Mind the beds.', 'Good day. Boots off the moss, please.'], devika: ['Good day. Softly.', 'You have the look of somebody who folds corners.'], yuna: ['Welcome up.', 'Good day! Mind the gap.'], leander: ['Evening. Or near enough.', 'Find a stool.'], solberg: ['Good day, good day.', 'Fine and clear. I paid for that.'],
  haddad: ['Good day. Remarkable, is it not?', 'After you.'], margaux: ['Good day, my dear.', 'What a very practical hat.'], piotr: ['Hands off the glass, if you can help it.', 'Morning. Still up, all of it.'], zadie: ['Good day. It is holding.', 'You have not seen a boy go past?'], milo: ['Hello!', 'Are you allowed up here in those boots?'] };
/** to oneself */
export const HUM = {
  teodor: ['Half a degree. Nobody will ever see it. I shall.', 'I ought to have made it one step fewer.'], imani: ['Eleven cups out, ten cups back.', 'Not on the edge. Never on the edge.'], kaia: ['You were dead on Monday. What happened to you?', 'Up you come. There is no hurry.'], devika: ['Fiction. Fiction. Oh, you poor thing, history.', 'Who puts a ham sandwich in an atlas?'], yuna: ['Two hundred and eighteen. Two hundred and seventeen.', 'Smile with the eyes. With the eyes.'], leander: ['One part courage, two parts view.', 'Nobody has asked for ice since the snow.'],
  solberg: ['Four in a hundred. I ought to have taken three.', 'It was smaller on the drawing.'], haddad: ['Rain. Monks. Possibly a ferry.', 'No. Bells would be extra.'], margaux: ['She will have started by now.', 'It is always the left hand one hears first.'], piotr: ['There you are, you little squeak.', 'Forty-one thousand panes. And he throws a ball.'], zadie: ['Eleven degrees. I signed for fourteen.', 'That cloud is late.'], milo: ['Nineteen. Twenty. Twenty-one!', 'They all look like buttons from here.'] };
/** what anybody up here would call out */
export const CRY = { gun: ['Is that real? Up here?', 'Away from the glass, all of you!', 'Somebody send for the lift!', 'Inside! Get inside!'], hit: ['That stings! It is supposed to stay down there!', 'I live here, you lunatic!', 'I shall have you sent down for that!'], rain: ['Rain on glass. One pays extra for that in the city.', 'Come in, you are getting the floor wet.'], snow: ['Snow! Somebody has signed for it, then.', 'Mind the paving. It is all very pretty until one falls.'], night: ['Good evening. The lamps are at their best about now.', 'Look down there. All those little lights, and none of them know.'] };
/** [who starts, with whom, lines in turn] */
export const TALKS = [
  ['teodor', 'piotr', ['It sways.', 'It is supposed to sway. You drew it.', 'I drew it still.', 'You drew it on a table.']],
  ['teodor', 'margaux', ['You have put up a curtain.', 'The sun comes in, Teodor.', 'It is the entire idea of the building.', 'Then come and sit in it. At six in the morning. In my nightgown.']],
  ['imani', 'solberg', ['The usual?', 'What is my usual?', 'You ask me that, and then you have tea.', 'Tea, then. How well you know me.']],
  ['imani', 'milo', ['Did you spit off my terrace?', 'No.', 'The gentleman at table four has written to somebody.', 'It was mostly wind.']],
  ['kaia', 'zadie', ['I need rain on Thursday.', 'You have a dome, Kaia.', 'The dome is lonely.', 'I will put in a form. I will not write lonely on it.']],
  ['kaia', 'teodor', ['The roots are in your drain again.', 'That is structural concrete.', 'Not any more.']],
  ['devika', 'haddad', ['That book is due back.', 'I have not finished it.', 'It is a drawing book, Mr. Haddad.', 'I know. I am waiting to see who buys the church.']],
  ['devika', 'milo', ['Feet.', 'They are not on the chair. They are near the chair.', 'Then let them be near the floor.']],
  ['yuna', 'piotr', ['It made the noise again.', 'Which noise?', 'As if it had remembered something.', 'That is only the third rope. It is sentimental.']],
  ['leander', 'haddad', ['Same again?', 'What was in it?', 'You said not to tell you.', 'Then the same again. And do not tell me again.']],
  ['leander', 'imani', ['You have flour on your chin.', 'It has been there since noon. Nobody told me.', 'They think it is the fashion.', 'By tomorrow it will be.']],
  ['solberg', 'margaux', ['Do you hear it?', 'You are deaf, Henrik.', 'I can still see you listening.']],
  ['solberg', 'yuna', ['Is it a long way down today?', 'The same as yesterday, Mr. Solberg.', 'It felt shorter yesterday.']],
  ['haddad', 'teodor', ['Could you do me another one? With rain?', 'Another terrace?', 'Another everything.', 'You would have to ask somebody who sleeps better.']],
  ['margaux', 'leander', ['Something small, and not sweet.', 'For the evening, or for the occasion?', 'Is there an occasion?', 'Madam, you have your pearls on.']],
  ['zadie', 'milo', ['Where have you been?', 'In.', 'In where?', 'In time for supper.']],
  ['zadie', 'yuna', ['Did he come past here?', 'Who?', 'You are smiling, Yuna.', 'I am paid to smile. He went left.']],
  ['piotr', 'kaia', ['Whose moss is that on my rail?', 'It is its own moss.', 'Can it be its own moss somewhere else?']],
  ['milo', 'solberg', ['Were you ever twelve?', 'For a whole year. I would have stayed, but they needed the room.']]];

