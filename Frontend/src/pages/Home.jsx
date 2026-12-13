import SearchForm from "../components/search/SearchForm.jsx"
import "../styles/home.css"

export default function Home() {
  return (
    <main className="home-page">
      <section className="home-intro">
        <div>
          <p className="intro-label">STUDENT LIVING, MADE SIMPLE.</p>
          <h1>
            A room to land.<br />
            Room to grow.
          </h1>
          <p>
            Find a place near campus, within your budget.<br />
            From your first semester to your next chapter, feel a little more at home.
          </p>
        </div>
        <img
          src="/auth-room.jpg"
          alt="Sunlit bedroom with a bed and study desk"
          width="624"
          height="504"
        />
      </section>
      <SearchForm />
    </main>
  )
}
