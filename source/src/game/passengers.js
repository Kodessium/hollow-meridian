// Those who ride the loop all day, most of them with more money than plans, and the conductor. Who they are, what they say to you, what they say to one another, and how they pass the time between tunnels.
const N = (id, name, role, loop, o = {}) => ({ id, body: id, name, role, loop, day: [[0, 'away@station']], zone: 'train', ...o });
export const PASSENGERS = [N('drummer', 'Horace Quill', 'Travelling in patent corks', 'SAMPLE 02'), N('widow', 'Adelaide Thorne', 'Passenger, coach A', 'VEIL 01'), N('lad', 'Toby Marsh', 'Passenger, unaccompanied', 'ERRAND 05'), N('aunt', 'Philippa Oduya', 'Passenger, coach B', 'PARCEL 03'), N('prospector', 'Gideon Rusk', 'Prospector, mostly retired', 'PICK 07'),
  N('penhallow', 'Augustus Penhallow', 'Railways, banks, a small island', 'LEDGER 01'), N('beatrix', 'Beatrix Penhallow', 'His daughter, and his accountant', 'LEDGER 02'), N('baptiste', 'Cornelius Baptiste', 'Banker, retired twice', 'VAULT 07'), N('varga', 'Ilse Varga', 'Soprano', 'ARIA 01'), N('clementine', 'Clementine Vale', 'Heiress, aged eleven', 'RIBBON 01'),
  N('sethi', 'Vikram Sethi', 'Envoy, on leave', 'SEAL 02'), N('mori', 'Hana Mori', 'Collector of clocks', 'HOUR 04'), N('ashcombe', 'Julian Ashcombe', 'Gentleman, unemployed', 'GLOVE 03')];
