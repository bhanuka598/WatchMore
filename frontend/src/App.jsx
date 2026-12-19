import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'
import { Sidebar } from 'lucide-react'
import MainLayout from './layouts/MainLayout'
import Dashboard from './pages/Dashboard'

function App() {
  return (
    <MainLayout title='Dashboard'>
      <Dashboard />
    </MainLayout>
  )
}

export default App
