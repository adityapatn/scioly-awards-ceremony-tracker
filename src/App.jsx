import { useMemo, useRef, useState } from 'react'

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

const MIN_PLACEMENTS = 1
const MAX_PLACEMENTS = 10
const DEFAULT_PLACEMENTS = 6

function ordinal(n) {
  const suffixes = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return `${n}${suffixes[(v - 20) % 10] || suffixes[v] || suffixes[0]}`
}

// awards[v - 1] holds the row of entries for place value v (1st..10th), independent of
// how many placements are currently shown, so shrinking/growing the count never loses data.
function makeEmptyAwards() {
  return Array.from({ length: MAX_PLACEMENTS }, () => EVENTS.map(() => ''))
}

function App() {
  const [awards, setAwards] = useState(makeEmptyAwards)
  const [naAvgByTeam, setNaAvgByTeam] = useState({})
  const [numPlacements, setNumPlacements] = useState(DEFAULT_PLACEMENTS)
  const awardInputRefs = useRef({})

  // Descending from numPlacements to 1, matching the table's top-to-bottom (worst-to-best) order.
  const placeValues = useMemo(
    () => Array.from({ length: numPlacements }, (_, i) => numPlacements - i),
    [numPlacements]
  )

  const defaultNaAvg = numPlacements + 1

  const handleNumPlacementsChange = (value) => {
    const parsed = parseInt(value, 10)
    if (Number.isNaN(parsed)) return
    const clamped = Math.min(MAX_PLACEMENTS, Math.max(MIN_PLACEMENTS, parsed))
    const newMin = clamped + 1
    setNumPlacements(clamped)
    setNaAvgByTeam((prev) => {
      let changed = false
      const next = { ...prev }
      for (const [team, raw] of Object.entries(prev)) {
        const num = parseFloat(raw)
        if (Number.isFinite(num) && num < newMin) {
          next[team] = String(newMin)
          changed = true
        }
      }
      return changed ? next : prev
    })
  }

  const handleCellChange = (placeValue, eventIdx, value) => {
    setAwards((prev) => {
      const next = prev.map((row) => row.slice())
      next[placeValue - 1][eventIdx] = value
      return next
    })
  }

  const setAwardInputRef = (placeValue, eventIdx) => (el) => {
    awardInputRefs.current[`${placeValue}:${eventIdx}`] = el
  }

  const focusAwardInput = (placeValue, eventIdx) => {
    awardInputRefs.current[`${placeValue}:${eventIdx}`]?.focus()
  }

  const handleAwardKeyDown = (e, rowIdx, placeValue, eventIdx) => {
    if (e.key === 'Enter') {
      if (rowIdx + 1 < placeValues.length) {
        e.preventDefault()
        focusAwardInput(placeValues[rowIdx + 1], eventIdx)
      } else if (eventIdx + 1 < EVENTS.length) {
        e.preventDefault()
        focusAwardInput(placeValues[0], eventIdx + 1)
      }
    } else if (e.key === 'Tab' && !e.shiftKey) {
      if (eventIdx + 1 < EVENTS.length) {
        e.preventDefault()
        focusAwardInput(placeValue, eventIdx + 1)
      } else if (rowIdx + 1 < placeValues.length) {
        e.preventDefault()
        focusAwardInput(placeValues[rowIdx + 1], 0)
      }
    }
  }

  const handleNaAvgChange = (team, value) => {
    setNaAvgByTeam((prev) => {
      const next = { ...prev }
      if (value === '') {
        delete next[team]
      } else {
        next[team] = value
      }
      return next
    })
  }

  // Corrects on blur rather than on every keystroke, so typing a multi-digit
  // number (e.g. "10") isn't clobbered by clamping while the first digit alone
  // is still below the minimum.
  const handleNaAvgBlur = (team, value) => {
    if (value === '') return
    const num = parseFloat(value)
    if (Number.isFinite(num) && num < defaultNaAvg) {
      setNaAvgByTeam((prev) => ({ ...prev, [team]: String(defaultNaAvg) }))
    }
  }

  const teamStats = useMemo(() => {
    const teams = new Map()

    for (const placeValue of placeValues) {
      const row = awards[placeValue - 1]
      for (let eventIdx = 0; eventIdx < EVENTS.length; eventIdx++) {
        const raw = row[eventIdx].trim()
        if (!raw) continue
        if (!teams.has(raw)) {
          teams.set(raw, new Map())
        }
        const counts = teams.get(raw)
        counts.set(placeValue, (counts.get(placeValue) ?? 0) + 1)
      }
    }

    const rows = Array.from(teams.entries()).map(([team, counts]) => {
      const placeCounts = placeValues.map((placeValue) => counts.get(placeValue) ?? 0)
      const total = placeValues.reduce(
        (sum, placeValue, idx) => sum + placeCounts[idx] * placeValue,
        0
      )
      const placed = placeCounts.reduce((sum, count) => sum + count, 0)
      const nas = EVENTS.length - placed
      const naAvgRaw = naAvgByTeam[team] ?? String(defaultNaAvg)
      const naAvg = parseFloat(naAvgRaw)
      const estTotal = total + (Number.isFinite(naAvg) ? naAvg * nas : 0)

      return { team, placeCounts, total, nas, naAvgRaw, estTotal }
    })

    const byEstTotal = rows.slice().sort((a, b) => a.estTotal - b.estTotal)
    const rankByTeam = new Map(byEstTotal.map((row, idx) => [row.team, idx + 1]))
    rows.forEach((row) => {
      row.estTotalRank = rankByTeam.get(row.team)
    })

    rows.sort((a, b) => a.team.localeCompare(b.team))
    return rows
  }, [awards, naAvgByTeam, placeValues, defaultNaAvg])

  return (
    <div className="page">
      <header className="page-header">
        <h1>Science Olympiad Awards Ceremony Tracker</h1>
      </header>

      <main className="content">
        <section>
          <h2>How to use this tracker</h2>
          <ol>
            <li>
              As each event's placements are announced, type a short, unique identifier for the team in the cell where its place (row) meets the event (column) (e.g. "T" for Tesla, "Ra" for Raisbeck). Use the exact same identifier for a team every time it appears.
            </li>
            <li>
              The Team Standings table below fills in automatically as you type, tallying each team's placements and Total number of points (lower is better).
            </li>
            <li>
              For events a team hasn't placed top 6 in, enter an estimate for their non-top-6 average placement in "Est. NA Avg." to see their estimated total points.
            </li>
          </ol>
        </section>

        <section>
          <h2>Options</h2>
          <label className="option-field">
            Number of placements shown
            <input
              type="number"
              min={MIN_PLACEMENTS}
              max={MAX_PLACEMENTS}
              value={numPlacements}
              onChange={(e) => handleNumPlacementsChange(e.target.value)}
            />
          </label>
        </section>

        <section>
          <h2>Award Table</h2>
          <p className="section-hint">Enter each team's identifier in the cell for the place it earned in each event.</p>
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
                {placeValues.map((placeValue, rowIdx) => (
                  <tr key={placeValue}>
                    <th className="sticky-col row-label">
                      <span className={`place-oval place-${placeValue}`}>
                        {ordinal(placeValue)}
                      </span>
                    </th>
                    {EVENTS.map((event, eventIdx) => (
                      <td key={event} className="input-cell">
                        <input
                          type="text"
                          ref={setAwardInputRef(placeValue, eventIdx)}
                          value={awards[placeValue - 1][eventIdx]}
                          onChange={(e) =>
                            handleCellChange(placeValue, eventIdx, e.target.value)
                          }
                          onKeyDown={(e) => handleAwardKeyDown(e, rowIdx, placeValue, eventIdx)}
                          onFocus={(e) => e.target.select()}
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
            <p className="section-hint">Enter team results in the award table above to see standings here.</p>
          ) : (
            <div className="table-scroll">
              <table className="standings-table">
                <thead>
                  <tr>
                    <th>Team</th>
                    {placeValues.map((placeValue) => (
                      <th key={placeValue}>
                        <span className={`place-oval place-${placeValue}`}>
                          {ordinal(placeValue)}s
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
                        <td key={placeValues[idx]}>{count}</td>
                      ))}
                      <td>{row.total}</td>
                      <td>{row.nas}</td>
                      <td className="input-cell">
                        <input
                          type="number"
                          min={defaultNaAvg}
                          value={row.naAvgRaw}
                          onChange={(e) => handleNaAvgChange(row.team, e.target.value)}
                          onBlur={(e) => handleNaAvgBlur(row.team, e.target.value)}
                          onFocus={(e) => e.target.select()}
                        />
                      </td>
                      <td>
                        {row.estTotalRank <= numPlacements ? (
                          <span className={`place-oval place-${row.estTotalRank}`}>
                            {row.estTotal}
                          </span>
                        ) : (
                          row.estTotal
                        )}
                      </td>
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
