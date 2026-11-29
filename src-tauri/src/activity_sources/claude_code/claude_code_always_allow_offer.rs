//! What "Always allow" may save for a permission request: only Claude Code's own suggestions
//! (`permission_suggestions`, code.claude.com/docs/en/hooks) that add allow rules for this
//! project or this session, handed back unchanged, so the saved rule is never broader than what
//! Claude Code itself offered. Claude Code writes the rule; Crest never touches a settings file
//! for it (verified from docs, 2026-11-26). Mode changes, directories, other behaviors and the
//! shared settings files are never passed on.

use serde::Serialize;
use serde_json::Value;

use crate::activity_sources::claude_code::visible_text_shaping::make_hidden_characters_visible;
use crate::backend_constants::{CLAUDE_CODE_ALWAYS_ALLOW_MAX_RULE_CHARACTERS, CLAUDE_CODE_ALWAYS_ALLOW_MAX_SHOWN_RULE_COUNT};

const ADD_RULES_UPDATE_TYPE: &str = "addRules";
const ALLOW_RULE_BEHAVIOR: &str = "allow";
const PROJECT_LOCAL_SETTINGS_DESTINATION: &str = "localSettings";
const SESSION_ONLY_DESTINATION: &str = "session";
const SHELL_TOOL_NAMES: [&str; 2] = ["Bash", "PowerShell"];
/// The two ways Claude Code writes a trailing wildcard: `npm test *` and `npm test:*`.
const TRAILING_WILDCARD_FORMS: [&str; 2] = [" *", ":*"];

/// Mirrored in `claudeCodeStatusTypes.ts`.
#[derive(Clone, Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ClaudeCodeAlwaysAllowOffer {
    /// Every rule the click saves, in Claude Code's order.
    pub saved_rule_scopes: Vec<ClaudeCodeAlwaysAllowRuleScope>,
    pub rule_lifetime: ClaudeCodeAlwaysAllowRuleLifetime,
    /// The kept suggestions exactly as Claude Code sent them; never shown, only handed back.
    #[serde(skip)]
    kept_permission_updates: Vec<Value>,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum ClaudeCodeAlwaysAllowRuleLifetime {
    /// `localSettings`: the session folder's `.claude\settings.local.json` (on Windows).
    ThisProject,
    /// `session`: kept in memory until the session ends.
    ThisSession,
}

/// What one rule covers, for the alert's scope row. Texts have hidden characters made visible.
#[derive(Clone, Debug, PartialEq, Serialize)]
#[serde(tag = "scopeKind", rename_all = "camelCase", rename_all_fields = "camelCase")]
pub enum ClaudeCodeAlwaysAllowRuleScope {
    /// A shell rule with no `*` that is the shown command itself.
    ThisExactCommand,
    /// A shell rule with no `*` for another command (one part of a compound command).
    ExactCommand { command_text: String },
    /// `npm test *`: the command with or without more words after it.
    CommandsStartingWith { command_prefix: String },
    /// Any other shell rule with a `*`, shown as written.
    CommandsMatching { command_pattern: String },
    /// A rule with no content: every call of the tool, whatever its input (always so for MCP).
    EveryCallOfTool { tool_name: String },
    /// Any other tool's rule, shown as Claude Code writes it: `Read(//c/data/**)`.
    OtherRule { rule_text: String },
}

