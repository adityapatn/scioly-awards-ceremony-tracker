# Science Olympiad Awards Ceremony Tracker

[Check out the website!](https://adityapatn.github.io/scioly-awards-ceremony-tracker/)

A React website for tracking Science Olympiad tournament results at the awards ceremony. Input event placements as they are announced to estimate final team placements for the tournament.

I hope you find it useful!

## How It Works

As each event's placements are announced, type a short, unique identifier for the team in the cell where its place (row) meets the event (column) (e.g. "T" for Tesla, "Ra" for Raisbeck). Use the exact same identifier for a team every time it appears.

The Team Standings table below fills in automatically as you type, tallying each team's placements and Total number of points (lower is better).

For events a team hasn't placed top 6 in, enter an estimate for their non-top-6 average placement in "Est. NA Avg." to see their estimated total points.

## Options

Use the "Number of placements shown" field to change how many places are tracked per event (1-10, default 6) — this updates both the Award Table and Team Standings table.