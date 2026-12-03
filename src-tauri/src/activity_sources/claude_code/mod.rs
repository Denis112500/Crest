//! The Claude Code activity: what a running Claude Code session is doing, from its hook events,
//! and its permission requests, answered from the pill.

mod claude_code_activity_source;
mod claude_code_always_allow_offer;
mod claude_code_api_error_line;
mod claude_code_hook_event;
mod claude_code_hook_event_intake;
mod claude_code_hook_registration;
mod claude_code_hooks_change_preview;
mod claude_code_integration_switch;
mod claude_code_permission_action_wording;
mod claude_code_permission_alert;
mod claude_code_permission_answer;
mod claude_code_permission_answering_switch;
mod claude_code_permission_description;
mod claude_code_permission_file_path;
mod claude_code_permission_queue;
mod claude_code_permission_tool_call_listing;
mod claude_code_running_subagents;
mod claude_code_session_list;
mod claude_code_session_title;
mod claude_code_session_tracker;
mod claude_code_settings_backups;
mod claude_code_settings_change;
mod claude_code_settings_file;
mod claude_code_status_message;
mod claude_code_status_thread;
mod claude_code_tool_summary;
mod claude_code_transcript_continuation;
mod claude_code_tracked_session;
mod claude_code_transcript_interrupt;
mod claude_code_transcript_title_lookup;
mod claude_code_transcript_usage_limit;
mod claude_code_transcript_watch;
mod claude_code_turn_prompt_line;
mod claude_code_turn_steps;
mod claude_code_turn_summary;
mod claude_code_usage_limit_wait;
mod last_path_part;
mod markdown_inline_markup;
mod markdown_prose_paragraphs;
mod transcript_end_text;
mod transcript_tail_reader;
mod visible_text_shaping;

pub use claude_code_hook_event::{
    add_session_project_folder, CLAUDE_CODE_PROJECT_FOLDER_VARIABLE, PERMISSION_REQUEST_HOOK_EVENT,
};
pub use claude_code_integration_switch::{
    change_claude_code_permission_answering, turn_claude_code_integration_off, turn_claude_code_integration_on,
};
pub use claude_code_permission_answering_switch::ClaudeCodePermissionAnsweringSwitch;
pub use claude_code_settings_backups::{
    claude_code_settings_backup_folder, describe_claude_code_settings_copies, ClaudeCodeSettingsCopies,
};
pub use claude_code_settings_change::{
    preview_claude_code_settings_change, remove_crest_hooks_from_claude_code_settings, ClaudeCodeSettingsChange,
    ClaudeCodeSettingsChangeOutcome, ClaudeCodeSettingsChangePreview,
};
pub use claude_code_settings_file::claude_code_settings_file_path;