/// `None` when Claude Code suggested no rule this button may save, or more than the alert can
/// show in full. `shown_command` is the request's command, to tell "this exact command" apart.
pub fn find_always_allow_offer(permission_suggestions: Option<&Value>, shown_command: Option<&str>) -> Option<ClaudeCodeAlwaysAllowOffer> {
    let kept_permission_updates: Vec<Value> = permission_suggestions?
        .as_array()?
        .iter()
        .filter(|permission_update| {
            permission_update.get("type").and_then(Value::as_str) == Some(ADD_RULES_UPDATE_TYPE)
                && permission_update.get("behavior").and_then(Value::as_str) == Some(ALLOW_RULE_BEHAVIOR)
                && read_rule_lifetime(permission_update).is_some()
        })
        .cloned()
        .collect();
    let mut rule_lifetimes = kept_permission_updates.iter().filter_map(read_rule_lifetime);
    let rule_lifetime = rule_lifetimes.next()?;
    // A click with two lifetimes couldn't be described in one line; Claude Code's dialog has it.
    if rule_lifetimes.any(|other_lifetime| other_lifetime != rule_lifetime) {
        return None;
    }
    let mut saved_rule_scopes = Vec::new();
    for permission_update in &kept_permission_updates {
        for rule in permission_update.get("rules")?.as_array()? {
            saved_rule_scopes.push(describe_rule_scope(rule, shown_command)?);
        }
    }
    let fits_the_alert = !saved_rule_scopes.is_empty()
        && saved_rule_scopes.len() <= CLAUDE_CODE_ALWAYS_ALLOW_MAX_SHOWN_RULE_COUNT
        && saved_rule_scopes.iter().all(|rule_scope| shown_rule_text_length(rule_scope) <= CLAUDE_CODE_ALWAYS_ALLOW_MAX_RULE_CHARACTERS);
    fits_the_alert.then_some(ClaudeCodeAlwaysAllowOffer { saved_rule_scopes, rule_lifetime, kept_permission_updates })
}

impl ClaudeCodeAlwaysAllowOffer {
    /// The `updatedPermissions` of the allow answer: the kept suggestions, unchanged.
    pub fn permission_updates_to_hand_back(&self) -> &[Value] {
        &self.kept_permission_updates
    }
}

fn read_rule_lifetime(permission_update: &Value) -> Option<ClaudeCodeAlwaysAllowRuleLifetime> {
    match permission_update.get("destination").and_then(Value::as_str)? {
        PROJECT_LOCAL_SETTINGS_DESTINATION => Some(ClaudeCodeAlwaysAllowRuleLifetime::ThisProject),
        SESSION_ONLY_DESTINATION => Some(ClaudeCodeAlwaysAllowRuleLifetime::ThisSession),
        _ => None,
    }
}

/// `None` for a rule that can't be read, which drops the whole offer rather than show less than
/// the click would save.
fn describe_rule_scope(rule: &Value, shown_command: Option<&str>) -> Option<ClaudeCodeAlwaysAllowRuleScope> {
    let tool_name = rule.get("toolName")?.as_str()?;
    let Some(rule_content) = rule.get("ruleContent") else {
        return Some(ClaudeCodeAlwaysAllowRuleScope::EveryCallOfTool { tool_name: make_hidden_characters_visible(tool_name) });
    };
    let rule_content = rule_content.as_str()?;
    if !SHELL_TOOL_NAMES.contains(&tool_name) {
        return Some(ClaudeCodeAlwaysAllowRuleScope::OtherRule {
            rule_text: make_hidden_characters_visible(&format!("{tool_name}({rule_content})")),
        });
    }
    if !rule_content.contains('*') {
        if shown_command.map(str::trim) == Some(rule_content.trim()) {
            return Some(ClaudeCodeAlwaysAllowRuleScope::ThisExactCommand);
        }
        return Some(ClaudeCodeAlwaysAllowRuleScope::ExactCommand { command_text: make_hidden_characters_visible(rule_content) });
    }
    let command_prefix = TRAILING_WILDCARD_FORMS
        .iter()
        .find_map(|wildcard_form| rule_content.strip_suffix(wildcard_form))
        .filter(|command_prefix| !command_prefix.contains('*') && !command_prefix.trim().is_empty());
    Some(match command_prefix {
        Some(command_prefix) => {
            ClaudeCodeAlwaysAllowRuleScope::CommandsStartingWith { command_prefix: make_hidden_characters_visible(command_prefix) }
        }
        None => ClaudeCodeAlwaysAllowRuleScope::CommandsMatching { command_pattern: make_hidden_characters_visible(rule_content) },
    })
}

