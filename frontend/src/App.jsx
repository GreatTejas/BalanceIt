import React from 'react'
import { Routes, Route, useLocation } from 'react-router' 

import HomePage from './pages/HomePage'
import AddFoodPage from './pages/AddFoodPage'
import StatsPage from './pages/StatsPage'
import AddItemPage from './pages/AddItemPage'
import ProfilePage from './pages/ProfilePage'
import LoginPage from './pages/LoginPage'

import AnimatedBackground from './animations/Animatedbackground'
import BottomNav from './components/BottomNav'

import { AuthProvider } from "./context/AuthContext";
import { ChatProvider } from "./context/ChatContext";
import ProtectedRoute from "./components/ProtectedRoute";
import NutritionChatbot from "./components/NutritionChatbot";

const App = () => {
  const location = useLocation();
  return (
    <AuthProvider>
      <ChatProvider>

      <div className="min-h-screen bg-[#080808] flex flex-col">
        <AnimatedBackground />

        <div className="flex-1">
          <Routes>

            <Route
              path="/login"
              element={<LoginPage />}
            />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <HomePage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/stats"
              element={
                <ProtectedRoute>
                  <StatsPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/add-food"
              element={
                <ProtectedRoute>
                  <AddFoodPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/add-item"
              element={
                <ProtectedRoute>
                  <AddItemPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

          </Routes>
        </div>

        {location.pathname !== "/login" && (
          <BottomNav />
        )}
        {location.pathname !== "/login" && (
          <NutritionChatbot />
        )}
      </div>

    </ChatProvider>
    </AuthProvider>
  )
}

export default App