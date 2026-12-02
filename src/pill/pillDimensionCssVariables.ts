// Hands the sizes from frontendConstants.ts to the CSS, so both use the same numbers.

import {
  CLAUDE_CODE_ALWAYS_ALLOW_SCOPE_LINE_LOGICAL_HEIGHT,
  CLAUDE_CODE_ALWAYS_ALLOW_SCOPE_LOGICAL_GAP,
  CLAUDE_CODE_EXPANDED_HEADER_LOGICAL_HEIGHT,
  CLAUDE_CODE_EXPANDED_LOGICAL_PADDING,
  CLAUDE_CODE_EXPANDED_SECTION_LOGICAL_GAP,
  CLAUDE_CODE_PERMISSION_BUTTON_LOGICAL_HEIGHT,
  CLAUDE_CODE_PERMISSION_COMMAND_SCROLLBAR_LOGICAL_WIDTH,
  CLAUDE_CODE_PERMISSION_DESCRIPTION_LINE_LOGICAL_HEIGHT,
  CLAUDE_CODE_PERMISSION_DESCRIPTION_LOGICAL_PADDING,
  CLAUDE_CODE_PERMISSION_DESCRIPTION_LOGICAL_PADDING_INLINE,
  CLAUDE_CODE_SESSION_ROW_LOGICAL_GAP,
  CLAUDE_CODE_SESSION_ROW_LOGICAL_HEIGHT,
  CLAUDE_CODE_SESSION_TURN_SUMMARY_LOGICAL_HEIGHT,
  CLAUDE_CODE_TURN_STEP_LOGICAL_HEIGHT,
  CLAUDE_CODE_UNLISTED_SESSIONS_LOGICAL_HEIGHT,
  PILL_COMPACT_LOGICAL_HEIGHT,
  PILL_COMPACT_LOGICAL_WIDTH,
  PILL_COMPANION_MARK_LOGICAL_WIDTH,
  PILL_CONCEAL_DURATION_MILLISECONDS,
  PILL_DASHBOARD_TILE_DIVIDER_LOGICAL_WIDTH,
  PILL_LIGHT_FADE_DURATION_MILLISECONDS,
  PILL_LIGHT_SWEEP_DURATION_MILLISECONDS,
  PILL_MORPH_DURATION_MILLISECONDS,
  PILL_NOTCH_SHOULDER_LOGICAL_WIDTH,
  PILL_VISOR_COMPACT_LOGICAL_SLOPE,
  PILL_VISOR_EXPANDED_LOGICAL_SLOPE,
} from "../frontendConstants";

// Lets the CSS use the same numbers as the TypeScript (and therefore as Rust).
export function applyPillDimensionCssVariables(): void {
  const rootStyle = document.documentElement.style;
  rootStyle.setProperty("--pill-compact-width", `${PILL_COMPACT_LOGICAL_WIDTH}px`);
  rootStyle.setProperty("--pill-compact-height", `${PILL_COMPACT_LOGICAL_HEIGHT}px`);
  rootStyle.setProperty("--pill-companion-mark-width", `${PILL_COMPANION_MARK_LOGICAL_WIDTH}px`);
  rootStyle.setProperty("--pill-dashboard-tile-divider-width", `${PILL_DASHBOARD_TILE_DIVIDER_LOGICAL_WIDTH}px`);
  rootStyle.setProperty("--pill-notch-shoulder-width", `${PILL_NOTCH_SHOULDER_LOGICAL_WIDTH}px`);
  rootStyle.setProperty("--pill-visor-compact-slope", `${PILL_VISOR_COMPACT_LOGICAL_SLOPE}px`);
  rootStyle.setProperty("--pill-visor-expanded-slope", `${PILL_VISOR_EXPANDED_LOGICAL_SLOPE}px`);
  rootStyle.setProperty("--pill-morph-duration", `${PILL_MORPH_DURATION_MILLISECONDS}ms`);
  rootStyle.setProperty("--pill-conceal-duration", `${PILL_CONCEAL_DURATION_MILLISECONDS}ms`);
  rootStyle.setProperty("--pill-light-sweep-duration", `${PILL_LIGHT_SWEEP_DURATION_MILLISECONDS}ms`);
  rootStyle.setProperty("--pill-light-fade-duration", `${PILL_LIGHT_FADE_DURATION_MILLISECONDS}ms`);
  rootStyle.setProperty("--claude-code-expanded-padding", `${CLAUDE_CODE_EXPANDED_LOGICAL_PADDING}px`);
  rootStyle.setProperty("--claude-code-expanded-header-height", `${CLAUDE_CODE_EXPANDED_HEADER_LOGICAL_HEIGHT}px`);
  rootStyle.setProperty("--claude-code-expanded-section-gap", `${CLAUDE_CODE_EXPANDED_SECTION_LOGICAL_GAP}px`);
  rootStyle.setProperty("--claude-code-session-row-height", `${CLAUDE_CODE_SESSION_ROW_LOGICAL_HEIGHT}px`);
  rootStyle.setProperty("--claude-code-session-row-gap", `${CLAUDE_CODE_SESSION_ROW_LOGICAL_GAP}px`);
  rootStyle.setProperty(
    "--claude-code-session-turn-summary-height",
    `${CLAUDE_CODE_SESSION_TURN_SUMMARY_LOGICAL_HEIGHT}px`,
  );
  rootStyle.setProperty("--claude-code-turn-step-height", `${CLAUDE_CODE_TURN_STEP_LOGICAL_HEIGHT}px`);
  rootStyle.setProperty(
    "--claude-code-unlisted-sessions-height",
    `${CLAUDE_CODE_UNLISTED_SESSIONS_LOGICAL_HEIGHT}px`,
  );
  rootStyle.setProperty(
    "--claude-code-permission-description-line-height",
    `${CLAUDE_CODE_PERMISSION_DESCRIPTION_LINE_LOGICAL_HEIGHT}px`,
  );
  rootStyle.setProperty(
    "--claude-code-permission-description-padding",
    `${CLAUDE_CODE_PERMISSION_DESCRIPTION_LOGICAL_PADDING}px`,
  );
  rootStyle.setProperty(
    "--claude-code-permission-description-padding-inline",
    `${CLAUDE_CODE_PERMISSION_DESCRIPTION_LOGICAL_PADDING_INLINE}px`,
  );
  rootStyle.setProperty(
    "--claude-code-permission-command-scrollbar-width",
    `${CLAUDE_CODE_PERMISSION_COMMAND_SCROLLBAR_LOGICAL_WIDTH}px`,
  );
  rootStyle.setProperty("--claude-code-permission-button-height", `${CLAUDE_CODE_PERMISSION_BUTTON_LOGICAL_HEIGHT}px`);
  rootStyle.setProperty(
    "--claude-code-always-allow-scope-line-height",
    `${CLAUDE_CODE_ALWAYS_ALLOW_SCOPE_LINE_LOGICAL_HEIGHT}px`,
  );
  rootStyle.setProperty("--claude-code-always-allow-scope-gap", `${CLAUDE_CODE_ALWAYS_ALLOW_SCOPE_LOGICAL_GAP}px`);
}
