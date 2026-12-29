import hljs from 'highlight.js';
export function highlight(code, language) {
  return hljs.getLanguage(language) ? hljs.highlight(code, {language}).value : null;
}
