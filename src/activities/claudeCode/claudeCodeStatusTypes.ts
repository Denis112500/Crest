// Mirrors `ClaudeCodeStatusPayload` and `ClaudeCodeSessionRow` in
// src-tauri/src/activity_sources/claude_code/claude_code_session_list.rs, and the permission
// alert in claude_code_permission_queue.rs and claude_code_permission_description.rs.
export type ClaudeCodeSessionStatus =
  | "working"
  | "done"
  | "waitingForInput"
  | "needsPermission"
  | "usageLimited"
  | "errored"
  | "cancelled"
  | "denied";

/** Mirrors `ClaudeCodeTurnStep` in claude_code_turn_steps.rs: one tool call of the latest turn. */
export interface ClaudeCodeTurnStep {
  stepText: string;
  stepOutcome: "running" | "done" | "failed" | "stopped";
}

export interface ClaudeCodeSessionRow {
  /** Sent back with the "×", so a click can only dismiss the session it was shown on. */
  sessionId: string;
  sessionStatus: ClaudeCodeSessionStatus;
  /** Only while working on a tool, e.g. "Editing notes.md", or "Running 2 subagents". */
  toolSummary: string | null;
  projectFolderName: string;
  /** Shown after the folder, so sessions of one folder can be told apart. */
  sessionTitle: string | null;
  /** The activity's attention key (a count of news) right after this session's latest news, 0
      for none: the light only takes the colour of news newer than the key last seen. */
  newsCount: number;
  /** Running subagents the line doesn't already count ("Editing main.rs · 1 subagent"). */
  unmentionedSubagentCount: number;
  /** When a reached usage limit resets (Unix seconds), if Claude Code's transcript said. */
  usageLimitResetsAt: number | null;
  /** Shown under the row: while "done" a line from Claude's final answer, while "error" the
      error. */
  turnSummary: string | null;
  /** The latest turn's prompt (its first line, cut), above the steps when unfolded (CC.3c). */
  turnPrompt: string | null;
  /** The latest turn's steps, oldest first, shown when the row is unfolded (CC.3). */
  turnSteps: ClaudeCodeTurnStep[];
  /** Every row but one whose permission request waits in the pill offers a "×": a finished
   * session, or a working one that went stale. */
  canDismiss: boolean;
}

/** A command as it will run (lines separated by "\n", hidden characters shown as "�"), a
    connected tool's name with one line per input field, or a short action like "Edit notes.md".
    `isCommandCut` / `isCallCut`: too long to send whole, ends in "…". */
export type ClaudeCodePermissionDescription =
  | { descriptionKind: "command"; commandText: string; isCommandCut: boolean }
  | { descriptionKind: "toolCall"; callText: string; isCallCut: boolean }
  | { descriptionKind: "action"; actionText: string };

/** Mirrors `ClaudeCodeAlwaysAllowRuleScope` in claude_code_always_allow_offer.rs: what one saved
    rule covers. Texts have hidden characters made visible. */
export type ClaudeCodeAlwaysAllowRuleScope =
  | { scopeKind: "thisExactCommand" }
  | { scopeKind: "exactCommand"; commandText: string }
  | { scopeKind: "commandsStartingWith"; commandPrefix: string }
  | { scopeKind: "commandsMatching"; commandPattern: string }
  | { scopeKind: "everyCallOfTool"; toolName: string }
  | { scopeKind: "otherRule"; ruleText: string };

/** Mirrors `ClaudeCodeAlwaysAllowOffer`: the rules Claude Code itself suggested saving, and
    where they live (the project's local settings, or only this session). */
export interface ClaudeCodeAlwaysAllowOffer {
  savedRuleScopes: ClaudeCodeAlwaysAllowRuleScope[];
  ruleLifetime: "thisProject" | "thisSession";
}

export interface ClaudeCodePermissionAlert {
  /** Sent back with the click, so it can only answer this request. */
  requestId: number;
  projectFolderName: string;
  requestDescription: ClaudeCodePermissionDescription;
  /** Requests behind this one, from any session ("+1 waiting"). */
  otherWaitingRequestCount: number;
  /** Null when Claude Code suggested no rule Crest passes on, or the request is cut: no
      "Always allow" then. */
  alwaysAllowOffer: ClaudeCodeAlwaysAllowOffer | null;
}

export interface ClaudeCodeStatusPayload {
  /** Most urgent first, never empty (Rust withdraws the activity instead); the compact pill
      shows the first one. */
  listedSessions: ClaudeCodeSessionRow[];
  /** Sessions that didn't fit in the open pill ("+2 more"). */
  unlistedSessionCount: number;
  /** Sessions after the first that are working or need an OK ("+1" in the compact pill). */
  otherBusySessionCount: number;
  /** The permission request waiting for Allow or Deny; while there is one, the activity is
      the pill's alert and the open pill shows this instead of the session list. */
  permissionAlert: ClaudeCodePermissionAlert | null;
}