fn shown_rule_text_length(rule_scope: &ClaudeCodeAlwaysAllowRuleScope) -> usize {
    match rule_scope {
        ClaudeCodeAlwaysAllowRuleScope::ThisExactCommand => 0,
        ClaudeCodeAlwaysAllowRuleScope::ExactCommand { command_text: shown_text }
        | ClaudeCodeAlwaysAllowRuleScope::CommandsStartingWith { command_prefix: shown_text }
        | ClaudeCodeAlwaysAllowRuleScope::CommandsMatching { command_pattern: shown_text }
        | ClaudeCodeAlwaysAllowRuleScope::EveryCallOfTool { tool_name: shown_text }
        | ClaudeCodeAlwaysAllowRuleScope::OtherRule { rule_text: shown_text } => shown_text.chars().count(),
    }
}

#[cfg(test)]
mod tests {
    use serde_json::json;

    use super::*;

    fn add_allow_rules(rules: Value, destination: &str) -> Value {
        json!({ "type": "addRules", "rules": rules, "behavior": "allow", "destination": destination })
    }

    fn offer_scopes(permission_suggestions: Value, shown_command: Option<&str>) -> Option<Vec<ClaudeCodeAlwaysAllowRuleScope>> {
        find_always_allow_offer(Some(&permission_suggestions), shown_command).map(|offer| offer.saved_rule_scopes)
    }

    #[test]
    fn a_prefix_rule_for_this_project_is_offered_and_handed_back_unchanged() {
        let prefix_suggestion = add_allow_rules(json!([{ "toolName": "Bash", "ruleContent": "npm test *" }]), "localSettings");
        let offer = find_always_allow_offer(Some(&json!([prefix_suggestion.clone()])), Some("npm test")).unwrap();
        assert_eq!(offer.rule_lifetime, ClaudeCodeAlwaysAllowRuleLifetime::ThisProject);
        assert_eq!(
            offer.saved_rule_scopes,
            [ClaudeCodeAlwaysAllowRuleScope::CommandsStartingWith { command_prefix: "npm test".into() }]
        );
        assert_eq!(offer.permission_updates_to_hand_back(), [prefix_suggestion]);
        let colon_form = add_allow_rules(json!([{ "toolName": "PowerShell", "ruleContent": "git log:*" }]), "session");
        assert_eq!(
            offer_scopes(json!([colon_form]), None),
            Some(vec![ClaudeCodeAlwaysAllowRuleScope::CommandsStartingWith { command_prefix: "git log".into() }])
        );
    }

    #[test]
    fn an_exact_rule_says_whether_it_is_the_shown_command() {
        let exact_suggestion = add_allow_rules(
            json!([{ "toolName": "Bash", "ruleContent": "rm -rf node_modules" }, { "toolName": "Bash", "ruleContent": "npm ci" }]),
            "localSettings",
        );
        assert_eq!(
            offer_scopes(json!([exact_suggestion]), Some("rm -rf node_modules && npm ci")),
            Some(vec![
                ClaudeCodeAlwaysAllowRuleScope::ExactCommand { command_text: "rm -rf node_modules".into() },
                ClaudeCodeAlwaysAllowRuleScope::ExactCommand { command_text: "npm ci".into() },
            ])
        );
        let single_suggestion = add_allow_rules(json!([{ "toolName": "Bash", "ruleContent": "npm ci" }]), "localSettings");
        assert_eq!(offer_scopes(json!([single_suggestion]), Some(" npm ci ")), Some(vec![ClaudeCodeAlwaysAllowRuleScope::ThisExactCommand]));
    }

