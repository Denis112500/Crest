import {
  CLAUDE_CODE_ALWAYS_ALLOW_SCOPE_LAYOUT_LOGICAL_TOLERANCE,
  CLAUDE_CODE_ALWAYS_ALLOW_SCOPE_MAX_ROWS,
} from "../../frontendConstants";
import type { ClaudeCodeAlwaysAllowOffer, ClaudeCodeAlwaysAllowRuleScope } from "./claudeCodeStatusTypes";
import {
  type ClaudeCodeAlwaysAllowScopeLinePiece,
  estimateClaudeCodeAlwaysAllowScopeRowCount,
} from "./estimateClaudeCodeAlwaysAllowScopeRowCount";

const SCOPE_LINE_LEAD_TEXT = "Always allow saves ";
const RULE_SEPARATOR_TEXT = ", ";
const RULE_LIFETIME_TEXTS = { thisProject: " · this project", thisSession: " · this session" } as const;

export interface ClaudeCodeAlwaysAllowScopeLine {
  scopeLineElement: HTMLElement;
  /** Returns how many rows the line takes; 0 when it isn't shown (no offer, or too long to read
      here), and then there is no "Always allow" either. */
  showAlwaysAllowOffer(alwaysAllowOffer: ClaudeCodeAlwaysAllowOffer | null): number;
  /** True while the line is laid out and nothing of it is cut off. */
  isWholeScopeLineShown(): boolean;
}

// The line above the buttons naming exactly what "Always allow" saves and for how long, e.g.
// "Always allow saves commands starting with npm test · this project". Its height comes from an
// estimate, but the button only counts the line's real layout, so a rule is never saved from a
// line that was cut off.
export function createClaudeCodeAlwaysAllowScopeLine(): ClaudeCodeAlwaysAllowScopeLine {
  const scopeLineElement = document.createElement("div");
  scopeLineElement.className = "claude-code-always-allow-scope-line";
  scopeLineElement.hidden = true;

  return {
    scopeLineElement,
    showAlwaysAllowOffer(alwaysAllowOffer) {
      const linePieces = alwaysAllowOffer ? describeAlwaysAllowOffer(alwaysAllowOffer) : [];
      const lineRowCount = estimateClaudeCodeAlwaysAllowScopeRowCount(linePieces);
      if (linePieces.length === 0 || lineRowCount > CLAUDE_CODE_ALWAYS_ALLOW_SCOPE_MAX_ROWS) {
        scopeLineElement.hidden = true;
        scopeLineElement.replaceChildren();
        return 0;
      }
      // textContent, never innerHTML: rule texts come from Claude Code and must not inject markup.
      scopeLineElement.replaceChildren(
        ...linePieces.map((linePiece) => {
          const pieceElement = document.createElement("span");
          pieceElement.className = linePiece.isRuleText
            ? "claude-code-always-allow-scope-rule"
            : "claude-code-always-allow-scope-words";
          pieceElement.textContent = linePiece.pieceText;
          return pieceElement;
        }),
      );
      scopeLineElement.style.setProperty("--claude-code-always-allow-scope-rows", String(lineRowCount));
      scopeLineElement.hidden = false;
      return lineRowCount;
    },
    isWholeScopeLineShown() {
      return (
        !scopeLineElement.hidden &&
        scopeLineElement.clientHeight > 0 &&
        scopeLineElement.scrollHeight <= scopeLineElement.clientHeight + CLAUDE_CODE_ALWAYS_ALLOW_SCOPE_LAYOUT_LOGICAL_TOLERANCE &&
        scopeLineElement.scrollWidth <= scopeLineElement.clientWidth + CLAUDE_CODE_ALWAYS_ALLOW_SCOPE_LAYOUT_LOGICAL_TOLERANCE
      );
    },
  };
}

function describeAlwaysAllowOffer(alwaysAllowOffer: ClaudeCodeAlwaysAllowOffer): ClaudeCodeAlwaysAllowScopeLinePiece[] {
  if (alwaysAllowOffer.savedRuleScopes.length === 0) {
    return [];
  }
  const rulePieces = alwaysAllowOffer.savedRuleScopes.flatMap((ruleScope, ruleIndex) => [
    ...(ruleIndex > 0 ? [asPlainWords(RULE_SEPARATOR_TEXT)] : []),
    ...describeRuleScope(ruleScope),
  ]);
  return [asPlainWords(SCOPE_LINE_LEAD_TEXT), ...rulePieces, asPlainWords(RULE_LIFETIME_TEXTS[alwaysAllowOffer.ruleLifetime])];
}

function describeRuleScope(ruleScope: ClaudeCodeAlwaysAllowRuleScope): ClaudeCodeAlwaysAllowScopeLinePiece[] {
  switch (ruleScope.scopeKind) {
    case "thisExactCommand":
      return [asPlainWords("this exact command")];
    case "exactCommand":
      return [asPlainWords("exactly "), asRuleText(ruleScope.commandText)];
    case "commandsStartingWith":
      return [asPlainWords("commands starting with "), asRuleText(ruleScope.commandPrefix)];
    case "commandsMatching":
      return [asPlainWords("commands matching "), asRuleText(ruleScope.commandPattern)];
    case "everyCallOfTool":
      return [asPlainWords("every call of "), asRuleText(ruleScope.toolName), asPlainWords(" (any input)")];
    case "otherRule":
      return [asRuleText(ruleScope.ruleText)];
  }
}

function asPlainWords(pieceText: string): ClaudeCodeAlwaysAllowScopeLinePiece {
  return { pieceText, isRuleText: false };
}

function asRuleText(pieceText: string): ClaudeCodeAlwaysAllowScopeLinePiece {
  return { pieceText, isRuleText: true };
}
