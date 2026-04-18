import { createFileRoute } from '@tanstack/react-router'
import img from "public/logo192.png"

export const Route = createFileRoute('/')({ component: App })

function App() {
  return (
    <main className="page-wrap px-4 pb-8 pt-14">
        <div>
          Header
        </div>
        <div>
          <div>
            <div> 
              Create a new Interview
            </div>
            <div>
              <img src={img} alt="img" />
              <div>
                <div>Start Interview</div>
                <p>Create a interview with agent</p>
              </div>
              Get Started 
            </div>
          </div>
          <div>
            <div>Previously Created Interviews</div>
            <p>Quickly access your most recent sessions</p>
          </div>
        </div>
    </main>
  )
}
