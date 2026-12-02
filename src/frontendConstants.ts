// Pill dimensions in CSS (logical) pixels: the single source of truth. They become CSS
// variables (pillDimensionCssVariables.ts) and are sent to Rust for the window size and
// the interactive area, so the drawn pill and the window can never disagree.
export const PILL_COMPACT_LOGICAL_WIDTH = 220;
export const PILL_COMPACT_LOGICAL_HEIGHT = 36;
// The compact pill grows by this much while a companion sits next to the main activity: only
// its mark (the `>_` or a tiny cover) at the rounded end, no divider and no word (milestone F,
// mockup option B); one pill height, so the end stays as round as the start.
export const PILL_COMPANION_MARK_LOGICAL_WIDTH = 36;
// The open pill is a dashboard: one tile per activity, side by side, with a thin divider
// between them (layout A, decided 2026-10-12), wide and shallow (design spec, Gauges). A peek or
// an alert is a single tile.
export const PILL_DASHBOARD_TILE_LOGICAL_WIDTH = 400;
export const PILL_DASHBOARD_TILE_DIVIDER_LOGICAL_WIDTH = 1;
// One tile per activity source that exists (music, Claude Code). A third source needs a decision
// first: three tiles would be 1202 wide.
export const PILL_DASHBOARD_MAX_TILE_COUNT = 2;
export const PILL_DASHBOARD_MAX_LOGICAL_WIDTH =
  PILL_DASHBOARD_MAX_TILE_COUNT * PILL_DASHBOARD_TILE_LOGICAL_WIDTH +
  (PILL_DASHBOARD_MAX_TILE_COUNT - 1) * PILL_DASHBOARD_TILE_DIVIDER_LOGICAL_WIDTH;
// The permission alert is one tile of its own width: wide and shallow, so a long command needs
// fewer rows (about 70 characters per row at 560, 45 at the old 380).
export const CLAUDE_CODE_PERMISSION_ALERT_LOGICAL_WIDTH = 560;
// The widest the open pill's content ever gets: the full dashboard or the alert.
export const PILL_EXPANDED_MAX_CONTENT_LOGICAL_WIDTH = Math.max(
  PILL_DASHBOARD_MAX_LOGICAL_WIDTH,
  CLAUDE_CODE_PERMISSION_ALERT_LOGICAL_WIDTH,
);
// The open pill is as tall as its tallest tile (each view set reports its own height), up to
// this much; the window is sized for it. 220 since CC.2: three done sessions, each with its
// summary line, plus "+N more" (200 before).
export const PILL_EXPANDED_MAX_LOGICAL_HEIGHT = 220;
export const MUSIC_EXPANDED_LOGICAL_HEIGHT = 128;
export const NOTHING_TO_SHOW_EXPANDED_LOGICAL_HEIGHT = 96;
// The idle tile (nothing on, opened from the top edge): the same height as the mockup (P.3b).
export const IDLE_EXPANDED_LOGICAL_HEIGHT = 96;

// The open Claude Code view: a header, one row per listed session (at most 3, decided in Rust's
// CLAUDE_CODE_LISTED_SESSION_MAX_COUNT), then "+N more". Its height is calculated from these
// (calculateClaudeCodeExpandedHeight.ts), so the CSS gets the same numbers; 3 rows + "+N more"
// = 172, and 220 with a summary line under each, inside PILL_EXPANDED_MAX_LOGICAL_HEIGHT.
export const CLAUDE_CODE_EXPANDED_LOGICAL_PADDING = 18;
export const CLAUDE_CODE_EXPANDED_HEADER_LOGICAL_HEIGHT = 22;
export const CLAUDE_CODE_EXPANDED_SECTION_LOGICAL_GAP = 12;
export const CLAUDE_CODE_SESSION_ROW_LOGICAL_HEIGHT = 22;
// The dim line from Claude's final answer under a done row (CC.2).
export const CLAUDE_CODE_SESSION_TURN_SUMMARY_LOGICAL_HEIGHT = 16;
// One line of an unfolded row's steps (CC.3); the row shows the newest steps that fit.
export const CLAUDE_CODE_TURN_STEP_LOGICAL_HEIGHT = 16;
export const CLAUDE_CODE_SESSION_ROW_LOGICAL_GAP = 4;
export const CLAUDE_CODE_UNLISTED_SESSIONS_LOGICAL_HEIGHT = 16;

