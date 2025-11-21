function shuffle(arr){
  for(let i=arr.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr;
}

function createDeck(){
  // minimalistic deck for demo: 'defuse', 'explode', 'skip', 'see-the-future', 'attack', 'normal'
  const cards = [];
  for(let i=0;i<4;i++) cards.push({type: 'normal'});
  for(let i=0;i<2;i++) cards.push({type: 'defuse'});
  for(let i=0;i<2;i++) cards.push({type: 'skip'});
  for(let i=0;i<1;i++) cards.push({type: 'see'});
  for(let i=0;i<1;i++) cards.push({type: 'attack'});
  // one explode will be inserted later based on players (game will insert enough)
  return shuffle(cards);
}

module.exports = { createDeck, shuffle }
