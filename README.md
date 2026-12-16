# Floating Islands Bar

The [Omarchy](https://omarchy.org) bar as floating islands. Each section is a
rounded capsule of its own that grows and shrinks with the widgets in it.

![Floating Islands Bar](preview.png)

It is a full bar replacement built on the stock bar from Omarchy 4.6.1, so the
widgets, gestures, and settings you have keep working:

- Every section: `left`, `centerBegin`, `center`, `centerEnd`, `right`, and `tray`
- All four screen edges, with islands on vertical bars too
- Opaque, glassy, and clear backgrounds
- Dragging widgets between sections, and dragging the bar to another edge
- Panels, toasts, and tiled windows clear the islands instead of covering them

| Glassy | Vertical |
|---|---|
| ![Glassy islands](screenshots/glassy.png) | ![Vertical islands](screenshots/vertical.png) |

## Install

Needs Omarchy 4.6 or newer. There are no other dependencies.

```bash
omarchy plugin add https://github.com/skoom21/omarchy-floating-islands.git
omarchy bar use skoom.bar
```

Your bar layout stays as it is. Only the `bar.id` setting changes.

## Usage

Use the `omarchy bar` commands as you would with the stock bar:

```bash
omarchy bar position left
omarchy bar background glassy
omarchy bar move omarchy.weather --section centerEnd
```

### Island settings

Add an `islands` object under `bar` in `~/.config/omarchy/shell.json`. All of
it is optional, and changes apply when you save.

```json
{
  "bar": {
    "islands": { "gap": 7, "padding": 12, "scale": 1.1, "radius": -1 }
  }
}
```

| Setting | Default | Range | What it does |
|---|---|---|---|
| `gap` | `7` | 0 to 40 | Space around the islands |
| `padding` | `12` | 0 to 40 | Space inside an island's two ends |
| `scale` | `1.1` | 1 to 2 | Island thickness, as a multiple of the stock bar's |
| `radius` | `-1` | -1 to 60 | Corner radius. `-1` makes a full capsule |

### Switching to a flush bar

The `flat-bar` toggle switches between islands and the stock flush strip
without changing bars:

```bash
omarchy-toggle flat-bar && omarchy-shell -q omarchy.bar syncStyle
```

To have that in the Omarchy menu under Style, add this to
`~/.config/omarchy/extensions/omarchy-menu.jsonc`:

```jsonc
"style.bar.islands": {
  "label": "Floating Islands",
  "action": "omarchy-toggle flat-bar && omarchy-shell -q omarchy.bar syncStyle",
  "checked": "[[ ! -f \"$HOME/.local/state/omarchy/toggles/flat-bar\" ]]"
}
```

## Remove

```bash
omarchy bar reset
omarchy plugin remove skoom.bar
rm -f ~/.local/state/omarchy/toggles/flat-bar
```

The first command goes back to the stock bar. The last one clears the flush
bar flag, if you ever set it.

## Troubleshooting

**The stock bar shows instead.** The shell falls back to it when a bar fails to
load, usually after an Omarchy update. This shows why:

```bash
journalctl --user -b -t omarchy-shell | grep skoom.bar
```

**The bar is there but has no widgets.** This is an Omarchy bug that affects
every replacement bar, reported in
[omacom/omarchy#12516](https://github.com/omacom/omarchy/issues/12516). If the
shell reads `shell.json` while it is empty, it switches to the stock bar for a
moment. That removes the replacement bar along with the widgets it was showing,
so the bar comes back empty. Editors and scripts that write the file in place
can cause it.

Run `omarchy restart shell` to get the widgets back. To avoid it, change
settings with the `omarchy bar` commands, or write a new file and move it over
`shell.json`. Keep a copy of `shell.json` too, since the shell can save its
defaults over your settings after reading an empty file
([#12990](https://github.com/omacom/omarchy/issues/12990)).

## Development

`Bar.qml` and `BarModel.js` come from Omarchy's `shell/plugins/bar`, at the
release named in `UPSTREAM`. The islands are the `IslandSections` and `Island`
components in `Bar.qml`, and `Islands.js` holds their settings and geometry.

To merge a newer Omarchy release and check the result:

```bash
scripts/sync-upstream
node --test tests/
omarchy plugin validate .
/usr/lib/qt6/bin/qmllint -I "$OMARCHY_PATH/shell" Bar.qml
omarchy restart shell
```

The plugin runs inside the Omarchy shell with your user permissions. The bar makes
no network requests. `scripts/sync-upstream` downloads the stock bar's source
from GitHub, and only runs when you run it.

## License

MIT. Based on the Omarchy bar, copyright David Heinemeier Hansson. See
[LICENSE](LICENSE).
