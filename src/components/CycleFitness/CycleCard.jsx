import React from 'react'
import { editIcon, play } from '../../assets'

function CycleCard({cycle}) {
  return (
    <div className='lg:w-full w-max'>
        <div className='flex justify-between items-center mb-2'>
            <h2 className='text-[#0A1857] font-[Playfair_Display] text-lg font-semibold'>{cycle.name}</h2>
            <img src={editIcon} alt="Edit" />
        </div>
        <div className='flex flex-col gap-2 bg-[#ECEFF4] rounded-[13px]'>
            <img src={cycle.image} alt={cycle.name} className='rounded-tl-[13px] rounded-tr-[13px] w-[325px] h-[151px]' />
            <div className='flex justify-between items-center p-3'>
                <div className='flex items-center gap-2'>
                    <button className='bg-[#0A1857] w-8 h-8 rounded-full flex justify-center items-center'>
                        <img src={play} alt="Play icon" />
                    </button>
                    <h3 className='text-[#0A1857] text-sm font-medium'>{cycle.exercise}</h3>
                </div>
                <button className='bg-[#0A1857] text-white font-[Inter] text-xs font-medium rounded-full py-2 px-3'>Start Session</button>
            </div>
        </div>
      
    </div>
  )
}

export default CycleCard
