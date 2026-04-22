import { CalendarDays, Clock, Copy, ListCheck, MoveRight, Plus } from 'lucide-react'
import { useNavigate } from '@tanstack/react-router'
import profile from '/logo192.png?url'

export default function Previous() {
  const navigate = useNavigate()
  const sessionId = 'full-stack-developer'

  return (
    <div className='mt-2.5'> 
      <div className='w-full flex flex-row justify-between items-center'>
        <div>
            <p className='bg-linear-to-b from-foreground to-foreground/50 bg-clip-text text-transparent text-2xl'>Previous Created Sessions</p>
            <p className='font-medium text-foreground/50'>Quickly access your most recent Interactions</p>
        </div>
        <div>
            <button className='flex bg-foreground border border-border rounded-md text-background items-center justify-center w-fit gap-1 px-1.5 py-1 text-sm font-semibold'>
                <Plus className='size-4'/>
                Create New Session
            </button>
        </div>
      </div>
      <div>
        {/* ul should be here  */}
        {/* card */}
        <div className="w-96 rounded-2xl border border-border bg-muted/40 px-4 py-5 shadow-sm mt-3.5">
            {/* card header */}
            <div className="flex flex-row gap-3">
                <img src={profile} alt="" className="h-12 w-12 rounded-2xl" />
                <div className="flex min-w-0 flex-col justify-between">
                    <p className="truncate text-card-foreground">Full stack developer</p>
                    <div className="flex items-center gap-1 whitespace-nowrap text-sm text-muted-foreground">
                        <CalendarDays className="size-4 shrink-0" />
                        <span>3 days ago</span>
                        <span>-</span>
                        <span>07 Jan 2026</span>
                    </div>
                </div>
            </div>
            {/* main  */}
            <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border bg-gray-500/10 px-3 py-2 shadow-sm">
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="size-4" />
                        <span>Duration</span>
                    </p>
                    <p className="mt-1 text-sm font-medium text-card-foreground">15m</p>
                </div>
                <div className="rounded-xl border border-border bg-gray-500/10 px-3 py-2 shadow-sm">
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <ListCheck className="size-4" />
                        <span>Questions</span>
                    </p>
                    <p className="mt-1 text-sm font-medium text-card-foreground">6</p>
                </div>
            </div>
            {/* open and copy & Send */}
            <div className='mt-2.5 flex flex-row justify-between items-center'>
                <button
                  type="button"
                  onClick={() =>
                    navigate({
                      to: "/session/$id",
                      params: { id: sessionId },
                    })
                  }
                  className='flex bg-foreground border border-border rounded-md text-background items-center justify-center w-22 py-0.5 gap-1'
                >
                    <span className='mb-1'>Open</span>
                    <MoveRight/>
                </button>

                <div className='flex bg-gray-500/10 border border-border rounded-md text-foreground/80 items-center justify-center w-22 py-2 gap-1'>
                    <Copy className='size-5'/>
                    <span className='mb-1 text-sm'>Copy</span>
                </div>
                
            </div>
        </div>
      </div>
    </div>
  )
}
