import { useMemo, useState } from 'react'

const EVENTS = [
  'Anatomy and Physiology',
  'Botany',
  'Designer Genes',
  'Disease Detectives',
  'Water Quality',
  'Astronomy',
  'Dynamic Planet',
  'Remote Sensing',
  'Rocks and Minerals',
  'Chemistry Lab',
  'Circuit Lab',
  'Forensics',
  'Hovercraft',
  'Protein Modeling',
  'Thermodynamics',
  'Boomilever',
  'Electric Vehicle',
  'Mission Possible',
  'Wright Stuff',
  'Codebusters',
  'Engineering CAD',
  'Experimental Design',
  'Ping-Pong Parachute',
]

// Row 0 = 6th place ... Row 5 = 1st place. Point value = place number (lower total wins).
const PLACES = ['6th', '5th', '4th', '3rd', '2nd', '1st']
const PLACE_POINTS = [6, 5, 4, 3, 2, 1]

function makeEmptyAwards() {
  return PLACES.map(() => EVENTS.map(() => ''))
}

function App() {
  const [awards, setAwards] = useState(makeEmptyAwards)
  const [naAvgByTeam, setNaAvgByTeam] = useState({})

  const handleCellChange = (placeIdx, eventIdx, value) => {
    setAwards((prev) => {
      const next = prev.map((row) => row.slice())
      next[placeIdx][eventIdx] = value
      return next
    })
  }

  const handleNaAvgChange = (team, value) => {
    setNaAvgByTeam((prev) => ({ ...prev, [team]: value }))
  }

  const teamStats = useMemo(() => {
    const teams = new Map()

    for (let placeIdx = 0; placeIdx < PLACES.length; placeIdx++) {
      for (let eventIdx = 0; eventIdx < EVENTS.length; eventIdx++) {
        const raw = awards[placeIdx][eventIdx].trim()
        if (!raw) continue
        if (!teams.has(raw)) {
          teams.set(raw, { placeCounts: new Array(PLACES.length).fill(0) })
        }
        teams.get(raw).placeCounts[placeIdx] += 1
      }
    }

    const rows = Array.from(teams.entries()).map(([team, { placeCounts }]) => {
      const total = placeCounts.reduce(
        (sum, count, idx) => sum + count * PLACE_POINTS[idx],
        0
      )
      const placed = placeCounts.reduce((sum, count) => sum + count, 0)
      const nas = EVENTS.length - placed
      const naAvgRaw = naAvgByTeam[team] ?? ''
      const naAvg = parseFloat(naAvgRaw)
      const estTotal = total + (Number.isFinite(naAvg) ? naAvg * nas : 0)

      return { team, placeCounts, total, nas, naAvgRaw, estTotal }
    })

    rows.sort((a, b) => a.team.localeCompare(b.team))
    return rows
  }, [awards, naAvgByTeam])

  return (
    <div className="page">
      <header className="page-header">
        <h1>Science Olympiad Awards Ceremony Tracker</h1>
      </header>

      <main className="content">
        <section className="info-box">
          <h2>How to use this tracker</h2>
          <ol>
            <li>
              As each event's placements are announced, type a short, unique identifier for
              the team in the cell where its place (row) meets the event (column) — e.g.{' '}
              <span className="place-oval place-1">B</span> for the Blue team or{' '}
              <span className="place-oval place-5">Ta</span> for Tampa. Use the exact same
              identifier for a team every time it appears.
            </li>
            <li>Leave a cell blank if that place hasn't been announced yet.</li>
            <li>
              The Team Standings table below fills in automatically as you type, tallying
              each team's placements and Total score (lower is better, as in real Science
              Olympiad scoring).
            </li>
            <li>
              For events a team hasn't placed top 6 in, enter a guess in "Est. NA Avg." to see
              a projected "Est. Total" once all events are accounted for.
            </li>
          </ol>
        </section>

        <section>
          <h2>Award Table</h2>
          <p className="section-hint">
            Enter each team's identifier in the cell for the place it earned in each event.
          </p>
          <div className="table-scroll">
            <table className="award-table">
              <thead>
                <tr>
                  <th className="sticky-col">Places</th>
                  {EVENTS.map((event) => (
                    <th key={event}>{event}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PLACES.map((place, placeIdx) => (
                  <tr key={place}>
                    <th className="sticky-col row-label">
                      <span className={`place-oval place-${PLACE_POINTS[placeIdx]}`}>
                        {place}
                      </span>
                    </th>
                    {EVENTS.map((event, eventIdx) => (
                      <td key={event}>
                        <input
                          type="text"
                          value={awards[placeIdx][eventIdx]}
                          onChange={(e) =>
                            handleCellChange(placeIdx, eventIdx, e.target.value)
                          }
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2>Team Standings</h2>
          {teamStats.length === 0 ? (
            <p className="section-hint">
              Enter team results in the award table above to see standings here.
            </p>
          ) : (
            <div className="table-scroll">
              <table className="standings-table">
                <thead>
                  <tr>
                    <th>Team</th>
                    {PLACES.map((place, placeIdx) => (
                      <th key={place}>
                        <span className={`place-oval place-${PLACE_POINTS[placeIdx]}`}>
                          {place}s
                        </span>
                      </th>
                    ))}
                    <th>Total</th>
                    <th>NAs</th>
                    <th>Est. NA Avg.</th>
                    <th>Est. Total</th>
                  </tr>
                </thead>
                <tbody>
                  {teamStats.map((row) => (
                    <tr key={row.team}>
                      <th className="row-label">{row.team}</th>
                      {row.placeCounts.map((count, idx) => (
                        <td key={PLACES[idx]}>{count}</td>
                      ))}
                      <td>{row.total}</td>
                      <td>{row.nas}</td>
                      <td>
                        <input
                          type="number"
                          value={row.naAvgRaw}
                          onChange={(e) => handleNaAvgChange(row.team, e.target.value)}
                        />
                      </td>
                      <td>{row.estTotal}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default App