// The permission alert: the same padding, header and gaps as above, then the request in a box
// with this inner padding (a command wraps and shows up to 3 rows, scrolling past that), then
// the "Always allow" line when there is one, then the buttons. 3 rows = 180, and 218 with a
// 2-row "Always allow" line, inside PILL_EXPANDED_MAX_LOGICAL_HEIGHT
// (calculateClaudeCodePermissionAlertHeight.ts adds it up).
export const CLAUDE_CODE_PERMISSION_DESCRIPTION_LINE_LOGICAL_HEIGHT = 18;
export const CLAUDE_CODE_PERMISSION_DESCRIPTION_LOGICAL_PADDING = 6;
export const CLAUDE_CODE_PERMISSION_DESCRIPTION_LOGICAL_PADDING_INLINE = 10;
export const CLAUDE_CODE_PERMISSION_COMMAND_MAX_VISIBLE_ROWS = 3;
// The command box always keeps room for its thin scrollbar, so the text's width (and with it
// the row estimate in estimateClaudeCodeCommandRowCount.ts) is the same with or without one.
export const CLAUDE_CODE_PERMISSION_COMMAND_SCROLLBAR_LOGICAL_WIDTH = 6;
// Only if the page can't measure the command font: narrower than any monospace font at its
// size (Cascadia Mono 12 px is about 7), so the row estimate errs high.
export const CLAUDE_CODE_COMMAND_FALLBACK_CHARACTER_LOGICAL_WIDTH = 6;
// At some display scales a box scrolled to the end stops a fraction of a pixel short of it.
export const CLAUDE_CODE_COMMAND_SCROLL_END_LOGICAL_TOLERANCE = 1;
export const CLAUDE_CODE_PERMISSION_BUTTON_LOGICAL_HEIGHT = 32;
// The line naming what "Always allow" saves sits close above the buttons it explains. More than
// 2 rows won't fit the open pill's height; such an offer shows no "Always allow" at all, since a
// rule that can't be read whole must not be saved from here.
export const CLAUDE_CODE_ALWAYS_ALLOW_SCOPE_LINE_LOGICAL_HEIGHT = 16;
export const CLAUDE_CODE_ALWAYS_ALLOW_SCOPE_MAX_ROWS = 2;
export const CLAUDE_CODE_ALWAYS_ALLOW_SCOPE_LOGICAL_GAP = 6;
// A pixel of rounding at some display scales must not count as a cut-off line.
export const CLAUDE_CODE_ALWAYS_ALLOW_SCOPE_LAYOUT_LOGICAL_TOLERANCE = 1;
// The row estimate lays the words out on a row this much narrower than the real one, so small
// differences between canvas and page text measuring make it err high, not cut the line.
export const CLAUDE_CODE_ALWAYS_ALLOW_SCOPE_ESTIMATE_LOGICAL_MARGIN = 8;
// Allow / Deny ignore clicks this long after the alert becomes visible, so a click meant for
// whatever was under the pointer can't land on them (decided 2026-10-10).
export const CLAUDE_CODE_PERMISSION_BUTTON_ARMING_DELAY_MILLISECONDS = 500;

// The Visor's shoulders curve from the screen edge into its sides; they stick out this far on
// each side of the pill, so the window and the interactive area must include them.
export const PILL_NOTCH_SHOULDER_LOGICAL_WIDTH = 16;

// How far the Visor's sides slope inward from top to bottom. Open, the pill is wider than its
// tiles by this much on each side and the tiles sit inside it, so no content runs into the
// sloped sides (the alert's buttons did, 2026-10-14).
export const PILL_VISOR_COMPACT_LOGICAL_SLOPE = 8;
export const PILL_VISOR_EXPANDED_LOGICAL_SLOPE = 16;

// The underglow (the pill's light falling onto the screen) spreads this far beside and below
// the pill. Windows only draws inside the interactive area (SetWindowRgn), so the area must
// include it; kept small, because Crest also takes the clicks there (decided 2026-10-14).
// designTokens.css keeps the glow's offset and blur inside this margin.
export const PILL_UNDERGLOW_LOGICAL_MARGIN = 12;

// The window always has the largest open size (the widest content, plus the Visor's slopes,
// shoulders and the underglow) and never moves or resizes; only its interactive area changes
// (see calculatePillInteractiveArea.ts). The glide doesn't overshoot, so no spare room is needed.
export const PILL_WINDOW_LOGICAL_WIDTH =
  PILL_EXPANDED_MAX_CONTENT_LOGICAL_WIDTH +
  2 * (PILL_VISOR_EXPANDED_LOGICAL_SLOPE + PILL_NOTCH_SHOULDER_LOGICAL_WIDTH + PILL_UNDERGLOW_LOGICAL_MARGIN);
export const PILL_WINDOW_LOGICAL_HEIGHT = PILL_EXPANDED_MAX_LOGICAL_HEIGHT + PILL_UNDERGLOW_LOGICAL_MARGIN;

export const PILL_MORPH_DURATION_MILLISECONDS = 560;
// Fade-and-shrink when the pill hides, and the reverse when it appears.
export const PILL_CONCEAL_DURATION_MILLISECONDS = 260;
// If the browser skips the transitionend event (e.g. nothing actually changed), the
// collapse or hide is finished by a timer this long after the animation should have ended.
export const PILL_MORPH_END_FALLBACK_SLACK_MILLISECONDS = 100;

