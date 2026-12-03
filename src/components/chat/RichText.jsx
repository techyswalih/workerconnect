import { useState } from "react";

/* Tiny, dependency-free renderer for chat answers:
   fenced code blocks, inline code, **bold**, bullet and numbered lists.
   It builds React elements (never raw HTML), so it is safe against injection. */

function inline(text, keyBase) {
  const parts = text.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2)
      return <code key={keyBase + i} className="rounded bg-black/10 px-1 py-0.5 font-mono text-[0.85em]">{part.slice(1, -1)}</code>;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4)
      return <strong key={keyBase + i}>{part.slice(2, -2)}</strong>;
    return part;
  });
}

function CodeBlock({ code, lang }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* ignore */ }
  };
  return (
    <div className="my-2 overflow-hidden rounded-xl bg-[#14181f] text-[#e6e9ef]">
      <div className="flex items-center justify-between px-3 py-1 text-[0.7rem] uppercase tracking-wide text-[#9aa4b2]">
        <span>{lang || "code"}</span>
        <button type="button" onClick={copy} className="font-semibold hover:text-white">{copied ? "Copied" : "Copy"}</button>
      </div>
      <pre className="overflow-x-auto px-3 pb-3 text-[0.82rem] leading-snug"><code>{code}</code></pre>
    </div>
  );
}

export default function RichText({ text }) {
  const blocks = [];
  const chunks = text.split(/```/);
  chunks.forEach((chunk, i) => {
    if (i % 2 === 1) {
      const nl = chunk.indexOf("\n");
      const lang = nl > -1 ? chunk.slice(0, nl).trim() : "";
      blocks.push(<CodeBlock key={`c${i}`} lang={lang} code={(nl > -1 ? chunk.slice(nl + 1) : chunk).replace(/\n$/, "")} />);
      return;
    }
    let list = null;
    const flush = () => {
      if (!list) return;
      const Tag = list.ordered ? "ol" : "ul";
      blocks.push(
        <Tag key={`l${i}-${blocks.length}`} className={`my-1 space-y-0.5 pl-5 ${list.ordered ? "list-decimal" : "list-disc"}`}>
          {list.items.map((it, k) => <li key={k}>{inline(it, `li${k}`)}</li>)}
        </Tag>
      );
      list = null;
    };
    chunk.split("\n").forEach((line, n) => {
      const bullet = line.match(/^\s*[-*•]\s+(.*)/);
      const num = line.match(/^\s*\d+[.)]\s+(.*)/);
      const head = line.match(/^#{1,4}\s+(.*)/);
      if (bullet || num) {
        const ordered = Boolean(num);
        if (!list || list.ordered !== ordered) { flush(); list = { ordered, items: [] }; }
        list.items.push((bullet || num)[1]);
        return;
      }
      flush();
      if (head) blocks.push(<p key={`h${i}-${n}`} className="mt-2 font-bold">{inline(head[1], `h${n}`)}</p>);
      else if (line.trim()) blocks.push(<p key={`p${i}-${n}`} className="my-1">{inline(line, `p${n}`)}</p>);
    });
    flush();
  });
  return <div className="space-y-0.5">{blocks}</div>;
}
