import React from 'react'
import { Routes, Route,BrowserRouter } from 'react-router'
import HomePage from './pages/HomePage'
import AddFoodPage from './pages/AddFoodPage'
import StatsPage from './pages/StatsPage'
import AddItemPage from './pages/AddItemPage'
import ProfilePage from './pages/ProfilePage'
import AnimatedBackground from './animations/Animatedbackground'
import BottomNav from './components/BottomNav'

const App = () => {
  return (
    <div className="min-h-screen bg-[#080808] flex flex-col">
      <AnimatedBackground />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route path="/add-food" element={<AddFoodPage />} />
          <Route path="/add-item" element={<AddItemPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Routes>
      </div>
      <BottomNav />
    </div>
  )
}

export default App
