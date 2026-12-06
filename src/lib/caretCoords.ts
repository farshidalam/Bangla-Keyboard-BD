import type { CaretCoordinates } from '../types';

const MIRROR_PROPERTIES = [
  'direction',
  'boxSizing',
  'width',
  'overflowX',
  'overflowY',
  'borderTopWidth',
  'borderRightWidth',
  'borderBottomWidth',
  'borderLeftWidth',
  'paddingTop',
  'paddingRight',
  'paddingBottom',
  'paddingLeft',
  'fontStyle',
  'fontVariant',
  'fontWeight',
  'fontStretch',
  'fontSize',
  'fontSizeAdjust',
  'lineHeight',
  'fontFamily',
  'textAlign',
  'textTransform',
  'textIndent',
  'textDecoration',
  'letterSpacing',
  'wordSpacing',
  'tabSize',
] as const;

/**
 * Computes exact pixel coordinates (relative to the textarea's top-left corner)
 * of the text caret at `position`, so the 1-5 phonetic candidate bar stays anchored
 * right beneath the word being typed.
 */
export function getTextareaCaretCoordinates(
  textarea: HTMLTextAreaElement,
  position: number
): CaretCoordinates {
  const div = document.createElement('div');
  const style = window.getComputedStyle(textarea);

  div.style.position = 'fixed';
  div.style.visibility = 'hidden';
  div.style.top = '-9999px';
  div.style.left = '-9999px';
  div.style.whiteSpace = 'pre-wrap';
  div.style.wordWrap = 'break-word';
  div.style.overflowWrap = 'break-word';

  for (const prop of MIRROR_PROPERTIES) {
    div.style[prop] = style[prop];
  }

  div.textContent = textarea.value.substring(0, position);

  const span = document.createElement('span');
  span.textContent = textarea.value.substring(position) || '.';
  div.appendChild(span);

  document.body.appendChild(div);

  const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.6 || 28;
  const top = span.offsetTop - textarea.scrollTop + parseFloat(style.borderTopWidth || '0');
  const left = span.offsetLeft - textarea.scrollLeft + parseFloat(style.borderLeftWidth || '0');

  document.body.removeChild(div);

  return { top, left, lineHeight };
}
