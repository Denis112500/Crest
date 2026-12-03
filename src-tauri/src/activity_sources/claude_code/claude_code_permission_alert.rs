//! What the pill shows for a permission request: the folder, the request in words, and what
//! "Always allow" would save, worked out once when the request arrives. Questions for the user
//! are never shown; they stay in Claude Code.

use serde::Serialize;
use serde_json::Value;

use crate::activity_sources::claude_code::claude_code_always_allow_offer::{find_always_allow_offer, ClaudeCodeAlwaysAllowOffer};
use crate::activity_sources::claude_code::claude_code_hook_event::ClaudeCodeHookEvent;
use crate::activity_sources::claude_code::claude_code_permission_description::{
    describe_permission_request, ClaudeCodePermissionDescription,
};
use crate::activity_sources::claude_code::claude_code_permission_file_path::PermissionRequestFolders;
use crate::activity_sources::claude_code::last_path_part::find_last_path_part;

/// Claude Code sends these through the permission hook too, but they are questions for the user:
/// AskUserQuestion's choices and ExitPlanMode's plan can't be shown in the pill, and Allow would
/// answer them unseen (AskUserQuestion verified by testing, 2026-10-12; ExitPlanMode by analogy).
pub const TOOLS_ANSWERED_ONLY_IN_CLAUDE_CODE: [&str; 2] = ["AskUserQuestion", "ExitPlanMode"];

/// The request the pill shows (mirrored in `claudeCodeStatusTypes.ts`).
#[derive(Clone, Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ClaudeCodePermissionAlert {
    /// Sent back with the click, so it can only answer this request.
    pub request_id: u64,
    pub project_folder_name: String,
    pub request_description: ClaudeCodePermissionDescription,
    /// Requests behind this one, from any session ("+1 waiting").
    pub other_waiting_request_count: usize,
    /// What "Always allow" would save; `None` hides the button.
    pub always_allow_offer: Option<ClaudeCodeAlwaysAllowOffer>,
}

/// The parts of an alert that belong to the request itself, kept while it waits.
pub struct ShownPermissionRequest {
    project_folder_name: String,
    request_description: ClaudeCodePermissionDescription,
    always_allow_offer: Option<ClaudeCodeAlwaysAllowOffer>,
}

pub fn is_answered_only_in_claude_code(tool_name: Option<&str>) -> bool {
    tool_name.is_some_and(|tool_name| TOOLS_ANSWERED_ONLY_IN_CLAUDE_CODE.contains(&tool_name))
}

impl ShownPermissionRequest {
    /// `home_folder`: files there are shown as "~\…".
    pub fn from_hook_event(hook_event: &ClaudeCodeHookEvent, home_folder: Option<&str>) -> Self {
        let request_description = describe_permission_request(
            hook_event.tool_name.as_deref().unwrap_or_default(),
            hook_event.tool_input.as_ref(),
            &PermissionRequestFolders { project_folder: hook_event.session_project_folder(), home_folder },
        );
        Self {
            project_folder_name: hook_event.session_project_folder().and_then(find_last_path_part).unwrap_or_default().to_string(),
            always_allow_offer: find_offer_for_whole_request(hook_event, &request_description),
            request_description,
        }
    }

    pub fn always_allow_offer(&self) -> Option<&ClaudeCodeAlwaysAllowOffer> {
        self.always_allow_offer.as_ref()
    }

    pub fn to_alert(&self, request_id: u64, other_waiting_request_count: usize) -> ClaudeCodePermissionAlert {
        ClaudeCodePermissionAlert {
            request_id,
            project_folder_name: self.project_folder_name.clone(),
            request_description: self.request_description.clone(),
            other_waiting_request_count,
            always_allow_offer: self.always_allow_offer.clone(),
        }
    }
}

/// A request the pill can't show in full can only be denied there, so it gets no offer either.
fn find_offer_for_whole_request(
    hook_event: &ClaudeCodeHookEvent,
    request_description: &ClaudeCodePermissionDescription,
) -> Option<ClaudeCodeAlwaysAllowOffer> {
    let is_request_cut = match request_description {
        ClaudeCodePermissionDescription::Command { is_command_cut, .. } => *is_command_cut,
        ClaudeCodePermissionDescription::ToolCall { is_call_cut, .. } => *is_call_cut,
        ClaudeCodePermissionDescription::Action { .. } => false,
    };
    let shown_command = hook_event.tool_input.as_ref().and_then(|input| input.get("command")).and_then(Value::as_str);
    (!is_request_cut).then(|| find_always_allow_offer(hook_event.permission_suggestions.as_ref(), shown_command)).flatten()
}
