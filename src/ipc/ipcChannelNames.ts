// Names shared with Rust. Commands must match a `#[tauri::command]` function name;
// events, kinds and actions must match `src-tauri/src/ipc_channel_names.rs`.
export const PLACE_PILL_WINDOW_COMMAND = "place_pill_window_at_top_center";
export const REVEAL_PILL_WINDOW_COMMAND = "reveal_pill_window";
export const CONCEAL_PILL_WINDOW_COMMAND = "conceal_pill_window";
export const SET_PILL_INTERACTIVE_AREA_COMMAND = "set_pill_interactive_area";
export const GET_CURRENT_PILL_ARRANGEMENT_COMMAND = "get_current_pill_arrangement";
export const GET_CURRENT_PILL_VISIBILITY_COMMAND = "get_current_pill_visibility";
export const RELEASE_PILL_TOP_EDGE_OPENING_COMMAND = "release_pill_top_edge_opening";
export const PERFORM_ACTIVITY_ACTION_COMMAND = "perform_activity_action";
export const FOCUS_ACTIVITY_COMMAND = "focus_activity";
export const GET_CURRENT_SYSTEM_VOLUME_COMMAND = "get_current_system_volume";
export const SET_SYSTEM_VOLUME_LEVEL_COMMAND = "set_system_volume_level";
// Settings window only (see src-tauri/capabilities/settings_window.json).
export const READ_CREST_BUILD_DESCRIPTION_COMMAND = "read_crest_build_description";
export const READ_LAUNCH_AT_LOGIN_SETTING_COMMAND = "read_launch_at_login_setting";
export const CHANGE_LAUNCH_AT_LOGIN_SETTING_COMMAND = "change_launch_at_login_setting";
export const LIST_PILL_DISPLAY_OPTIONS_COMMAND = "list_pill_display_options";
export const CHOOSE_PILL_DISPLAY_COMMAND = "choose_pill_display";
export const READ_CLOSED_PILL_KEPT_HIDDEN_SETTING_COMMAND = "read_closed_pill_kept_hidden_setting";
export const CHANGE_CLOSED_PILL_KEPT_HIDDEN_SETTING_COMMAND = "change_closed_pill_kept_hidden_setting";
export const LIST_ALLOWED_PLAYER_OPTIONS_COMMAND = "list_allowed_player_options";
export const CHANGE_ALLOWED_PLAYERS_COMMAND = "change_allowed_players";
export const CHANGE_SHOW_EVERY_PLAYER_COMMAND = "change_show_every_player";
export const READ_CLAUDE_CODE_INTEGRATION_SETTING_COMMAND = "read_claude_code_integration_setting";
export const PREVIEW_CLAUDE_CODE_SWITCH_CHANGE_COMMAND = "preview_claude_code_switch_change";
export const CHANGE_CLAUDE_CODE_INTEGRATION_SETTING_COMMAND = "change_claude_code_integration_setting";
export const CHANGE_CLAUDE_CODE_PERMISSION_ANSWERING_SETTING_COMMAND = "change_claude_code_permission_answering_setting";
export const SHOW_CLAUDE_CODE_SETTINGS_COPIES_COMMAND = "show_claude_code_settings_copies";

export const PILL_ARRANGEMENT_CHANGED_EVENT = "pill-arrangement-changed";
export const PILL_VISIBILITY_CHANGED_EVENT = "pill-visibility-changed";
export const PILL_DISPLAY_CHANGED_EVENT = "pill-display-changed";
export const SYSTEM_VOLUME_CHANGED_EVENT = "system-volume-changed";
export const PILL_POINTER_RESTED_EVENT = "pill-pointer-rested";

export const MUSIC_ACTIVITY_KIND = "music";
export const MUSIC_TOGGLE_PLAY_PAUSE_ACTION = "toggle-play-pause";
export const MUSIC_NEXT_TRACK_ACTION = "next-track";
export const MUSIC_PREVIOUS_TRACK_ACTION = "previous-track";

export const CLAUDE_CODE_ACTIVITY_KIND = "claude-code";
// Followed by the request's id, so a click can only answer the request it was shown for.
export const CLAUDE_CODE_ALLOW_PERMISSION_ACTION_PREFIX = "allow-permission:";
export const CLAUDE_CODE_DENY_PERMISSION_ACTION_PREFIX = "deny-permission:";
// Allow, and hand Claude Code's own suggested rule back so it saves it (CC.5).
export const CLAUDE_CODE_ALWAYS_ALLOW_PERMISSION_ACTION_PREFIX = "always-allow-permission:";
// The "×" on a session's row, followed by its session id.
export const CLAUDE_CODE_DISMISS_SESSION_ACTION_PREFIX = "dismiss-session:";
