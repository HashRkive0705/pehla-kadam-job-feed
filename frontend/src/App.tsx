import {
  ArrowDown, ArrowDownUp, ArrowRight, ArrowUpRight, BriefcaseBusiness,
  CalendarDays, ChevronDown, CircleAlert, Info, MapPin, Search,
  SlidersHorizontal, Sprout, X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { fetchJobs, type Job } from './jobs'

const dateFormat = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
})

type Results =
  | { status: 'loading' | 'error' }
  | { status: 'ready'; jobs: Job[] }

function JobCard({ job }: { job: Job }) {
  const initials = job.company.split(/\s+/).slice(0, 2).map((word) => word[0]).join('')
  return (
    <article className="job-card flex min-w-0 flex-col">
      <div className="flex items-start gap-3.5">
        <span className="company-mark" aria-hidden="true">{initials}</span>
        <div className="min-w-0">
          <h3>{job.title}</h3>
          <p className="company-name">{job.company}</p>
        </div>
      </div>
      <div className="job-meta flex flex-wrap items-center gap-x-3.5 gap-y-2">
        <span><MapPin size={15} aria-hidden="true" />{job.city}</span>
        <span><BriefcaseBusiness size={15} aria-hidden="true" />{job.experience}</span>
      </div>
      <div className="card-footer mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <time dateTime={job.posted_on}>
          <CalendarDays size={15} aria-hidden="true" />
          {dateFormat.format(new Date(job.posted_on))}
        </time>
        <a href={job.url} target="_blank" rel="noopener noreferrer"
          aria-label={`View listing for ${job.title} at ${job.company} (opens in a new tab)`}>
          View listing <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </div>
    </article>
  )
}

