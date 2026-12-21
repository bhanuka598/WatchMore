import { Routes, Route } from 'react-router-dom'

import MainLayout from './layouts/MainLayout'

import Dashboard from './pages/Dashboard'
import AddMovie from './pages/AddMovie'
import MovieDetails from './pages/MovieDetails'
import Movies from './pages/Movies'
import Watchlist from './pages/Watchlist'
import Watched from './pages/Watched'
import Favorites from './pages/Favorites'
import Statistics from './pages/Statistics'

function App() {
  return (
    <Routes>

      <Route element={<MainLayout />}>

        <Route path='/' element={<Dashboard />} />

        <Route path='/movies/new' element={<AddMovie />} />

        <Route path='/movies/:id/edit' element={<AddMovie />} />

        <Route path='/movies/:id' element={<MovieDetails />} />

        <Route path='/movies' element={<Movies />} />

        <Route path='/watchlist' element={<Watchlist />} />

        <Route path='/watched' element={<Watched />} />

        <Route path='/favorites' element={<Favorites />} />

        <Route path='/statistics' element={<Statistics />} />

      </Route>

    </Routes>
  )
}

export default App
