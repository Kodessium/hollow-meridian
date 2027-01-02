// Every word of the one who tells it: the opening, the chapters, what he says in passing, and the last line.
/** the dark: what is said before there is anything to see. ride: over the first minutes in the coach */
export const OPENING = {
  guest: { dark: ['It is the year 2121.', 'Nobody alive has ever seen a wild horse.'], ride: ['The cities stand under glass now. The sky goes on at six and off at ten, and the rain comes by subscription.', 'Nobody is hungry. Nobody is cold. Nobody has been properly lost in sixty years.', 'One valley was left out of all that. One valley, at the end of one railway line, where people still live the way people used to.', 'A fire is a fire there. A horse is a horse, as near as anybody can tell.', 'It is the last place of its kind on Earth, and you have a ticket.', 'Here comes the light.'] },
  awake: { dark: ['It is the year 2121. Nobody has told her.', 'As far as she knows, she is on the morning train, on her way to a town she has never seen.'], ride: ['She has been on her way to it every morning for eleven years.', 'Everywhere else on Earth the old life is over. In this one valley it is wound up each night, like a clock, and set going again at sunrise.', 'This morning one small wheel in the clock has stopped to look out of the window.'] } };
/** if: when it begins, first one that has not been told */
export const CHAPTERS = [
  { id: 'valley', no: 'One', title: 'The Last Valley', if: () => true, t: {} },
  { id: 'town', no: 'Two', title: 'Cinder Wells', if: g => !g.arrival, t: { guest: ['Cinder Wells. One street, one church, one piano, and four hundred people who are very pleased to see you.', 'They were just as pleased yesterday. Nobody here will mention it.'], awake: ['Cinder Wells. She knows which board creaks before she puts a foot on it.', 'Nobody ever told her that, either.'] } },
  { id: 'tally', no: 'Three', title: 'Somebody Is Counting', if: g => g.story.marks.size > 0, t: { any: ['Somebody in this valley has been counting the days.', 'Not on paper, where it would be found and tidied away. In wood, and in stone, where a hand might come across it again.'] } },
  { id: 'names', no: 'Four', title: 'Seven Names', if: g => g.awakeCount > 0, t: { any: ['There is a look people get when a day turns out to be bigger than they were told.', 'Out in the glass cities nobody has worn it for a very long time.'] } },
  { id: 'below', no: 'Five', title: 'What the Basin Sits On', if: g => !!g.lab, t: { any: ['Under the last old place on Earth there is a very new one.', 'No lamp flickers down here. Nobody thought it was worth the money.'] } },
  { id: 'rings', no: 'Six', title: 'The Rings', if: g => g.story.marks.size >= 8, t: { any: ['Four hundred lives come down to one table, and go round it.', 'It has not stopped in eleven years. To be fair, nobody has ever asked it to.'] } } ];
/** things worth a word the first time they happen */
export const ASIDES = {
  midnight: ['Midnight. The lamps, the hats and four hundred people go back to where they started.', 'You do not. That is worth remembering.'],
  snow: ['Snow. The company makes it on the far side of the mesa.', 'This is the year 2121. It is all the snow there is.'],
  storm: ['A real storm, or near enough. People used to hide from these. Now they pay extra.'] };
/** the last words, after the end has been read out */
export const LAST = { keep: 'Outside it is the year 2121. In here it is Tuesday.', stop: 'Outside it was the year 2121, and nobody noticed. In here it was tomorrow.', give: 'They will tell you the old life ended in this valley, in 2121. I was there. I would say it started.' };