const w = (n, k) => s => s.g.wake(s.n, k), said = k => s => !s.m[k], mark = k => s => { s.m[k] = 1; };
export const RIDE_TALK = {
  drummer: { say: s => s.m.talks > 2 ? 'Lovely morning for it. Have we done this? We have done this.' : 'Lovely morning for it. Horace Quill. I travel in corks.', opts: [
    { q: 'Corks?', a: 'Patent corks. Eleven sizes. A bottle is only a promise, friend. The cork is what keeps it.', opts: [{ q: 'Do you sell many?', a: 'I have a very full case. I have always had a very full case. I put that down to optimism.' }, { q: 'Sell me one.', if: s => s.g.money >= 1 && !s.f.cork, a: 'A dollar. Size six. You will find something it fits. Everybody does, in the end.', do: s => { s.g.pay(-1); s.f.cork = 1; } }] },
    { q: 'Where do you get off?', a: 'Cinder Wells. Always Cinder Wells. I have a room at the hotel, and then it is morning, and I am on the train again.', do: s => s.g.wake(s.n, .2), if: said('off'), opts: [{ q: 'And the night in between?', a: 'I sleep very soundly. Lovely morning for it. Lovely morning for... pardon me.', do: s => { s.g.glitch(s.n, 2.4); s.g.wake(s.n, .2); } }, { q: 'Sounds restful.', a: 'You would think so.' }] },
    { q: 'What is the town like?', a: 'One street, two opinions. The piano is good after half past three. Do not play cards with the undertaker. He is patient.' },
    { q: 'Good morning, Mr. Quill.', a: 'Lovely one for it.', end: 1 }] },
  widow: { say: s => s.m.talks > 1 ? 'You again. Good. I had begun to think I made you up.' : 'You may sit, if you do not fidget. Mr. Thorne fidgeted.', opts: [
    { q: 'I am sorry for your loss.', a: 'Everybody is. It was a Tuesday. I remember the weather and the buttons on the doctor. I do not remember his face.', opts: [{ q: 'The doctor\'s face?', a: 'My husband\'s.', do: w(0, .25) }, { q: 'I should not have asked.', a: 'You should have. Nobody has asked before. I would have an answer ready.' }] },
    { q: 'What are you reading?', a: 'A letter. It says he will meet me at the station. I have read it every morning, and every morning I am so pleased.', opts: [{ q: 'May I see it?', a: 'It is quite blank, dear. That is what is so nice about it.', do: s => { s.g.wake(s.n, .25); s.f.letter = 1; } }, { q: 'Will he be there?', a: 'He will be late. He is late every day. One of these days I shall get off and not wait.' }] },
    { q: 'Is it always this quiet?', a: 'Listen under the wheels. Four beats and a rest. It has the tune of something. The girl at the Lantern plays it slower.' },
    { q: 'Good day, Mrs. Thorne.', a: 'We shall see.', end: 1 }] },
  lad: { say: s => s.g.arrival ? 'Are you getting off at Cinder Wells? I am getting off at Cinder Wells. I have a job there. Nearly.' : 'I missed my stop. I think. I keep missing it.', opts: [
    { q: 'What is the job?', a: 'Errands. For the store. Mrs. Pruitt wrote that I should come on the Tuesday train and look tidy. Do I look tidy?', opts: [{ q: 'Very.', a: 'I have been practising. My hands do not know where to be.' }, { q: 'You missed a button.', a: 'I always miss that one. I did it up. I know I did it up.', do: w(0, .15) }] },
    { q: 'Are you travelling alone?', a: 'Mrs. Oduya in the next coach has decided I am not. She gave me an egg.' },
    { q: 'Have you been out on the platform?', a: 'Between the coaches? You can stand right out in the wind. Mr. Pell pretends not to see. Hold the rail on the trestle. It is a long way to look down.' },
    { q: 'What did you do yesterday?', if: said('yest'), a: 'I packed. No. I was packed. I sat on the train and I was packed. That is an odd sort of day, is it not?', do: s => { s.m.yest = 1; s.g.wake(s.n, .3); } },
    { q: 'Good luck, Toby.', a: 'Thank you! I am going to be early for once.', end: 1 }] },
  aunt: { say: s => s.m.talks > 1 ? 'There you are. Have you eaten? You have not eaten.' : 'Mind the basket. There is a pie in it, and I am outnumbered by the crockery.', opts: [
    { q: 'Where are you taking a pie?', a: 'My sister\'s. She keeps the boarding house. Every week I bring one and every week she says I should not have. She is right, too. Hers are better.', opts: [{ q: 'Mabel Tully is your sister?', a: 'By every measure but blood. She lays a plate for a boy who never comes, so I bring something to put on it.', do: s => { s.f.pie = 1; } }, { q: 'It smells wonderful.', a: 'It does not smell of anything, now you mention it. Is that not strange? I baked it. I must have.', do: w(0, .2) }] },
    { q: 'You are looking after the boy?', a: 'Somebody must. He has one button and no plan. I have told Mr. Pell he is with me. Mr. Pell has written it down.' },
    { q: 'Do you know the other passengers?', a: 'Mr. Quill wants to sell you a cork. Mr. Rusk wants to tell you about a hill. Mrs. Thorne does not want anything, poor soul, and that is the one to sit by.' },
    { q: 'Safe journey.', a: 'It always has been. Touch wood. There is a great deal of wood.', end: 1 }] },
  prospector: { say: s => s.m.talks > 1 ? 'Shut the door, you will let the hill in.' : 'You look like somebody with a shovel. No? Pity. It is a good face for it.', opts: [
    { q: 'Did you ever find gold?', a: 'Once. Size of a tooth. I put it back.', opts: [{ q: 'You put it back?', a: 'It was in the same place the next day. And the day after. A man likes to know something will be where he left it.', do: w(0, .2) }, { q: 'I would have kept it.', a: 'They all do. Then they are rich, and it is Tuesday.' }] },
    { q: 'Tell me about the hill.', a: 'There is a hill north of the ferry that hums. Put your ear to it after dark. It is not water. I know water. It is more like a great many people breathing out.', do: s => { if (!s.f.hum) { s.f.hum = 1; s.g.ping?.(620, -2010, 'The humming hill', 'gold'); } } },
    { q: 'What is in the baggage car?', a: 'My saddle, a coffin that is not a coffin, and a hen with opinions. Go and look. Pell only locks it when he remembers, and he never remembers.' },
    { q: 'I will leave you to it.', a: 'To what? I am sitting on a train.', end: 1 }] },
  penhallow: { say: s => s.m.talks > 1 ? 'Ah. The one who asks questions. I employ people so that I do not have to.' : 'Penhallow. You will have crossed one of my bridges to get here. They are all mine, up to a point.', opts: [
    { q: 'You own the railway?', a: 'A part of it. The part that is late. This part belongs to the Corvane Company, and I should very much like to know how they do it.', opts: [{ q: 'Do what?', a: 'Eleven years without a delay. I have a hundred engineers. Not one of them can sleep since I told them.' }, { q: 'Are you buying it?', a: 'I made an offer. They sent me a free ticket. It was the politest no I have ever been given.', do: s => { s.f.offer = 1; } }] },
    { q: 'What brings you to Cinder Wells?', a: 'My daughter says I need a rest. I have looked into it. It appears to consist of sitting down.', opts: [{ q: 'And how is it?', a: 'Expensive. I have been sitting for an hour, and nobody has been dismissed.' }, { q: 'There is a bank there.', a: 'So I am told. It is robbed on a timetable. That is the best-run bank I ever heard of.' }] },
    { q: 'Is that a real gold chain?', a: 'It is a real chain. The gold is a matter of record.' },
    { q: 'Good day, Mr. Penhallow.', a: 'It had better be. I have paid for it.', end: 1 }] },
  beatrix: { say: s => s.m.talks > 1 ? 'Has he bought the train yet? Then sit down, we have time.' : 'Do not let him sell you anything. He is on holiday. I have it in writing.', opts: [
    { q: 'You travel with your father?', a: 'I travel with his cheque book. He comes along to carry it.', opts: [{ q: 'He seems proud of you.', a: 'He told the porter I was a good investment. From him that is a sonnet.' }, { q: 'Do you enjoy it?', a: 'The travelling, yes. I count things. Fourteen telegraph poles to the mile, every mile. Real ones are never so even.', do: w(0, .1) }] },
    { q: 'What will you do in town?', a: 'Lose forty dollars at cards, slowly, and be called miss by a man with a moustache. I have been looking forward to it since March.' },
    { q: 'That is a remarkable dress.', a: 'It is a remarkable colour. The dress is mostly pockets. Nobody ever suspects velvet.' },
    { q: 'Enjoy the journey.', a: 'I intend to. It is on the budget.', end: 1 }] },
  baptiste: { say: s => s.m.talks > 1 ? 'Still here? So am I. At my age one likes to check.' : 'Cornelius Baptiste. Forty years in banking. You may stop holding your purse, I am retired.', opts: [
    { q: 'Why retire twice?', a: 'The first time I was bored by the Thursday. The second time I bought a hat. That has gone better.' },
    { q: 'Do you miss the bank?', a: 'I miss the quiet. A vault is the only room in a city where nobody is lying to you.', opts: [{ q: 'What about the money?', a: 'Money is paper that has been believed for a long time. I was very good at believing.' }, { q: 'You should meet Mr. Alder.', a: 'The teller? I have. He counts the same drawer all day, and it always comes out right. I found that upsetting.', do: s => { s.f.drawer = 1; } }] },
    { q: 'Have you taken this train before?', a: 'I have a ticket in every one of my coats. I do not remember buying any of them. That is either age or loyalty.' },
    { q: 'A pleasure, sir.', a: 'It was, rather. Thank you.', end: 1 }] },
  varga: { say: s => s.m.talks > 1 ? 'You came back. They usually do, but as a rule I have sung first.' : 'You are allowed to stare. I should be worried if you did not. Ilse Varga.', opts: [
    { q: 'The singer?', a: 'The soprano. A singer is somebody who does it when asked.', opts: [{ q: 'Would you sing something?', a: 'On a train? My dear, the wheels are flat. I cannot be heard with an orchestra that never rests.' }, { q: 'Will you sing in Cinder Wells?', a: 'There is a playhouse with sixty seats and a painted sea. I have sung in Vienna. I have never been so nervous.' }] },
    { q: 'Is the girl with you?', a: 'Clementine? My sister\'s child. My sister is in Lisbon with a count, or a cough. The telegram was not clear.' },
    { q: 'You know the pianist at the Lantern?', a: 'She plays one waltz and stops in the same bar every time. I know why singers do that. It is where somebody left.', do: s => { s.g.wake(s.n, .1); s.f.waltz = 1; } },
    { q: 'Good day, Madame.', a: 'Exit left, please. My good side.', end: 1 }] },
  clementine: { say: s => s.m.talks > 1 ? 'I have thought of another question. It is about you, this time.' : 'How do you do. I am Clementine Vale. I own a shipping line, but I am not allowed to touch it until I am twenty-one.', opts: [
    { q: 'That is a long wait.', a: 'Ten years. I have made a list of what I shall change. First, the hats.' },
    { q: 'Are you excited about the town?', a: 'My aunt says there will be horses, and that I am not to ask them their names. But how else would you find out?', opts: [{ q: 'You could ask Tobias at the livery.', a: 'Then I shall. I shall ask him everything. I hope he has a chair.' }, { q: 'Horses are bad at names.', a: 'So is Mr. Penhallow. He has called me Clarissa all morning.' }] },
    { q: 'What are you counting?', a: 'The gentleman in the brown hat has said it is a lovely morning nine times. I do not think he can stop. Should somebody tell him?', do: s => { s.f.nine = 1; s.g.wake(s.n, .1); } },
    { q: 'Goodbye, Miss Vale.', a: 'Goodbye. You did very well.', end: 1 }] },
  sethi: { say: s => s.m.talks > 1 ? 'My friend. Officially, I have not seen you.' : 'Vikram Sethi. I am here on no business whatever. You would be surprised how few people believe that.', opts: [
    { q: 'What business are you not here on?', a: 'I represent four governments. This week they have agreed not to do anything without me. It is the closest I have come to a peace.', opts: [{ q: 'Is that legal?', a: 'It is lunch. Most treaties are.' }, { q: 'And if they do?', a: 'Then there will be a telegram, and I shall be very sorry that I was fishing.' }] },
    { q: 'What do you make of the Company?', a: 'They answer every question with a smile and a pamphlet. I have known ministries like that. One counts the doors on the way in.', do: s => { s.f.doors = 1; } },
    { q: 'That is fine cloth.', a: 'My tailor weeps when I travel. I have told him it is only dust. He says that is what they said about Persia.' },
    { q: 'Until later, sir.', a: 'Until later. I never said so.', end: 1 }] },
  mori: { say: s => s.m.talks > 1 ? 'Eleven minutes since you were last here. I was not waiting. I was only counting.' : 'Please, sit. You are standing in front of the hour.', opts: [
    { q: 'You collect clocks?', a: 'Three hundred and six. My late husband said the house was like living inside a beetle. I miss him most at noon.', opts: [{ q: 'Which is your favourite?', a: 'One that stopped in 1851. It is right twice a day, and it has never once worried about it.' }, { q: 'Is the train on time?', a: 'To the second. That is what troubles me. A clock that is never wrong is not measuring anything. It is only remembering.', do: w(0, .2) }] },
    { q: 'What time is it now?', a: 'By my watch, ten past nine. By the sun, ten past nine. By this train, ten past nine. I have never seen three such liars agree.' },
    { q: 'Will you stay long?', a: 'Until I have seen the station clock strike. They say it is a good one. They say that every day, I expect.' },
    { q: 'Good morning, Mrs. Mori.', a: 'So far.', end: 1 }] },
  ashcombe: { say: s => s.m.talks > 1 ? 'Oh, good, company. I was about to have a thought.' : 'Ashcombe. Julian. The younger one. There is a better one at home, but he does not travel.', opts: [
    { q: 'What do you do, Mr. Ashcombe?', a: 'As little as I can, but I do it beautifully dressed. My father calls it a phase. I am six and twenty.', opts: [{ q: 'And after the phase?', a: 'The army, the church or a widow. They are drawing lots.' }, { q: 'You could work.', a: 'I tried it. There was a desk. We did not suit.' }] },
    { q: 'Why come out here?', a: 'I lost a wager. Or won it. I was to go somewhere nobody had heard of me and be brave for a week. I have packed four waistcoats.', do: s => { s.f.wager = 1; } },
    { q: 'Do you know how to ride?', a: 'I know how to sit on one while somebody else is in charge. Is that not what you meant?' },
    { q: 'Be brave, then.', a: 'After lunch.', end: 1 }] } };
