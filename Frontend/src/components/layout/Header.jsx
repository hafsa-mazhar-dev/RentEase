import { Link } from "react-router-dom"
import "../../styles/header.css"

export default function Header() {
  return (
    <header className="site-header">
      <Link className="site-header-brand" to="/">RentEase</Link>
      <nav className="site-header-nav" aria-label="Main navigation">
        <Link to="/listings">Find a place</Link>
        <Link to="/auth">Log in</Link>
      </nav>
    </header>
  )
}
