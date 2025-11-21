import React, {useEffect, useState} from 'react'
import { socket } from './lib/socket'
import Lobby from './components/Lobby'
import RoomView from './components/RoomView'

export default function App(){
  const [connected, setConnected] = useState(false)
  const [rooms, setRooms] = useState([])
  const [name, setName] = useState('Player' + Math.floor(Math.random()*1000))
  const [currentRoom, setCurrentRoom] = useState(null)
  const [chat, setChat] = useState([])
  const [message, setMessage] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [newRoomName, setNewRoomName] = useState('')

  useEffect(()=>{
    socket.connect()
    socket.on('connect', ()=> setConnected(true))
    socket.on('disconnect', ()=> setConnected(false))
    socket.on('lobby.rooms', r => setRooms(r))
    socket.on('room.joined', room => { setCurrentRoom(room); setChat([]) })
    socket.on('room.chat', msg => setChat(c => [...c, msg]))
    socket.on('room.updated', room => setCurrentRoom(room))
    socket.on('game.state', room => setCurrentRoom(room))

    socket.emit('lobby.list')

    return ()=>{
      socket.off()
      socket.disconnect()
    }
  },[])

  function createRoom(){
    const nameRoom = newRoomName.trim() || ('Room-' + Math.floor(Math.random()*1000))
    socket.emit('lobby.create', { name: nameRoom, playerName: name })
    setShowCreate(false)
    setNewRoomName('')
  }
  function joinRoom(id){ socket.emit('lobby.join', { roomId: id, playerName: name }) }
  function leaveRoom(){ if(currentRoom) socket.emit('room.leave', { roomId: currentRoom.id }) }
  function sendMessage(){ if(!message.trim()) return; socket.emit('room.chat.send', { roomId: currentRoom.id, text: message.trim(), from: name }); setMessage('') }
  function startGame(){ socket.emit('room.start', { roomId: currentRoom.id }) }
  function playCard(card){ socket.emit('room.play_card', { roomId: currentRoom.id, card }) }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-700 to-pink-500 text-white p-6">
      <div className="max-w-6xl mx-auto bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1">
          <h1 className="text-2xl font-extrabold">Explosion Kitten Online</h1>
          <p className="mt-2 text-sm text-white/80">Lobby & rooms — demo UI</p>

          <div className="mt-4">
            <Lobby rooms={rooms} onCreate={()=>setShowCreate(true)} onJoin={joinRoom} name={name} setName={setName} />
          </div>

          <div className="mt-4 text-sm text-white/80">Connection: {connected ? 'online' : 'offline'}</div>
        </div>

        <div className="md:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">{currentRoom ? currentRoom.name : 'No room selected'}</h3>
              <div className="text-sm text-white/70">{currentRoom ? `Players: ${currentRoom.players?.length || 0}` : 'Select or create a room to join'}</div>
            </div>
            <div className="flex gap-2">
              {currentRoom && <button onClick={leaveRoom} className="px-3 py-1 bg-red-500 rounded-lg">Leave</button>}
              {currentRoom && <button onClick={startGame} className="px-3 py-1 bg-green-500 rounded-lg">Start Game</button>}
            </div>
          </div>

          <div className="mt-4">
            {currentRoom ? <RoomView room={currentRoom} chat={chat} onSend={sendMessage} message={message} setMessage={setMessage} onLeave={leaveRoom} onStart={startGame} onPlayCard={playCard} /> : <div className="text-center text-white/70">No room — join or create to play</div>}
          </div>
        </div>
      </div>

      {showCreate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
          <div className="bg-white text-black rounded-xl p-6 w-96">
            <h4 className="text-lg font-semibold">Create new room</h4>
            <input value={newRoomName} onChange={e=>setNewRoomName(e.target.value)} className="mt-3 w-full p-2 rounded-lg" placeholder="Room name" />
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={()=>setShowCreate(false)} className="px-3 py-1">Cancel</button>
              <button onClick={createRoom} className="px-3 py-1 bg-indigo-600 text-white rounded-lg">Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
