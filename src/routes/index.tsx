import { createFileRoute } from '@tanstack/react-router'
import CreateOptions from '#/components/dashboard/Createptions'
import Previous from '#/components/dashboard/Previous'

export const Route = createFileRoute('/')({ component: App })

function App() {
  return (
    <div className='px-7 py-3'>
    <CreateOptions/>
    <Previous/>
    </div>
  )
}
