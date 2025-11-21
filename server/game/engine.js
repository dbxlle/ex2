const { createDeck, shuffle } = require('./deck')

class Game {
  constructor(room){
    this.room = room;
    this.deck = [];
    this.discard = [];
    this.hands = {}; // playerId -> [cards]
    this.turnOrder = [];
    this.currentIndex = 0;
    this.started = false;
  }

  start(){
    const players = this.room.players.map(p => p.id);
    this.turnOrder = [...players];
    // prepare deck with one explode per player - 1
    this.deck = createDeck();
    // add explode cards equal to players - 1 (simple demo)
    const explodeCount = Math.max(1, players.length - 1);
    for(let i=0;i<explodeCount;i++) this.deck.push({type: 'explode'});
    shuffle(this.deck);
    // deal 4 cards to each player + 1 defuse if they don't have
    players.forEach(pid => this.hands[pid] = []);
    for(let r=0;r<4;r++){
      players.forEach(pid => {
        const c = this.deck.pop();
        this.hands[pid].push(c);
      });
    }
    // ensure each player has a defuse; if not, give one from deck or create
    players.forEach(pid => {
      if(!this.hands[pid].some(c=>c.type==='defuse')){
        const def = this.deck.findIndex(c=>c.type==='defuse');
        if(def>=0) this.hands[pid].push(...this.deck.splice(def,1));
        else this.hands[pid].push({type:'defuse'});
      }
    });
    this.started = true;
    this.room.game = this;
  }

  getCurrentPlayerId(){ return this.turnOrder[this.currentIndex] }

  playCard(playerId, card){
    // very simplified: if player plays 'normal', nothing special, if 'defuse' remove explode when drawn, etc.
    const hand = this.hands[playerId] || [];
    const idx = hand.findIndex(c=>c.type===card.type);
    if(idx<0) return { error: 'card-not-in-hand' };
    // remove from hand and put to discard
    const played = hand.splice(idx,1)[0];
    this.discard.push(played);

    // basic card effects demo
    if(played.type === 'see'){
      const peek = this.deck.slice(-3);
      return { event: 'see', peek };
    }
    if(played.type === 'skip'){
      // skip next player
      this.currentIndex = (this.currentIndex + 1) % this.turnOrder.length;
      return { event: 'skip' };
    }
    // after playing, draw a card
    const drawn = this.deck.pop();
    if(!drawn){
      return { event: 'no-cards' };
    }
    if(drawn.type === 'explode'){
      // check for defuse in hand
      const defIdx = hand.findIndex(c=>c.type==='defuse');
      if(defIdx>=0){
        // auto-consume defuse and place explode back into deck at random spot
        hand.splice(defIdx,1);
        this.deck.splice(Math.floor(Math.random()*this.deck.length),0,{type:'explode'});
        return { event: 'defused', player: playerId };
      } else {
        // player exploded - eliminate from turnOrder
        const eliminated = playerId;
        this.turnOrder = this.turnOrder.filter(p=>p!==eliminated);
        delete this.hands[eliminated];
        if(this.currentIndex >= this.turnOrder.length) this.currentIndex = 0;
        return { event: 'exploded', player: eliminated };
      }
    } else {
      // add drawn to player's hand
      hand.push(drawn);
      return { event: 'drawn', card: drawn };
    }
  }
}

module.exports = Game
