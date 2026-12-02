import {
  CLAUDE_CODE_ALWAYS_ALLOW_SCOPE_ESTIMATE_LOGICAL_MARGIN,
  CLAUDE_CODE_EXPANDED_LOGICAL_PADDING,
  CLAUDE_CODE_PERMISSION_ALERT_LOGICAL_WIDTH,
} from "../../frontendConstants";

const SCOPE_ROW_LOGICAL_WIDTH =
  CLAUDE_CODE_PERMISSION_ALERT_LOGICAL_WIDTH -
  2 * CLAUDE_CODE_EXPANDED_LOGICAL_PADDING -
  CLAUDE_CODE_ALWAYS_ALLOW_SCOPE_ESTIMATE_LOGICAL_MARGIN;

/** One piece of the "Always allow" line: plain words in the pill font, or a rule's text in the
    command font. */
export interface ClaudeCodeAlwaysAllowScopeLinePiece {
  pieceText: string;
  isRuleText: boolean;
}

/** A run of text between spaces, which may cross pieces ("git commit" then ","). */
interface MeasuredScopeWord {
  wordWidth: number;
  spaceBeforeWidth: number;
}

let measuringContext: CanvasRenderingContext2D | null = null;

// How many rows the "Always allow" line takes. It wraps between words and breaks a word longer
// than a row anywhere, so this lays the measured words out the same way, on a row a little
// narrower than the real one, so it errs high. It only sizes the line; whether "Always allow"
// may be pressed is decided by the line's real layout. No canvas: Infinity, so the line (and
// the button) isn't offered rather than shown cut off.
export function estimateClaudeCodeAlwaysAllowScopeRowCount(linePieces: ClaudeCodeAlwaysAllowScopeLinePiece[]): number {
  measuringContext ??= document.createElement("canvas").getContext("2d");
  if (!measuringContext) {
    return Number.POSITIVE_INFINITY;
  }
  const scopeWords = measureScopeWords(measuringContext, linePieces);
  let rowCount = 1;
  let widthUsedInRow = 0;
  for (const scopeWord of scopeWords) {
    const widthWithWord = widthUsedInRow + scopeWord.spaceBeforeWidth + scopeWord.wordWidth;
    if (widthUsedInRow > 0 && widthWithWord <= SCOPE_ROW_LOGICAL_WIDTH) {
      widthUsedInRow = widthWithWord;
      continue;
    }
    if (widthUsedInRow > 0) {
      rowCount += 1;
    }
    const fullRowsOfWord = Math.max(0, Math.ceil(scopeWord.wordWidth / SCOPE_ROW_LOGICAL_WIDTH) - 1);
    rowCount += fullRowsOfWord;
    widthUsedInRow = scopeWord.wordWidth - fullRowsOfWord * SCOPE_ROW_LOGICAL_WIDTH;
  }
  return rowCount;
}

// The fonts come from the design tokens, so they are the ones the line uses (with the line's
// normal letter spacing, which a canvas also uses).
function measureScopeWords(
  textMeasuringContext: CanvasRenderingContext2D,
  linePieces: ClaudeCodeAlwaysAllowScopeLinePiece[],
): MeasuredScopeWord[] {
  const rootStyle = getComputedStyle(document.documentElement);
  const readToken = (tokenName: string): string => rootStyle.getPropertyValue(tokenName).trim();
  const plainWordsFont = `${readToken("--pill-font-weight")} ${readToken("--claude-code-always-allow-scope-font-size")} ${readToken("--pill-font-family")}`;
  const ruleTextFont = `${readToken("--pill-font-weight")} ${readToken("--claude-code-command-font-size")} ${readToken("--claude-code-command-font-family")}`;
  const measureTextWidth = (measuredText: string, measuredFont: string): number => {
    textMeasuringContext.font = measuredFont;
    return textMeasuringContext.measureText(measuredText).width;
  };

  const scopeWords: MeasuredScopeWord[] = [];
  let currentWord: MeasuredScopeWord = { wordWidth: 0, spaceBeforeWidth: 0 };
  for (const linePiece of linePieces) {
    const pieceFont = linePiece.isRuleText ? ruleTextFont : plainWordsFont;
    linePiece.pieceText.split(" ").forEach((wordFragment, fragmentIndex) => {
      if (fragmentIndex > 0) {
        scopeWords.push(currentWord);
        currentWord = { wordWidth: 0, spaceBeforeWidth: measureTextWidth(" ", pieceFont) };
      }
      currentWord.wordWidth += measureTextWidth(wordFragment, pieceFont);
    });
  }
  scopeWords.push(currentWord);
  return scopeWords;
}
