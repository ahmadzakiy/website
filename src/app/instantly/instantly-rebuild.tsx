"use client"

import AiWorkflows from "@/sections/ai-workflows/App.jsx"
import AutomateYourOutreach from "@/sections/automate-your-outreach/App.jsx"
import ConnectInstantlyToChatgpt from "@/sections/connect-instantly-to-chatgpt/App.jsx"
import ConnectYourTools from "@/sections/connect-your-tools/App.jsx"
import CustomerTestimonials from "@/sections/customer-testimonials/App.jsx"
import FindClientsInstantly from "@/sections/find-clients-instantly/App.jsx"
import Footer from "@/sections/footer/App.jsx"
import GetStarted from "@/sections/get-started/App.jsx"
import HeaderNavigation from "@/sections/header-navigation/App.jsx"
import OptimizedForRevenue from "@/sections/optimized-for-revenue/App.jsx"
import ReachClientsOnAutopilot from "@/sections/reach-clients-on-autopilot/App.jsx"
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
