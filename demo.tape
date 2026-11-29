# Records the README demo GIF. Uses the built-in demo feed, never a real one.
# Re-record with:  vhs demo.tape
Output assets/demo.gif

Require duely

Set Shell "bash"
Set FontSize 17
Set Width 1180
Set Height 640
Set Padding 26
Set Theme "Catppuccin Mocha"
Set TypingSpeed 55ms
Set WindowBar Colorful

# Clean prompt, no link underlines, then start recording.
Hide
Type "export PS1='\[\e[1;35m\]❯\[\e[0m\] ' DUELY_LINKS=0 && clear"
Enter
Show

# 1. The main view.
Sleep 600ms
Type "duely --demo"
Sleep 400ms
Enter
Sleep 5s

# 2. Just one course.
Type "clear"
Enter
Type "duely --demo --course CP264"
Sleep 400ms
Enter
Sleep 3.5s

# 3. One line, for your shell prompt.
Type "clear"
Enter
Type "duely --demo --next"
Sleep 400ms
Enter
Sleep 2.5s
