(function() {
	const css = '.code-block{position:relative}pre,code{font-family:"SF Mono",Monaco,"Cascadia Code","Roboto Mono",Consolas,"Courier New",monospace;color:#f8f8f2;tab-size:4;background:#282a36}pre{padding:15px;border-radius:5px;white-space:pre;overflow-x:auto}code{padding:2px 6px;border-radius:3px}pre code{padding:0;white-space:inherit;line-height:1.5}.code-comment{color:#6272a4;font-style:italic}.code-keyword,.code-operator,.code-tag{color:#ff79c6}.code-string,.code-regex,.code-attribute,.code-selector{color:#50fa7b}.code-number,.code-constant{color:#ffb86c}.code-function,.code-attr-value{color:#f1fa8c}.code-builtin,.code-decorator,.code-anchor{color:#8be9fd}.code-variable{color:#f8f8f2}.code-copy{position:absolute;top:8px;right:8px;color:#f8f8f2;padding:6px;border:1px solid rgba(255,255,255,0.2);border-radius:4px;background:rgba(255,255,255,0.1);opacity:0;transition:opacity 0.2s;cursor:pointer}.code-copy:hover,.code-copy:focus{background:rgba(255,255,255,0.2)}.code-block:hover .code-copy,.code-copy:focus{opacity:1}.code-copy:focus{outline:2px solid #ff79c6;outline-offset:2px}.code-copy svg{display:block}';
	const style = document.createElement('style');
	style.textContent = css;
	document.head.appendChild(style);
	const patterns = [
		{r: /\/\*[\s\S]*?\*\//g, t: 'comment'},
		{r: /<!--[\s\S]*?-->/g, t: 'comment'},
		{r: /^#!.*/gm, t: 'comment'},
		{r: /^#{2,6}\s+.*/gm, t: 'keyword'},
		{r: /^[ \t]*\/\/[^\r\n]*/gm, t: 'comment'},
		{r: /(?<=\s)\/\/[^\r\n]*/g, t: 'comment'},
		{r: /^[ \t]*#\s[^\r\n]*/gm, t: 'comment'},
		{r: /(^[ \t]*|(?<=\s))--[^\r\n]*/gm, t: 'comment'},
		{r: /#\s*include\s+<[^>]+>/g, t: 'keyword'},
		{r: /#\s*(define|ifdef|ifndef|endif|pragma|undef|if|else|elif)\b/g, t: 'keyword'},
		{r: />>=/g, t: 'operator'},
		{r: /<<=/g, t: 'operator'},
		{r: />>/g, t: 'operator'},
		{r: /<</g, t: 'operator'},
		{r: />=/g, t: 'operator'},
		{r: /<=/g, t: 'operator'},
		{r: /(?<=\s)>(?=\s)/g, t: 'operator'},
		{r: /(?<=\s)<(?=\s)/g, t: 'operator'},
		{r: /->/g, t: 'operator'},
		{r: /=>/g, t: 'operator'},
		{r: /\*\*/g, t: 'operator'},
		{r: /^\s*[-*+]\s+/gm, t: 'operator'},
		{r: /^\s*\d+\.\s+/gm, t: 'number'},
		{r: /\*\*[^*\n]+\*\*/g, t: 'keyword'},
		{r: /(?<=\s)\*[A-Za-z][^*\n]*\*(?=[\s.,!?]|$)/g, t: 'string'},
		{r: /`[^`\n]+`/g, t: 'builtin'},
		{r: /```[^\n`]*/g, t: 'string'},
		{r: /\[([^\]]+)\]\(([^)]+)\)/g, t: 'anchor'}
	];
	const ctxPatterns = [
		{r: /<\?xml[^?]*\?>/g, t: 'tag', ctx: null},
		{r: /<\?php\b|\?>/g, t: 'tag', ctx: null},
		{r: /<(a|img)\b/gi, t: 'anchor', ctx: null},
		{r: /<\/(a|img)>/gi, t: 'anchor', ctx: null},
		{r: /<[a-zA-Z][\w-]*/g, t: 'tag', ctx: null},
		{r: /<\/[a-zA-Z][\w-]*>/g, t: 'tag', ctx: null},
		{r: /\b([\w:-]+)=(?=["'\w])/g, t: 'attribute', ctx: 'tag'},
		{r: /(["'`])(?:\\.|(?!\1)[^\r\n\\])*\1/g, t: 'attr-value', ctx: 'tag'},
		{r: /[.#][\w-]+/g, t: 'selector', ctx: 'cssSelector'},
		{r: /\/?>/g, t: 'anchor', ctx: 'anchorClose'},
		{r: /\/?>/g, t: 'tag', ctx: 'tagClose'}
	];
	const stringPatterns = [
		{r: /<!\[CDATA\[[\s\S]*?\]\]>/g, t: 'string'},
		{r: /"""[\s\S]*?"""|'''[\s\S]*?'''/g, t: 'string'},
		{r: /"([^"\\]|\\.)*"\s*:/g, t: 'builtin'},
		{r: /(["'`])(?:\\.|(?!\1)[^\r\n\\])*\1/g, t: 'string'},
		{r: /\/(?![\/\*])(?:\\.|[^\r\n\\\/])+\/[gimsuvy]+/g, t: 'regex'},
		{r: /\bIS\s+NOT\s+NULL\b/gi, t: 'keyword'},
		{r: /\bIS\s+NULL\b/gi, t: 'keyword'},
		{r: /\$this\b/g, t: 'keyword'},
		{r: /@(media|import|keyframes|font-face|charset|namespace|page|supports|document)\b/g, t: 'keyword'},
		{r: /@[\w]+/g, t: 'decorator'},
		{r: /^\s*<\/?\w+.*?>/gm, t: 'tag'},
		{r: /^\s*(server|location|listen|root|index|error_page|access_log|proxy_pass|rewrite|return|ServerName|DocumentRoot|Directory|VirtualHost|AllowOverride|Require|Options|ErrorLog|CustomLog)\b/gm, t: 'keyword'},
		{r: /^[ \t]*[\w-]+:/gm, t: 'keyword'},
		{r: /\b(from|to)\b/g, t: 'constant'},
		{r: /\b(true|false|null|undefined|NaN|Infinity|None|True|False|NULL|yes|no|on|off)\b/g, t: 'constant'}
	];
	const keywordPatterns = [
		{r: /\b(IS NOT NULL|IS NULL|ORDER BY|GROUP BY|PRIMARY KEY|FOREIGN KEY|INNER JOIN|LEFT JOIN|RIGHT JOIN|OUTER JOIN|SELECT|FROM|WHERE|INSERT|INTO|UPDATE|DELETE|JOIN|LEFT|RIGHT|INNER|OUTER|ON|HAVING|LIMIT|OFFSET|CREATE|TABLE|DATABASE|INDEX|DROP|ALTER|ADD|COLUMN|REFERENCES|CONSTRAINT|UNION|DISTINCT|AS|AND|OR|NOT|IN|BETWEEN|LIKE|COUNT|SUM|AVG|MIN|MAX|DESC|ASC|DEFAULT|VALUES|SET)\b/g, t: 'keyword'},
		{r: /\b(INTEGER|INT|VARCHAR|CHAR|TEXT|DECIMAL|NUMERIC|FLOAT|DOUBLE|BOOLEAN|BOOL|DATE|DATETIME|TIMESTAMP|TIME|BLOB|BINARY)\b/g, t: 'builtin'},
		{r: /\b(int|char|float|double|bool|void|short|long|signed|unsigned|size_t|uint8_t|uint16_t|uint32_t|uint64_t|int8_t|int16_t|int32_t|int64_t|byte|sbyte|decimal|object|dynamic|var)\b/g, t: 'builtin'},
		{r: /\b(if|for|while|switch|catch|foreach)(?=\s*\()/g, t: 'keyword'},
		{r: /\b(function|class|const|let|var|def|namespace|interface|enum|new|throw|return|yield|await|async|static|public|private|protected|readonly|final|abstract|virtual|override|sealed|internal|typedef|struct|union|extern|synchronized|transient|native|strictfp|volatile|register)(?=\s)/g, t: 'keyword'},
		{r: /\b(else|elif|echo|this|that|self|parent|import|export|from|as|try|case|default|break|continue|do|use|require|include|trait|extends|implements|callable|iterable|mixed|string|pass|lambda|with|raise|then|fi|done|esac|endif|endfor|endwhile|sizeof|goto|type|package|using|lock|event|delegate|get|set|value|ref|out|params|checked|unchecked|unsafe|fixed|operator|explicit|implicit|where|range|defer|go|chan|select|fallthrough|map)\b/g, t: 'keyword'},
		{r: /(?<=\S)\s+(and|or|not|is|in)\s+(?=\S)/g, t: 'keyword'},
		{r: /\b(define|require_once|require|include_once|die|exit|print|printf|fprintf|sprintf|scanf|fscanf|var_dump|print_r|set_time_limit|function_exists|class_exists|method_exists|isset|empty|unset|array_key_exists|in_array|array_merge|array_push|array_pop|sizeof|strlen|substr|str_replace|str_split|preg_match|preg_replace|json_encode|json_decode|file_get_contents|file_put_contents|file_exists|is_array|is_string|is_numeric|is_object|session_start|mysqli_query|mysqli_connect|console\.log|alert|confirm|prompt|parseInt|parseFloat|isNaN|setTimeout|setInterval|clearTimeout|clearInterval|addEventListener|removeEventListener|querySelector|querySelectorAll|getElementById|getElementsByClassName|getElementsByTagName|malloc|calloc|realloc|free|make|len|append|cap|copy|close|delete|panic|recover)\b/g, t: 'builtin'}
	];
	const simplePatterns = [
		{r: /\b\d+\.?\d*([eE][+-]?\d+)?(px|em|rem|%|vh|vw|pt|cm|mm|in|deg|s|ms)?\b/g, t: 'number'},
		{r: /\b[\w-]{2,}(?=\s*:(?!:))/g, t: 'builtin'},
		{r: /::?[\w-]+/g, t: 'keyword'},
		{r: /\b[A-Z][a-z]+[A-Z]\w*/g, t: 'builtin'},
		{r: /\b[A-Z][\w]*[a-z]+[\w]*_[\w]*[a-z]+[\w]*/g, t: 'builtin'},
		{r: /\b[A-Z][A-Z0-9_]{2,}\b/g, t: 'constant'},
		{r: /\$(?!this\b)[\w]+|\$\{[\w]+\}/g, t: 'variable'},
		{r: /[\w]+(?=\s*\()/g, t: 'function'},
		{r: /===|!==|==|!=|<=|>=|\+=|-=|\*=|\/=|%=|&=|\|=|\^=|::|&&|\|\||<<|>>|\.\.\.|\?\?|\+\+|--|(?<=\s)[+\-*\/%<>=!&|^~](?=\s)/g, t: 'operator'}
	];
	function addToken(tokens, match, type) {
		for (let i = 0; i < tokens.length; i++) {
			if (match.index < tokens[i].p + tokens[i].l && match.index + match[0].length > tokens[i].p) {
				return false;
			}
		}
		tokens.push({p: match.index, l: match[0].length, t: type});
		return true;
	}
	function isInContext(text, index, ctx) {
		const before = text.substring(Math.max(0, index - 200), index);
		const lastLt = before.lastIndexOf('<');
		const lastGt = before.lastIndexOf('>');
		if (ctx === 'tag') {
			return lastLt > lastGt && lastLt > -1;
		}
		if (ctx === 'tagClose') {
			return lastLt > lastGt && lastLt > -1;
		}
		if (ctx === 'anchorClose') {
			const afterLt = before.substring(lastLt);
			return (lastLt > lastGt && lastLt > -1) && /^<(a|img)\b/i.test(afterLt);
		}
		if (ctx === 'cssSelector') {
			const char = before.charAt(before.length - 1);
			return /[\s{,;]/.test(char) || before.length === 0;
		}
		return true;
	}
	function highlight(text) {
		const tokens = [];
		let match;
		for (const p of patterns) {
			p.r.lastIndex = 0;
			while ((match = p.r.exec(text))) {
				addToken(tokens, match, p.t);
			}
		}
		for (const p of ctxPatterns) {
			p.r.lastIndex = 0;
			while ((match = p.r.exec(text))) {
				if (!p.ctx || isInContext(text, match.index, p.ctx)) {
					addToken(tokens, match, p.t);
				}
			}
		}
		for (const p of stringPatterns) {
			p.r.lastIndex = 0;
			while ((match = p.r.exec(text))) {
				addToken(tokens, match, p.t);
			}
		}
		for (const p of keywordPatterns) {
			p.r.lastIndex = 0;
			while ((match = p.r.exec(text))) {
				addToken(tokens, match, p.t);
			}
		}
		for (const p of simplePatterns) {
			p.r.lastIndex = 0;
			while ((match = p.r.exec(text))) {
				addToken(tokens, match, p.t);
			}
		}
		tokens.sort((a, b) => a.p - b.p);
		const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
		let html = '';
		let pos = 0;
		tokens.forEach((x) => {
			html += escape(text.slice(pos, x.p)) + '<span class="code-' + x.t + '">' + escape(text.slice(x.p, x.p + x.l)) + '</span>';
			pos = x.p + x.l;
		});
		html += escape(text.slice(pos));
		return html;
	}
	function init() {
		document.querySelectorAll('pre code').forEach((block) => {
			if (block.hasAttribute('data-highlighted')) {
				return;
			}
			block.setAttribute('data-highlighted', 'true');
			const text = block.textContent;
			block.innerHTML = highlight(text);
			const pre = block.parentElement;
			const wrapper = document.createElement('div');
			wrapper.className = 'code-block';
			pre.parentNode.insertBefore(wrapper, pre);
			wrapper.appendChild(pre);
			const btn = document.createElement('button');
			btn.className = 'code-copy';
			btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';
			btn.setAttribute('aria-label', 'Copy code to clipboard');
			btn.addEventListener('click', () => {
				navigator.clipboard.writeText(text).then(() => {
					btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
					btn.setAttribute('aria-label', 'Code copied');
					setTimeout(() => {
						btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';
						btn.setAttribute('aria-label', 'Copy code to clipboard');
					}, 2000);
				}).catch(() => {});
			});
			wrapper.appendChild(btn);
		});
	}
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init);
	} else {
		init();
	}
})();