export function App() {
  const [input, setInput] = useState('')
  const [query, setQuery] = useState('')
  const [city, setCity] = useState('')
  const [fresherOnly, setFresherOnly] = useState(true)
  const [cities, setCities] = useState<string[]>([])
  const [cityError, setCityError] = useState(false)
  const [results, setResults] = useState<Results>({ status: 'loading' })
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    const timeout = window.setTimeout(() => setQuery(input.trim()), 250)
    return () => window.clearTimeout(timeout)
  }, [input])

  useEffect(() => {
    const controller = new AbortController()
    fetchJobs(new URLSearchParams({ fresher_only: 'false' }), controller.signal)
      .then((jobs) => {
        if (controller.signal.aborted) return
        setCities([...new Set(jobs.map((job) => job.city))].sort((a, b) => a.localeCompare(b)))
        setCityError(false)
      })
      .catch(() => {
        if (!controller.signal.aborted) setCityError(true)
      })
    return () => controller.abort()
  }, [retry])

  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams({ fresher_only: String(fresherOnly) })
    if (city) params.set('city', city)
    if (query) params.set('q', query)
    setResults({ status: 'loading' })
    fetchJobs(params, controller.signal)
      .then((jobs) => {
        if (!controller.signal.aborted) setResults({ status: 'ready', jobs })
      })
      .catch(() => {
        if (!controller.signal.aborted) setResults({ status: 'error' })
      })
    return () => controller.abort()
  }, [city, query, fresherOnly, retry])

  function clearFilters() {
    setInput('')
    setQuery('')
    setCity('')
    setFresherOnly(true)
  }

  const resetDisabled = !input && !city && fresherOnly
  const count = results.status === 'ready' ? results.jobs.length : null

  return (
    <>
      <header className="site-header">
        <div className="shell flex items-center justify-between gap-4">
          <a className="brand" href="#" aria-label="Pehla Kadam home">
            <span className="brand-mark"><Sprout size={20} aria-hidden="true" /></span>
            Pehla Kadam<span className="brand-dot">.</span>
          </a>
          <a className="header-link" href="#jobs">Browse jobs <ArrowDown size={15} aria-hidden="true" /></a>
        </div>
      </header>

      <main className="shell">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-content">
            <h1 id="hero-title">Your first job<br className="wide-break" /> <em>starts here.</em></h1>
            <p>Discover opportunities built for the beginning of your career.</p>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="art-grid" />
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />
            <div className="art-sun" />
            <div className="art-steps" />
            <div className="art-path" />
            <div className="art-arrow"><ArrowUpRight strokeWidth={1.35} /></div>
          </div>
        </section>

        <section className="finder" aria-label="Job filters">
          <form onSubmit={(event) => { event.preventDefault(); setQuery(input.trim()) }}>
            <div className="filter-main">
              <div className="field">
                <label htmlFor="job-role">Job role</label>
                <span className="field-control">
                  <Search size={19} aria-hidden="true" />
                  <input id="job-role" type="search" value={input} onChange={(event) => setInput(event.target.value)}
                    placeholder="e.g. Data Analyst" />
                </span>
              </div>
              <div className="field">
                <label htmlFor="job-city">City</label>
                <span className="field-control">
                  <MapPin size={19} aria-hidden="true" />
                  <select id="job-city" value={city} onChange={(event) => setCity(event.target.value)}>
                    <option value="">All cities</option>
                    {cities.map((name) => <option key={name} value={name}>{name}</option>)}
                  </select>
                  <ChevronDown size={16} className="select-chevron" aria-hidden="true" />
                </span>
              </div>
              <button className="primary-button" type="submit">
                Search jobs <ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>
            <div className="filter-options flex flex-wrap items-center justify-between gap-3">
              <label className="switch-label">
                <input type="checkbox" role="switch" checked={fresherOnly}
                  onChange={(event) => setFresherOnly(event.target.checked)} />
                <span className="switch-track" aria-hidden="true" />
                <span>Fresher only</span>
              </label>
              <button className="text-button" type="button" onClick={clearFilters} disabled={resetDisabled}>
                <X size={15} aria-hidden="true" /> Clear filters
              </button>
            </div>
          </form>
          {cityError && results.status !== 'error' && (
            <p className="filter-error" role="alert">
              City options couldn’t load.{' '}
              <button type="button" className="text-button" onClick={() => setRetry(retry + 1)}>Try again</button>
            </p>
          )}
        </section>

        <section id="jobs" className="results" aria-labelledby="results-heading">
          <div className="demo-note">
            <Info size={17} aria-hidden="true" />
            <span>These listings are fictional and are shown for demonstration only.</span>
          </div>
          <div className="results-heading flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="results-heading">Explore jobs</h2>
              <p role="status">
                {count !== null ? `${count} matching ${count === 1 ? 'job' : 'jobs'}`
                  : results.status === 'loading' ? 'Loading jobs…' : 'Job feed unavailable'}
              </p>
            </div>
            {count !== null && count > 0 && (
              <span className="sort-label"><ArrowDownUp size={15} aria-hidden="true" /> Newest first</span>
            )}
          </div>
          {results.status === 'loading' && (
            <div className="job-grid" aria-hidden="true">
              {[0, 1, 2].map((index) => (
                <div className="job-card skeleton" key={index}><span /><span /><span /></div>
              ))}
            </div>
          )}
          {results.status === 'error' && (
            <div className="state-panel" role="alert">
              <CircleAlert size={25} aria-hidden="true" />
              <h3>Couldn’t load jobs</h3>
              <p>Check that the API is running, then try again.</p>
              <button className="primary-button" type="button" onClick={() => setRetry(retry + 1)}>Try again</button>
            </div>
          )}
          {results.status === 'ready' && (results.jobs.length === 0 ? (
            <div className="state-panel">
              <SlidersHorizontal size={25} aria-hidden="true" />
              <h3>No jobs match these filters</h3>
              <p>Try a different job role or city to see more results.</p>
              {!resetDisabled && <button className="primary-button" type="button" onClick={clearFilters}>Clear filters</button>}
            </div>
          ) : (
            <div className="job-grid">
              {results.jobs.map((job) => <JobCard key={job.id} job={job} />)}
            </div>
          ))}
        </section>
      </main>
    </>
  )
}
