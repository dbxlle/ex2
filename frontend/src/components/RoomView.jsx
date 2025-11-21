import React, {useState} from 'react'
import Card from './Card'

export default function RoomView({room, chat, onSend, message, setMessage, onLeave, onStart, onPlayCard}){
  const [selected, setSelected] = useState(null)
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="md:col-span-2">
        <div className="mb-3 text-sm text-white/80">Game area</div>
        <div className="h-64 bg-white/5 rounded-lg p-4">
          {/* Placeholder board */}
          <div className="mb-3">Board</div>
          <div className="flex gap-3 overflow-auto">
            {(room?.game?.deckPreview || []).map((c,i) => <Card key={i} card={c} onClick={(card)=>onPlayCard(card)}/>)}
          </div>
        </div>
      </div>
      <div>
        <div className="text-sm font-semibold mb-2">Players</div>
        <div className="space-y-2">
          {room?.players?.map(p => (
            <div key={p.id} className="flex items-center gap-2 bg-white/3 p-2 rounded-lg">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">{p.name[0]}</div>
              <div>
                <div className="font-medium">{p.name}</div>
                <div className="text-xs text-white/70">{p.id}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="md:col-span-3">
        <div className="bg-white/5 rounded-lg p-3">
          <div className="h-36 overflow-auto mb-3 space-y-2">
            {chat.map((c,i)=> <div key={i}><span className="font-semibold">{c.from}:</span> {c.text}</div>)}
          </div>
          <div className="flex gap-2">
            <input value={message} onChange={e=>setMessage(e.target.value)} placeholder="Say something..." className="flex-1 rounded-lg p-2 text-black"/>
            <button onClick={onSend} className="px-4 py-2 bg-indigo-600 rounded-lg">Send</button>
            <button onClick={onStart} className="px-4 py-2 bg-green-500 rounded-lg">Start</button>
            <button onClick={onLeave} className="px-4 py-2 bg-red-500 rounded-lg">Leave</button>
          </div>
        </div>
      </div>
    </div>
  )
}
