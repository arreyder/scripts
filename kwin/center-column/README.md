# center-column — 3x2 grid tiling for KWin (Plasma 6)

Adds a Shift layer on top of KWin's built-in Meta+arrow quick tiling: a
3-column x 2-row grid (thirds wide, full or half height) per screen.

| Key | Untiled window | Already in the grid |
|---|---|---|
| Meta+Shift+Up | center column, full height | full -> top half; bottom half -> full |
| Meta+Shift+Down | center column, full height | full -> bottom half; top half -> full |
| Meta+Shift+Left | left third, full height | step one column left; past the edge -> rightmost column of the screen to the left |
| Meta+Shift+Right | right third, full height | step one column right; past the edge -> leftmost column of the screen to the right |

Grid state is derived from window geometry (48px tolerance), so a manually
resized window is treated as untiled.

## Install

```sh
kpackagetool6 --type=KWin/Script -i kwin/center-column   # or copy to ~/.local/share/kwin/scripts/
kwriteconfig6 --file kwinrc --group Plugins --key center-columnEnabled true
qdbus6 org.kde.KWin /KWin reconfigure
```

Meta+Shift+Left/Right are bound by default to KWin's "Move Window to
Next/Previous Screen". Unbind those (System Settings -> Shortcuts -> KWin)
or the grid's Left/Right shortcuts won't register; edge-wrapping in the grid
covers moving windows between screens. From a shell:

```sh
for a in "Window to Next Screen:Move Window to Next Screen" "Window to Previous Screen:Move Window to Previous Screen"; do
  busctl --user call org.kde.kglobalaccel /kglobalaccel org.kde.KGlobalAccel \
    setForeignShortcutKeys 'asa(ai)' 4 kwin "${a%%:*}" KWin "${a#*:}" 0
done
```

Then disable/re-enable the script (or log out and back in) so it picks up the keys.
