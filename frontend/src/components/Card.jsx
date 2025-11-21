// frontend/src/components/Card.jsx
import React, { useState } from 'react'

export default function Card({ card = {}, onClick, small=false }) {
  const [flipped, setFlipped] = useState(false)

  function handleClick(e){
    e.stopPropagation()
    // flip first, then call onClick if provided
    setFlipped((s) => !s)
    if (onClick) onClick(card)
  }

  return (
    <div
      onClick={handleClick}
      className={
        `card-3d ${small ? 'w-20 h-32' : 'w-28 h-40'} cursor-pointer perspective` 
      }
      title={card?.type || 'Card'}
    >
      <div className={`card-inner relative w-full h-full transform transition-transform duration-500 ${flipped ? 'rotate-y-180' : ''}`}>
        {/* front */}
        <div className="card-face card-front absolute inset-0 rounded-2xl shadow-xl overflow-hidden flex flex-col">
          <div className="h-2/3 flex items-center justify-center text-sm font-semibold tracking-wide px-2">
            <div className="text-white/95 text-center select-none">
              {card?.label || card?.type || 'MYSTERY'}
            </div>
          </div>
          <div className="h-1/3 bg-gradient-to-t from-white/5 to-transparent px-3 py-2 flex items-end">
            <div className="text-xs text-white/70">Tap to flip • {card?.rarity || ''}</div>
          </div>
        </div>

        {/* back */}
        <div className="card-face card-back absolute inset-0 rounded-2xl shadow-inner bg-gradient-to-br from-indigo-500 to-pink-500 rotate-y-180 flex items-center justify-center text-sm font-bold text-white">
          <div className="p-2 text-center">
            {card?.backLabel || 'Explosion Kitten'}
          </div>
        </div>
      </div>

      <style jsx>{`
        .perspective { perspective: 900px; }
        .card-3d { transform-style: preserve-3d; }
        .card-inner { transform-style: preserve-3d; }
        .card-face { backface-visibility: hidden; -webkit-backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
        .card-back { transform: rotateY(180deg); }
      `}</style>
    </div>
  )
}
