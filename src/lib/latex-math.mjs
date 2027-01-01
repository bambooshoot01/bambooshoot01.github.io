// 수식 표기 \( \)와 \[ \]를 $와 $$로 바꿔 읽는다. 글 파일은 고치지 않는다.
// 기타 글은 제외한다. 워드 같은 편집기가 평범한 대괄호를 \[ \]로 저장할 수 있기 때문이다.
const FOLDERS = /[\\/]posts[\\/](study|papers)[\\/]/;

const TOKENS = new RegExp(
  [
    // 그대로 두는 것: 코드 블록, 글 안의 코드, 이미 $$로 쓴 수식
    /^[ \t>]*(?:(?:[-*+]|\d+[.)])[ \t]+)?(?<fence>`{3,}|~{3,})[^\n]*\n[\s\S]*?(?:^[ \t>]*\k<fence>[`~]*[ \t]*$|(?![\s\S]))/,
    /(?<!`)(?<tick>`+)(?!`)(?:(?!\n[ \t]*\n)[\s\S])*?(?<!`)\k<tick>(?!`)/,
    /\$\$[\s\S]*?\$\$/,
    // 바꾸는 것. 앞에 \가 하나 더 있으면(줄바꿈 \\[4pt] 등) 수식 표기가 아니다.
    /(?<!\\)\\\[(?<display>[\s\S]+?)(?<!\\)\\\]/,
    /(?<!\\)\\\((?<inline>(?:(?!\n[ \t]*\n)[\s\S])+?)(?<!\\)\\\)/,
  ].map((r) => r.source).join('|'),
  'gm',
);

export function convertLatexMath(source) {
  return source.replace(TOKENS, (match, ...args) => {
    const { display, inline } = args.at(-1);
    const offset = args.at(-3);
    if (inline !== undefined) {
      const fence = inline.includes('$') ? '$$' : '$';
      return fence + inline.trim().replace(/\s*\n[ \t>]*/g, ' ') + fence;
    }
    if (display === undefined) return match;
    // 목록이나 인용 안에서도 같은 자리에 놓이도록 줄 앞부분을 맞춘다.
    const before = source.slice(source.lastIndexOf('\n', offset - 1) + 1, offset);
    const [, quote, marker] = before.match(/^([ \t>]*)((?:[-*+]|\d+[.)])[ \t]+)?/);
    const indent = quote + ' '.repeat(marker?.length ?? 0);
    const body = display.split('\n').map((l) => l.replace(/^[ \t>]+/, '').trimEnd()).filter(Boolean);
    const open = before.trim() === quote.trim() + (marker?.trim() ?? '') ? '' : `\n${indent}`;
    const rest = source.slice(offset + match.length).match(/^[^\n]*/)[0].trim();
    return `${open}$$\n${body.map((l) => indent + l).join('\n')}\n${indent}$$${rest ? `\n${indent}` : ''}`;
  });
}

/** 마크다운을 읽기 직전에 수식 표기를 바꾸는 remark 플러그인. */
export default function remarkLatexMath() {
  const parse = this.parser;
  this.parser = (source, file) => parse(FOLDERS.test(file.path ?? '') ? convertLatexMath(source) : source, file);
}
