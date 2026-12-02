import {
  CLAUDE_CODE_ALWAYS_ALLOW_SCOPE_LINE_LOGICAL_HEIGHT,
  CLAUDE_CODE_ALWAYS_ALLOW_SCOPE_LOGICAL_GAP,
  CLAUDE_CODE_EXPANDED_HEADER_LOGICAL_HEIGHT,
  CLAUDE_CODE_EXPANDED_LOGICAL_PADDING,
  CLAUDE_CODE_EXPANDED_SECTION_LOGICAL_GAP,
  CLAUDE_CODE_PERMISSION_BUTTON_LOGICAL_HEIGHT,
  CLAUDE_CODE_PERMISSION_DESCRIPTION_LINE_LOGICAL_HEIGHT,
  CLAUDE_CODE_PERMISSION_DESCRIPTION_LOGICAL_PADDING,
} from "../../frontendConstants";

// How tall the permission alert is for a request shown on this many rows and an "Always allow"
// line of this many (0: none): the same sum the flex column in claudeCodePermissionAlertView.css
// produces (padding, header, gap, the request's box, gap, the line and its small gap, the
// buttons). Calculated rather than measured, like the session list's height.
export function calculateClaudeCodePermissionAlertHeight(descriptionRowCount: number, scopeLineRowCount: number): number {
  const descriptionHeight =
    descriptionRowCount * CLAUDE_CODE_PERMISSION_DESCRIPTION_LINE_LOGICAL_HEIGHT +
    2 * CLAUDE_CODE_PERMISSION_DESCRIPTION_LOGICAL_PADDING;
  const scopeLineHeight =
    scopeLineRowCount > 0
      ? scopeLineRowCount * CLAUDE_CODE_ALWAYS_ALLOW_SCOPE_LINE_LOGICAL_HEIGHT + CLAUDE_CODE_ALWAYS_ALLOW_SCOPE_LOGICAL_GAP
      : 0;
  return (
    2 * CLAUDE_CODE_EXPANDED_LOGICAL_PADDING +
    CLAUDE_CODE_EXPANDED_HEADER_LOGICAL_HEIGHT +
    CLAUDE_CODE_EXPANDED_SECTION_LOGICAL_GAP +
    descriptionHeight +
    CLAUDE_CODE_EXPANDED_SECTION_LOGICAL_GAP +
    scopeLineHeight +
    CLAUDE_CODE_PERMISSION_BUTTON_LOGICAL_HEIGHT
  );
}