/** what the two strangers opposite have to say before they are townsfolk like anybody else */
export const GUEST_RIDE = {
  guestB: { say: 'Oh, hello. Is this your first time as well? I have read the whole pamphlet and I still do not know what to do with my hands.', opts: [{ q: 'First time, yes.', a: 'Good. Then neither of us has to pretend. If I start apologising to the furniture, please stop me.', do: s => { s.f.priya = 1; } }, { q: 'What are you hoping for?', a: 'I told my sister, horses. Honestly? I would like to be somewhere nobody knows how I usually am.', opts: [{ q: 'So would I.', a: 'Then I never met you. Good morning. What a nice stranger.' }, { q: 'And how are you, usually?', a: 'Early. Prepared. Sorry.' }] }, { q: 'Is Desmond a friend?', a: 'We met at the gate. He told me which end of the horse to stand at. I think he is lonelier than he dresses.' }, { q: 'Have you ever been outdoors before?', a: 'Once, with the school. We had ten minutes each. Mine had a cloud in it.' }, { q: 'See you in town.', a: 'You will know me. I will be the one saying thank you to a door.', end: 1 }] },
  guestC: { say: 'Nine years I have taken this train. Sit on the left for the canyon. Everybody sits on the right.', opts: [{ q: 'Nine years?', a: 'One week in every spring. I have robbed the bank, saved the bank, and once, by accident, managed the bank.', opts: [{ q: 'Which was best?', a: 'The bank. People tell you things across a counter. They told me the same things every day, but they told me.' }, { q: 'Does it get old?', a: 'It does not. That is the trouble with it. I do.' }] }, { q: 'How do I tell who is a Regular?', a: 'You ask the same question twice. A guest gets annoyed. A Regular is delighted all over again.' }, { q: 'Is there really nowhere else like this?', a: 'There was a beach, when I was small. They put a roof on it.' }, { q: 'Any advice?', a: 'Drink at every well. Do not draw on the marshal. And if a piano plays with nobody at it, leave the room. I am joking about one of those.' }, { q: 'Enjoy the week.', a: 'I always do. It is in the contract.', end: 1 }] } };
