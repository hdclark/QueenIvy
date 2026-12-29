/* Original campaign by chapter; the simulation stores the scene index and decisions. */
(function(root){
const story = [
 {wave:2,chapter:'I · A crown of leaves',title:'The last candle',scene:'bedroom',lines:[
  ['','The celebration has ended. In the north window, one candle remains.'],
  ['Ivy','Tomorrow: a school. A bridge. The roof on Mrs. Bramble’s house. I can do all of that. Surely.'],
  ['','She puts a second list beneath the first. Her smile vanishes when nobody is looking.'],
  ['Ivy','Oh, Advisor. You forgot your gloves. I was just… admiring the paperwork.']],
  choices:[['Sit with her until the candle burns out.','rest',0],['Help finish the petitions tonight.','work',0]]},
 {wave:4,chapter:'II · The whispering woods',title:'A thousand petitions',scene:'throne',lines:[
  ['','In Ivy’s dream, an impossibly tall throne room stretches into mist. Empty chairs surround her.'],
  ['Voices','A road! A wall! Feed my children! Lower the taxes! Why have you forgotten us?'],
  ['','She straightens her crown. Every chair moves farther away.'],
  ['Ivy','Wait! I’m listening. I’m listening…']],
  choices:[['Fund a village relief fund (45 crowns).','village',45],['Invest in the capital’s trade instead.','capital',0]]},
 {wave:6,chapter:'III · The burden of stone',title:'The castle in her hands',scene:'collapse',lines:[
  ['','A sleeping Ivy reaches upward. Above her, the castle hangs by nothing at all.'],
  ['','A stone slips. She catches it with one hand. More fall. Her knees shake.'],
  ['Ivy','No, no. If I put it down, who will catch it?'],
  ['','Morning. She greets the watch with her usual ridiculous flourish.']],
  choices:[['Hire helpers for the palace (60 crowns).','delegate',60],['Ask Ivy to direct the new fortifications.','work',0]]},
 {wave:8,chapter:'IV · The river of names',title:'Hallways without end',scene:'hall',lines:[
  ['','No courtier can find Ivy. In her dream, she runs down a corridor that keeps unfolding.'],
  ['Voices','Your Majesty! Your Majesty! Your Majesty!'],
  ['','She opens one door. Behind it, another hallway.'],
  ['Ivy','When did I stop having a name?']],
  choices:[['Tell her she can be Ivy, not just queen.','rest',0],['Promise to get the queendom ready before nightfall.','work',0]]},
 {wave:10,chapter:'V · The darkening vale',title:'When the lights go out',scene:'dark',lines:[
  ['','From a silent throne, Ivy watches the lights of her queendom disappear one by one.'],
  ['','The farms fall into shadow. The harbor. The little house with the yellow shutters.'],
  ['Ivy','I dreamed it was all my fault. And I didn’t even know how to begin again.'],
  ['Ivy','Please don’t tell the council I said that.']],
  choices:[['Open the palace as a refuge (60 crowns).','village',60],['Offer guarded shelter in the market quarter.','capital',0]]},
 {wave:12,chapter:'VI · The things we keep',title:'A mirror with no crown',scene:'mirror',lines:[
  ['','A younger Ivy stands on the other side of the mirror. She wears muddy boots and carries a basket of apples.'],
  ['Young Ivy','Did we make somewhere beautiful?'],
  ['Ivy','I tried. I’m so tired.'],
  ['','For the first time in a long while, she lets herself weep without apology.']],
  choices:[['Take council duty so she may visit the orchard.','delegate',0],['Ask her to help plan the final defenses.','work',0]]},
 {wave:14,chapter:'VII · The terrible night',title:'The empty table',scene:'bedroom',lines:[
  ['','The dining table has been set for two. The food has cooled.'],
  ['Ivy','You know what’s funny? I can recite every village’s harvest. I can’t remember the last time I ate dinner before midnight.'],
  ['Ivy','I thought if I made the perfect queendom, then I would finally be allowed to be happy.'],
  ['Ivy','But nobody gave me that rule. I made it up.']],
  choices:[['Share dinner. The council can wait.','rest',0],['Promise a magnificent victory banquet after the battle.','capital',0]]},
 {wave:16,chapter:'VIII · The hand beside her',title:'An unexpected dawn',scene:'garden',lines:[
  ['','At dawn, Ivy brings two mugs of tea out into the orchard.'],
  ['Ivy','Do you remember when we had one tower and a truly appalling number of weeds?'],
  ['Ivy','We built this. Not me. Not my crown. We.'],
  ['Ivy','Whatever happens tomorrow, I want to remember that.']],
  choices:[['Give the villages a council of their own.','delegate',0],['Lead one final royal campaign together.','work',0]]},
 {wave:18,chapter:'IX · The last stand',title:'A queendom worth saving',scene:'dawn',lines:[
  ['','The final shadow breaks beneath the morning sun. The bells of the vale ring out.'],
  ['Ivy','A QUEENDOM! Did you hear that bell? I’m fairly certain it pronounced the Q!'],
  ['','Then she grows quiet, watching the people begin their work.']],
  choices:[['See how the story ends.','ending',0]]}
];
const endings = {
 dawn:{title:'The Crown Shared',lines:[['Ivy','I’m still queen, but I’m not alone. I can be tired. I can be happy. I can be Ivy.'],['','The villagers elect their own councils. Ivy visits the orchard on Thursdays. The queendom grows because its people grow together.'],['Ivy','Fancy another adventure, Advisor?']]},
 crown:{title:'A Crown of Iron',lines:[['Ivy','We saved it. Look at the walls! The towers! The glorious, absurd walls.'],['','Her subjects prosper, but Ivy still burns the candle long after midnight. There is work left that no fortification can do.'],['Ivy','Stay a little longer? I think I’d like to learn how to stop.']]},
 ember:{title:'The Quiet Ember',lines:[['Ivy','It isn’t perfect. It isn’t even close. But it’s ours.'],['','In the rebuilding, Ivy begins to ask for help. The people begin to offer it. There is hope in the small, unfinished things.'],['Ivy','One day at a time, then. Together.']]}
};
const greetings = [
 'Welcome to Ivy Vale, Advisor! A kingdom? Good heavens, no. A QUEENDOM. Let’s start with a home, a farm, and something magnificently pointy.',
 'I hereby decree that roofs should be lovely, soup plentiful, and nobody should put their muddy boots on my throne.',
 'The villagers already have opinions about our road network. Naturally, all of them are correct.',
 'My royal architect says we need symmetry. I say we need a tower that does not explode.',
 'A queendom is measured in the people who can safely call it home.',
 'A few more lanterns wouldn’t hurt. Especially near the woods. I swear they whisper.'
];
const reactions = {
 house:['A home! Someone will hang curtains and complain about the view. Perfect.','More room for families. I shall send a welcome basket.'],
 farm:['Ah, lunch! The most important council meeting of the day.','Keep our people fed and they’ll weather almost anything.'],
 market:['The traders are already arguing about turnip prices. Splendid.','A market is the heart of a town. And a convenient source of pastries.'],
 road:['A proper pathway. My royal ankles thank you.','Roads guide invaders too, Advisor. Lure them somewhere useful!'],
 grove:['A little beauty goes a long way. I wish we had more places like this.'],
 wall:['Mind the gates. We cannot build a prison around ourselves.'],
 tower:['Magnificently pointy! Bind a familiar from the tower’s roster.','Look at that tower. Now THAT is a statement. A defensive statement.'],
 spire:['A spire! I hope the lightning knows where to go.'],
 bastion:['Our bulwark. I feel a little safer already.'],
 sanctuary:['A place to breathe. I think we all need one.']
};
root.IvyStory={story,endings,greetings,reactions};
if(typeof module!=='undefined')module.exports=root.IvyStory;
})(typeof globalThis!=='undefined'?globalThis:this);
