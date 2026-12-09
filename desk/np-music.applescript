-- Вывод: app|||state|||name|||artist|||position|||duration|||artPath|||trackId
set sep to "|||"
tell application "Music"
	set pState to player state as string
	if pState is "stopped" then return "none"
	set t to current track
	set tid to persistent ID of t
	set artPath to (POSIX path of (path to library folder from user domain)) & "Caches/ubersicht-art/" & tid & ".jpg"
	try
		do shell script "test -f " & quoted form of artPath
	on error
		try
			do shell script "mkdir -p ~/Library/Caches/ubersicht-art"
			set d to raw data of artwork 1 of t
			set fh to open for access (POSIX file artPath) with write permission
			set eof fh to 0
			write d to fh
			close access fh
			do shell script "sips -Z 160 " & quoted form of artPath & " >/dev/null 2>&1"
		on error
			try
				close access (POSIX file artPath)
			end try
		end try
	end try
	return "Music" & sep & pState & sep & (name of t) & sep & (artist of t) & sep & (player position as string) & sep & (duration of t as string) & sep & "file:" & artPath & sep & tid
end tell
