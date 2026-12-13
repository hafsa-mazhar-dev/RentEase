import { Route, Routes } from "react-router-dom"
import Footer from "./components/layout/Footer.jsx"
import Header from "./components/layout/Header.jsx"
import Auth from "./pages/Auth.jsx"
import Home from "./pages/Home.jsx"
import ListingDetails from "./pages/ListingDetails.jsx"
import Listings from "./pages/Listings.jsx"
import StudentDashboard from "./pages/StudentDashboard.jsx"

export default function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/listings" element={<Listings />} />
        <Route path="/listings/:id" element={<ListingDetails />} />
      </Routes>
      <Footer />
    </>
  )
}
