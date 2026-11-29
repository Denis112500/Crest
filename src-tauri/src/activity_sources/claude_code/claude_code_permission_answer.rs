//! The pill's answers to a permission request: reading the action the alert's buttons send, and
//! the JSON the waiting hook prints for Claude Code (code.claude.com/docs/en/hooks).

use serde_json::json;

use crate::activity_sources::claude_code::claude_code_always_allow_offer::ClaudeCodeAlwaysAllowOffer;
use crate::activity_sources::claude_code::claude_code_hook_event::PERMISSION_REQUEST_HOOK_EVENT;
use crate::ipc_channel_names::{
    CLAUDE_CODE_ALLOW_PERMISSION_ACTION_PREFIX, CLAUDE_CODE_ALWAYS_ALLOW_PERMISSION_ACTION_PREFIX,
    CLAUDE_CODE_DENY_PERMISSION_ACTION_PREFIX,
};

/// Claude reads this as the reason for the deny.
const PILL_DENY_MESSAGE: &str = "The user denied this from Crest.";

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ClaudeCodePermissionAnswer {
    Allow,
    /// Allow, and let Claude Code save the rules it suggested itself.
    AlwaysAllow,
    Deny,
}

const PERMISSION_ACTION_PREFIXES: [(&str, ClaudeCodePermissionAnswer); 3] = [
    (CLAUDE_CODE_ALLOW_PERMISSION_ACTION_PREFIX, ClaudeCodePermissionAnswer::Allow),
    (CLAUDE_CODE_ALWAYS_ALLOW_PERMISSION_ACTION_PREFIX, ClaudeCodePermissionAnswer::AlwaysAllow),
    (CLAUDE_CODE_DENY_PERMISSION_ACTION_PREFIX, ClaudeCodePermissionAnswer::Deny),
];

/// `"allow-permission:7"` → (Allow, 7); anything else is `None`.
pub fn parse_permission_action(activity_action: &str) -> Option<(ClaudeCodePermissionAnswer, u64)> {
    PERMISSION_ACTION_PREFIXES.iter().find_map(|(action_prefix, permission_answer)| {
        let request_id_text = activity_action.strip_prefix(action_prefix)?;
        Some((*permission_answer, request_id_text.parse().ok()?))
    })
}

/// A deny also stops Claude (`interrupt`), like Claude Code's own "No": the pill can't ask what
/// to do instead, so the turn ends and the session waits for the user (decided 2026-10-10).
/// "Always allow" needs the request's offer; without one it answers nothing rather than fall back
/// to a plain allow the user didn't choose.
pub fn build_permission_hook_reply(
    permission_answer: ClaudeCodePermissionAnswer,
    always_allow_offer: Option<&ClaudeCodeAlwaysAllowOffer>,
) -> Option<String> {
    let permission_decision = match permission_answer {
        ClaudeCodePermissionAnswer::Allow => json!({ "behavior": "allow" }),
        ClaudeCodePermissionAnswer::AlwaysAllow => {
            json!({ "behavior": "allow", "updatedPermissions": always_allow_offer?.permission_updates_to_hand_back() })
        }
        ClaudeCodePermissionAnswer::Deny => json!({ "behavior": "deny", "message": PILL_DENY_MESSAGE, "interrupt": true }),
    };
    Some(
        json!({ "hookSpecificOutput": { "hookEventName": PERMISSION_REQUEST_HOOK_EVENT, "decision": permission_decision } })
            .to_string(),
    )
}

#[cfg(test)]
mod tests {
    use serde_json::Value;

    use super::*;
    use crate::activity_sources::claude_code::claude_code_always_allow_offer::find_always_allow_offer;

    fn read_reply(permission_answer: ClaudeCodePermissionAnswer, always_allow_offer: Option<&ClaudeCodeAlwaysAllowOffer>) -> Value {
        serde_json::from_str(&build_permission_hook_reply(permission_answer, always_allow_offer).unwrap()).unwrap()
    }

    #[test]
    fn button_actions_carry_the_answer_and_the_request_id() {
        assert_eq!(parse_permission_action("allow-permission:7"), Some((ClaudeCodePermissionAnswer::Allow, 7)));
        assert_eq!(parse_permission_action("deny-permission:12"), Some((ClaudeCodePermissionAnswer::Deny, 12)));
        assert_eq!(parse_permission_action("always-allow-permission:3"), Some((ClaudeCodePermissionAnswer::AlwaysAllow, 3)));
        assert_eq!(parse_permission_action("allow-permission:"), None);
        assert_eq!(parse_permission_action("allow-permission:-1"), None);
        assert_eq!(parse_permission_action("toggle-play-pause"), None);
    }

    #[test]
    fn allow_and_deny_become_claude_codes_permission_decisions() {
        let allow_reply = read_reply(ClaudeCodePermissionAnswer::Allow, None);
        assert_eq!(allow_reply["hookSpecificOutput"]["hookEventName"], "PermissionRequest");
        assert_eq!(allow_reply["hookSpecificOutput"]["decision"], json!({ "behavior": "allow" }));
        let deny_reply = read_reply(ClaudeCodePermissionAnswer::Deny, None);
        let deny_decision = &deny_reply["hookSpecificOutput"]["decision"];
        assert_eq!((&deny_decision["behavior"], &deny_decision["interrupt"]), (&json!("deny"), &json!(true)));
        assert!(deny_decision["message"].as_str().is_some_and(|deny_message| !deny_message.is_empty()));
    }

    #[test]
    fn always_allow_hands_back_exactly_the_kept_suggestions_and_needs_an_offer() {
        let rule_suggestion = json!({
            "type": "addRules", "rules": [{ "toolName": "Bash", "ruleContent": "npm test *" }],
            "behavior": "allow", "destination": "localSettings"
        });
        let mode_suggestion = json!({ "type": "setMode", "mode": "acceptEdits", "destination": "session" });
        let always_allow_offer = find_always_allow_offer(Some(&json!([mode_suggestion, rule_suggestion.clone()])), Some("npm test"));
        let always_allow_reply = read_reply(ClaudeCodePermissionAnswer::AlwaysAllow, always_allow_offer.as_ref());
        assert_eq!(
            always_allow_reply["hookSpecificOutput"]["decision"],
            json!({ "behavior": "allow", "updatedPermissions": [rule_suggestion] })
        );
        assert_eq!(build_permission_hook_reply(ClaudeCodePermissionAnswer::AlwaysAllow, None), None);
    }
}
