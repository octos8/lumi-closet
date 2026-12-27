# Writes ../figure.bin and refreshes the test page.
cd "$(dirname "$0")"; "$LOCALAPPDATA/Programs/Blender/blender-5.3.1-windows-x64/blender.exe" -b -noaudio --python export.py 2>&1 | grep -E "Error|line [0-9]|^jacket|^slacks|^neck|^hand|BYTES|cuff"
