B="$LOCALAPPDATA/Programs/Blender/blender-5.3.1-windows-x64/blender.exe"
python photo.py && python height.py
"$B" -b -noaudio --python make.py 2>&1 | grep -E "Error|line|trous|jacket"; for w in j t; do "$B" -b -noaudio --python drape.py -- $w 2>&1 | grep -E "MOVE|Error" & done; wait
