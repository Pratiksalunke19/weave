import { Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Landing from './components/Landing'
import Deposit from './components/Deposit'
import Dashboard from './components/Dashboard'
import Vaults from './components/Vaults'

export default function App() {
  return (
    <>
      <Header />
      <main className="page-content">
        <div className="app-container">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/deposit" element={<Deposit />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/vaults" element={<Vaults />} />
          </Routes>
        </div>
      </main>
    </>
  )
}
