-- Вывод: app|||state|||name|||artist|||position|||duration|||artURL|||trackId
set sep to "|||"
tell application "Spotify"
	set pState to player state as string
	if pState is "stopped" then return "none"
	set t to current track
	return "Spotify" & sep & pState & sep & (name of t) & sep & (artist of t) & sep & (player position as string) & sep & ((duration of t) / 1000 as string) & sep & (artwork url of t) & sep & (id of t)
end tell
