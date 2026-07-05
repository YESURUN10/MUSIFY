import React from 'react'
import { Outlet } from 'react-router-dom'

const Profilecontent = () => {
  return (
      <>
        <div className='h-[calc(100vh-70px)] bg-gray-50 dark:bg-slate-950 w-full overflow-y-auto transition-colors duration-300'>
        <Outlet/>
        </div>
      
      </>
  )
}

export default Profilecontent