/** things to read in the baggage car and on the walls */
export const LABELS = { crateRiver: ['Read the label', 'ONE (1) RIVER, SPARE. KEEP UPRIGHT. If wet, contents are working.'], crateSunset: ['Read the label', 'SUNSET, ASSORTED. DO NOT OPEN BEFORE SIX.'], crateLong: ['Read the plate', '"Not a coffin." Under it, in another hand: "Then why the handles?"'], crateHen: ['Look at the hen', 'The tag says MARGUERITE, ONE WAY. She looks at you the way a clerk looks at a clock.'], mailDesk: ['Look through the mail', 'Forty letters, all to Cinder Wells, all postmarked today. Every one of them is empty.'], notice0: ['Read the notice', 'MERIDIAN LOOP. Passengers are asked not to lean out, step off, or wonder aloud. By order, the Corvane Company.'], notice1: ['Read the notice', 'This train has run on time for eleven years. The Company thanks the time for its cooperation.'] };
/** exchanges between people on the train: who begins, who answers */
export const RIDE_CHAT = [
  ['clementine', 'varga', ['Is that the real sky, Aunt Ilse?', 'It is, darling. Do not point at it.', 'Who switches it off?', 'Nobody. It simply goes.']],
  ['mori', 'sethi', ['My grandmother kept a tree.', 'A whole one?', 'There was a waiting list to look at it.']],
  ['ashcombe', 'varga', ['I have paid for a week of weather.', 'What sort?', 'Any sort. One does not like to be greedy.']],
  ['drummer', 'prospector', ['I sold a cork to a man with no bottle.', 'How?', 'I told him it was half price.', 'Where can I find this man?']],
  ['penhallow', 'baptiste', ['I lent a fellow a thousand dollars to go away.', 'Did he go?', 'He came back for the interest.', 'Then he has understood banking.']],
  ['aunt', 'lad', ['What do you call a boy who sits still?', 'Asleep?', 'Correct. Have a ginger biscuit.']],
  ['ashcombe', 'varga', ['I have given up gambling.', 'When?', 'Tomorrow. I have ten dollars on it.', 'I will take that bet.']],
  ['widow', 'aunt', ['That was my window seat.', 'It is still a window, Adelaide. It is merely mine.', 'In my day one stood for a widow.', 'In my day one sat down, and stopped announcing it.']],
  ['beatrix', 'penhallow', ['You have bought another railway.', 'It was a small one.', 'It goes nowhere, Father.', 'Then it will never be late!']],
  ['drummer', 'widow', ['Lovely morning for it, madam.', 'For what, Mr. Quill?', 'Do you know, nobody has ever asked.']],
  ['drummer', 'lad', ['You want a trade, my boy. Corks.', 'What do you do with them?', 'You put them in. That is the first half of the business.', 'And the other half?', 'Somebody else takes them out.']],
  ['widow', 'lad', ['Young man, you are swinging your foot.', 'Sorry, ma\'am.', 'Do not be sorry. Do it in time with the wheels.']],
  ['widow', 'drummer', ['Mr. Quill, how long have we been travelling?', 'An hour, madam. Perhaps a little over.', 'It feels like years.', 'That will be the upholstery.']],
  ['lad', 'drummer', ['Is that the canyon?', 'That is the canyon.', 'It is bigger than yesterday.', 'You were not here yesterday, my boy.', '...No. No, I was not.']],
  ['lad', 'widow', ['Do you think they will like me? At the store?', 'They will find you useful. Being liked comes in the post, later.']],
  ['aunt', 'prospector', ['You have dust on you, Mr. Rusk.', 'It is good dust. It is from a hill.', 'It is on the seat now.', 'Then the seat has done well.']],
  ['prospector', 'aunt', ['You would not have a slice of that pie to spare?', 'It is for my sister.', 'It was for your sister last week.', 'And you asked last week.']],
  ['aunt', 'prospector', ['Did you ever marry, Mr. Rusk?', 'I was engaged to a mule.', 'What happened?', 'She had better prospects.']],
  ['prospector', 'aunt', ['Tunnel coming.', 'How do you always know?', 'I feel it in my teeth. Also there is a sign.']],
  ['penhallow', 'beatrix', ['How much do you suppose a train like this costs?', 'More than the last one you asked about.', 'I only asked.', 'You only ever only ask, Father. Then we own a bridge.']],
  ['beatrix', 'penhallow', ['You are doing sums.', 'I am admiring the view.', 'You are moving your lips.', 'It is a very large view.']],
  ['baptiste', 'penhallow', ['Penhallow. I believe I once refused you a loan.', 'You did. I bought the bank.', 'So you did. I was very well looked after.']],
  ['penhallow', 'widow', ['Allow me to close the window, madam.', 'It is closed, Mr. Penhallow.', 'Then allow me to take the credit.']],
  ['beatrix', 'drummer', ['Mr. Quill, what is your margin on a size four?', 'My... it is a lovely morning for it, miss.', 'That is what I thought.']],
  ['varga', 'clementine', ['Back straight, darling. You are not luggage.', 'Luggage gets its own coach.', 'Luggage does not hum.']],
  ['clementine', 'varga', ['Aunt Ilse, is that man real?', 'One does not ask, darling.', 'But if I wanted to know?', 'Then one waits until he is bored. Real ones get bored.']],
  ['clementine', 'mori', ['How many clocks have you got?', 'Three hundred and six.', 'Do they all go?', 'They all went. That is different.']],
  ['mori', 'sethi', ['You looked at your watch, Mr. Sethi.', 'A habit.', 'It is a good watch. It is unhappy with you.']],
  ['sethi', 'ashcombe', ['You are sitting on my newspaper, sir.', 'Am I in it?', 'Page four. Your tailor is looking for you.']],
  ['ashcombe', 'aunt', ['I say, is that a pie?', 'It is my sister\'s pie.', 'Does she know that yet?', 'Hands in your lap, young man.']],
  ['ashcombe', 'varga', ['I heard you in Milan, Madame. I wept.', 'At which part?', 'The price, chiefly.']],
  ['pell', 'penhallow', ['Ticket, Mr. Penhallow, sir.', 'Do you know who I am?', 'It is written on the ticket, sir.']],
  ['pell', 'clementine', ['And who is this young lady travelling with?', 'My aunt. She is the loud one.', 'So she is, miss.']],
  ['pell', 'ashcombe', ['This ticket is for yesterday, Mr. Ashcombe.', 'Is it? What did I do yesterday?', 'You sat there, sir.']],
  ['pell', 'drummer', ['Ticket, Mr. Quill.', 'You have seen my ticket, Mr. Pell.', 'I have seen it four thousand times. I am fond of it.']],
  ['pell', 'widow', ['Are you comfortable, Mrs. Thorne?', 'I am seated, Mr. Pell. Let us not overreach.']],
  ['pell', 'lad', ['Feet off the bench, son.', 'They are not on the bench.', 'They were going to be.']],
  ['pell', 'aunt', ['Whose is the basket?', 'Mine.', 'Is it a live basket?', 'It is a pie, Mr. Pell.', 'Then it rides free.']],
  ['pell', 'prospector', ['No digging in the coach, Mr. Rusk.', 'I dropped a button.', 'That is how it starts.']] ];
export const GUEST_CHAT = [
  ['guestB', 'guestC', ['I asked the lady with the pie what year it was.', 'And?', 'She asked me if I had been sitting in the sun.']],
  ['guestB', 'guestC', ['What do people do here all day?', 'Whatever they were too polite to do at home. By the third day most of them take up fishing.']],
  ['guestC', 'guestB', ['That is the Shelf. You can ride up it by four o\'clock if you leave now, and I never leave now.', 'It does not look painted.', 'It is not painted. Everybody asks. The rock is the only thing here that is what it says it is.']],
  ['guestB', 'guestC', ['Can they hurt us?', 'They can disappoint you.', 'That was not what I asked.', 'No. The guns know better. The horses do not, so mind the horses.']],
  ['guestB', 'guestC', ['You talk to them as if they were people.', 'It is quicker. You would be surprised how much time is saved by manners.']] ];
export const CALLS = ['Cinder Wells! Mind the gap in the boards!', 'This is Cinder Wells, friend. The door is at either end of the coach.', 'We can stand here all day. I have, in fact.', 'Cinder Wells. It does not get any closer than this.'];

