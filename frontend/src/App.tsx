import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import MapPage from './pages/MapPage'
import Insights from './pages/Insights'
import CountryPage from './pages/CountryPage'
import Simulator from './pages/Simulator'
import Priority from './pages/Priority'
import Equity from './pages/Equity'
import Target from './pages/Target'
import Agent from './pages/Agent'
import Method from './pages/Method'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/insights" element={<Insights />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/country/:code" element={<CountryPage />} />
        <Route path="/simulate" element={<Simulator />} />
        <Route path="/priority" element={<Priority />} />
        <Route path="/equity" element={<Equity />} />
        <Route path="/target" element={<Target />} />
        <Route path="/ask" element={<Agent />} />
        <Route path="/method" element={<Method />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