// The pointer must rest this long before the pill opens, so moving the mouse past it doesn't.
export const PILL_HOVER_EXPAND_DELAY_MILLISECONDS = 150;
export const PILL_COLLAPSE_DELAY_AFTER_POINTER_LEAVES_MILLISECONDS = 350;
export const PILL_ATTENTION_PEEK_DURATION_MILLISECONDS = 4000;
// Claude Code's news (done, cancelled, denied, a usage limit, an error) is a line to read, not just a
// cover: it stays open longer before the pill goes back to the music (CC.1 fixes, 2026-10-23).
export const CLAUDE_CODE_NEWS_PEEK_DURATION_MILLISECONDS = 8000;

// How long a change of the pill's light takes: the sweep carrying new colours along the edge,
// and the fade of a strength-only change (pause). The sweep's end commits the new colours.
export const PILL_LIGHT_SWEEP_DURATION_MILLISECONDS = 900;
export const PILL_LIGHT_FADE_DURATION_MILLISECONDS = 400;
// A new status line from Claude Code sweeps the light at most this often: it changes every few
// seconds while Claude Code works, and each sweep repaints the blurred light for 900 ms.
export const PILL_LIGHT_STATUS_SWEEP_MIN_GAP_MILLISECONDS = 8000;

// The song's position is redrawn once per whole second of the song (playbackPositionTicker.ts),
// not at the monitor's refresh rate (at 239 Hz, CSS-animated bars once cost about 35% of a CPU
// core), and only while it's seen and playing. The open ring is 258 px around, so a 3-minute song
// moves it about 1.4 px a step; the closed ring is 75 px around (about 0.4 px). The timer wakes
// this long after the second begins, so the clock already reads the new second.
export const PLAYBACK_POSITION_REDRAW_AFTER_WHOLE_SECOND_MILLISECONDS = 5;
// The idle tile's clock is redrawn once a minute while seen (idleClockTicker.ts), this long after
// the minute begins, so the clock already reads the new minute.
export const IDLE_CLOCK_REDRAW_AFTER_WHOLE_MINUTE_MILLISECONDS = 50;

// The cover gauge: the cover in a ring that shows the song's progress (design spec, Gauges).
// Box, cover and ring radius in logical pixels; the ring's stroke width too.
export const COVER_GAUGE_COMPACT_GEOMETRY = { boxSize: 26, coverSize: 18, ringRadius: 12, ringWidth: 1.6 };
export const COVER_GAUGE_COMPANION_GEOMETRY = { boxSize: 24, coverSize: 16, ringRadius: 11, ringWidth: 1.5 };
export const COVER_GAUGE_EXPANDED_GEOMETRY = { boxSize: 88, coverSize: 70, ringRadius: 41, ringWidth: 2.5 };

// The ring's colours come from the cover, drawn once per track into a canvas this small (three
// thirds of 8 × 8 pixels each are averaged), then made more vivid and kept in a lightness range
// where they read on black without glaring.
export const ALBUM_ART_RING_SAMPLE_LOGICAL_WIDTH = 24;
export const ALBUM_ART_RING_SAMPLE_LOGICAL_HEIGHT = 8;
export const ALBUM_ART_RING_SATURATION_BOOST = 1.3;
export const ALBUM_ART_RING_MIN_LIGHTNESS = 0.55;
export const ALBUM_ART_RING_MAX_LIGHTNESS = 0.75;

// The system-volume slider in the open music tile (V.1, decided 2026-10-17). It closes by itself
// this long after it was last touched, never while the pointer is on it.
export const SYSTEM_VOLUME_SLIDER_AUTO_CLOSE_MILLISECONDS = 4000;
// Opening slides the line under the pointer (the speaker moves to the row's start), so the line
// ignores clicks this long after opening: a quick second click meant to close can't set the
// volume (decided 2026-10-17; same length as the Allow / Deny arming).
export const SYSTEM_VOLUME_SLIDER_ARMING_DELAY_MILLISECONDS = 500;
// While dragging, the level goes to Rust at most this often (each step is a Core Audio call and a
// notification to every app watching the volume); the drag's last position always follows.
export const SYSTEM_VOLUME_SET_MIN_INTERVAL_MILLISECONDS = 50;
// One mouse-wheel notch over the open slider (Windows' volume keys also step 2 %, unverified).
export const SYSTEM_VOLUME_WHEEL_STEP_PERCENT = 2;
// How far one notch of an ordinary wheel reports, per `WheelEvent.deltaMode`. Smaller deltas (a
// touchpad, a smooth wheel) add up to this before the volume moves. 100 px per notch is what
// Chromium (WebView2) reports on Windows at 100 % scaling, 3 lines is Windows' default (both
// unverified); a page scroll counts as one notch.
export const SYSTEM_VOLUME_WHEEL_NOTCH_PIXELS = 100;
export const SYSTEM_VOLUME_WHEEL_NOTCH_LINES = 3;
export const SYSTEM_VOLUME_WHEEL_NOTCH_PAGES = 1;
// From this level up the speaker shows two sound waves, below it one.
export const SYSTEM_VOLUME_SPEAKER_TWO_WAVES_FROM_LEVEL = 0.5;
