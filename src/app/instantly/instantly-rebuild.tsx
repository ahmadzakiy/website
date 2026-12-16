"use client"

import dynamic from "next/dynamic"
import "@/sections/ai-workflows/style.css"
import "@/sections/automate-your-outreach/style.css"
import "@/sections/connect-instantly-to-chatgpt/style.css"
import "@/sections/connect-your-tools/style.css"
import "@/sections/customer-testimonials/style.css"
import "@/sections/find-clients-instantly/style.css"
import "@/sections/footer/style.css"
import "@/sections/get-started/style.css"
import "@/sections/header-navigation/style.css"
import "@/sections/optimized-for-revenue/style.css"
import "@/sections/reach-clients-on-autopilot/style.css"
import "./instantly.css"

const HeaderNavigation = dynamic(() => import("@/sections/header-navigation/App.jsx"), {
  ssr: false,
})
const FindClientsInstantly = dynamic(() => import("@/sections/find-clients-instantly/App.jsx"), {
  ssr: false,
})
const ReachClientsOnAutopilot = dynamic(
  () => import("@/sections/reach-clients-on-autopilot/App.jsx"),
  { ssr: false },
)
const AutomateYourOutreach = dynamic(() => import("@/sections/automate-your-outreach/App.jsx"), {
  ssr: false,
})
const AiWorkflows = dynamic(() => import("@/sections/ai-workflows/App.jsx"), { ssr: false })
const ConnectYourTools = dynamic(() => import("@/sections/connect-your-tools/App.jsx"), {
  ssr: false,
})
const OptimizedForRevenue = dynamic(() => import("@/sections/optimized-for-revenue/App.jsx"), {
  ssr: false,
})
const ConnectInstantlyToChatgpt = dynamic(
  () => import("@/sections/connect-instantly-to-chatgpt/App.jsx"),
  { ssr: false },
)
const CustomerTestimonials = dynamic(() => import("@/sections/customer-testimonials/App.jsx"), {
  ssr: false,
})
const GetStarted = dynamic(() => import("@/sections/get-started/App.jsx"), { ssr: false })
const Footer = dynamic(() => import("@/sections/footer/App.jsx"), { ssr: false })

export default function InstantlyRebuild() {
  return (
    <>
      <div className="header-navigation-root">
        <HeaderNavigation />
      </div>
      <div className="find-clients-instantly-root">
        <FindClientsInstantly />
      </div>
      <div className="reach-clients-on-autopilot-root">
        <ReachClientsOnAutopilot />
      </div>
      <div className="automate-your-outreach-root">
        <AutomateYourOutreach />
      </div>
      <div className="ai-workflows-root">
        <AiWorkflows />
      </div>
      <div className="connect-your-tools-root">
        <ConnectYourTools />
      </div>
      <div className="optimized-for-revenue-root">
        <OptimizedForRevenue />
      </div>
      <div className="connect-instantly-to-chatgpt-root">
        <ConnectInstantlyToChatgpt />
      </div>
      <div className="customer-testimonials-root">
        <CustomerTestimonials />
      </div>
      <div className="get-started-root">
        <GetStarted />
      </div>
      <div className="footer-root">
        <Footer />
      </div>
    </>
  )
}