    #[test]
    fn other_wildcards_mcp_tools_and_other_tools_are_shown_as_written() {
        let mixed_suggestion = add_allow_rules(
            json!([
                { "toolName": "Bash", "ruleContent": "git log * main" },
                { "toolName": "mcp__github__get_issue" },
                { "toolName": "Read", "ruleContent": "//c/data/**" }
            ]),
            "localSettings",
        );
        assert_eq!(
            offer_scopes(json!([mixed_suggestion]), None),
            Some(vec![
                ClaudeCodeAlwaysAllowRuleScope::CommandsMatching { command_pattern: "git log * main".into() },
                ClaudeCodeAlwaysAllowRuleScope::EveryCallOfTool { tool_name: "mcp__github__get_issue".into() },
                ClaudeCodeAlwaysAllowRuleScope::OtherRule { rule_text: "Read(//c/data/**)".into() },
            ])
        );
    }

    #[test]
    fn mode_changes_directories_other_behaviors_and_shared_files_are_never_passed_on() {
        let kept_suggestion = add_allow_rules(json!([{ "toolName": "Bash", "ruleContent": "npm test *" }]), "localSettings");
        let offer = find_always_allow_offer(
            Some(&json!([
                { "type": "setMode", "mode": "acceptEdits", "destination": "session" },
                { "type": "addDirectories", "directories": ["C:\\elsewhere"], "destination": "session" },
                { "type": "addRules", "rules": [{ "toolName": "Bash" }], "behavior": "deny", "destination": "localSettings" },
                add_allow_rules(json!([{ "toolName": "Bash" }]), "userSettings"),
                add_allow_rules(json!([{ "toolName": "Bash" }]), "projectSettings"),
                kept_suggestion.clone(),
            ])),
            Some("npm test"),
        )
        .unwrap();
        assert_eq!(offer.permission_updates_to_hand_back(), [kept_suggestion]);
        assert_eq!(offer_scopes(json!([{ "type": "setMode", "mode": "acceptEdits", "destination": "session" }]), None), None);
        assert_eq!(find_always_allow_offer(None, None), None);
    }

    #[test]
    fn no_offer_when_the_alert_could_not_show_everything_it_saves() {
        let four_rules = add_allow_rules(
            json!([
                { "toolName": "Bash", "ruleContent": "a" }, { "toolName": "Bash", "ruleContent": "b" },
                { "toolName": "Bash", "ruleContent": "c" }, { "toolName": "Bash", "ruleContent": "d" }
            ]),
            "localSettings",
        );
        assert_eq!(offer_scopes(json!([four_rules]), None), None);
        let long_rule = "x".repeat(CLAUDE_CODE_ALWAYS_ALLOW_MAX_RULE_CHARACTERS + 1);
        let long_suggestion = add_allow_rules(json!([{ "toolName": "Bash", "ruleContent": long_rule }]), "localSettings");
        assert_eq!(offer_scopes(json!([long_suggestion.clone()]), None), None);
        // The shown command already says it all, so its own length doesn't count.
        assert!(offer_scopes(json!([long_suggestion]), Some(&long_rule)).is_some());
        let unreadable_rule = add_allow_rules(json!([{ "ruleContent": "npm test" }]), "localSettings");
        assert_eq!(offer_scopes(json!([unreadable_rule]), None), None);
        let two_lifetimes = json!([
            add_allow_rules(json!([{ "toolName": "Bash", "ruleContent": "a" }]), "localSettings"),
            add_allow_rules(json!([{ "toolName": "Bash", "ruleContent": "b" }]), "session"),
        ]);
        assert_eq!(offer_scopes(two_lifetimes, None), None);
    }

    #[test]
    fn hidden_characters_in_a_rule_show_as_marks() {
        let tricky_suggestion = add_allow_rules(json!([{ "toolName": "Bash", "ruleContent": "npm\u{202E}test *" }]), "localSettings");
        let Some(scopes) = offer_scopes(json!([tricky_suggestion]), None) else { panic!("expected an offer") };
        let ClaudeCodeAlwaysAllowRuleScope::CommandsStartingWith { command_prefix } = &scopes[0] else { panic!("expected a prefix") };
        assert!(!command_prefix.contains('\u{202E}'));
    }
}
