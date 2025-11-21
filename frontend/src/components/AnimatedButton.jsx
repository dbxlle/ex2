export default function AnimatedButton({children, onClick, className=''}){
  return (
    <button onClick={onClick} className={"px-4 py-2 rounded-xl shadow-md transform transition-transform active:scale-95 " + className}>
      {children}
    </button>
  )
}
