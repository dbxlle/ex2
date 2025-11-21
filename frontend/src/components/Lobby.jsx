import React from 'react'

export default function Lobby({rooms, onCreate, onJoin, name, setName}){
  return (
    <div>
      <div className="mb-3">
        <label className="text-xs">Display name</label>
        <input value={name} onChange={e => setName(e.target.value)} className="mt-1 w-full rounded-lg p-2 text-black"/>
      </div>
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-lg font-semibold">Rooms</h3>
        <button onClick={onCreate} className="px-3 py-1 rounded bg-indigo-600">Create</button>
      </div>
      <div className="space-y-3 max-h-64 overflow-auto">
        {rooms.length === 0 && <div className="text-sm text-white/70">No rooms yet</div>}
        {rooms.map(r => (
          <div key={r.id} className="bg-white/5 p-3 rounded-lg flex justify-between items-center">
            <div>
              <div className="font-medium">{r.name}</div>
              <div className="text-xs text-white/70">Players: {r.players?.length || 0}/{r.capacity||8}</div>
            </div>
            <div>
              <button onClick={() => onJoin(r.id)} className="px-3 py-1 rounded bg-green-500">Join</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
