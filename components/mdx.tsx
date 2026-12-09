/**
 * 取材記事の本文（MDX）で使える部品。CMS のリッチテキストに置き換えやすいよう、数を絞る。
 *   ## 章の見出し            章（目次に出る）。lib/mdx.tsx が <ChapterTitle> に置きかえる
 *   <Q>質問</Q>              聞き手の質問（小見出し）。答えは、その下にふつうの段落で書く
 *   <Photo src alt caption align ratio />  写真。align="left" で文章の左に回りこむ（省くと中央）。ratio は縦横比（省くと 3/2。正方形 "1/1"、縦長 "2/3"）
 *   <Photos>…</Photos>      写真を2枚、横に並べる（中に <Photo> を2つ）
 *   <Quote>言葉</Quote>      本文から抜き出した、大きく見せる言葉（使わなくてもよい）
 *
 * 地の文＋本人の言葉で書く記事（一問一答にしないとき）は、次も使える。
 *   > 言葉                   本人の発言。地の文と交互に置く
 *   <Mark>大事な部分</Mark>  黄色の下線（大事だと思ったところに。1章に1〜2か所）
 *   <Readers>- …</Readers>   こんな人に読んでほしい（箇条書き）
 *   <Route title="">1. …</Route>   これまでの歩み（番号付きの箇条書き）
 *   <Point label="" title="">文</Point>   考え方・読みどころの囲み
 *   <Instagram href="" label="" />   Instagram へのリンク（ボタン）。カーソルを重ねると Instagram の色になる
 *   <Website href="" label="スクール名" />  公式サイトへのリンク（ボタン）。カーソルを重ねるとサイトの強調色になる
 *   2つを並べるときは <Links>…</Links> で囲む
 */
import Image from "next/image";
import type { ReactNode } from "react";

/** 章の見出し。番号は目次にだけ出す */
export function ChapterTitle({ id, children }: { id: string; no?: string; children: ReactNode }) {
  return (
    <h2 id={id} className="iv-section" data-reveal="title">
      <span className="reveal-line">
        <span className="reveal-ink">{children}</span>
      </span>
    </h2>
  );
}

export function Q({ children }: { children: ReactNode }) {
  return <h3 data-reveal="quick">{children}</h3>;
}

export function Quote({ children }: { children: ReactNode }) {
  return (
    <blockquote data-reveal="quick" className="relative !my-12 clear-both rounded-2xl bg-accent-soft/60 py-6 pr-6 pl-12 text-[1.125rem] leading-[1.7] font-medium md:pl-16 md:text-[1.375rem]">
      <span aria-hidden="true" className="absolute top-1 left-3 font-display text-[3.5rem] leading-none text-accent-bright/50 md:left-4 md:text-[4.5rem]">
        “
      </span>
      {children}
    </blockquote>
  );
}

export function Photo({
  src,
  alt,
  caption,
  align = "center",
  ratio = "3/2",
}: {
  src: string;
  alt: string;
  caption?: string;
  align?: "center" | "left";
  /** 写真の縦横比（横/縦）。省くと 3/2。正方形は "1/1"、縦長は "2/3" など */
  ratio?: string;
}) {
  const [w, h] = ratio.split("/").map(Number);
  // 正方形・縦長の写真は、幅をしぼって大きくなりすぎないようにする
  const tall = w / h <= 1.1;
  const width = align === "left" ? "!mt-6 md:float-left md:mr-8 md:mb-3 md:w-[44%]" : `!my-8 clear-both mx-auto ${tall ? "md:w-[52%]" : "md:w-[82%]"}`;
  return (
    <figure className={width}>
      <div data-reveal="photo" className="relative overflow-hidden rounded-xl bg-mist" style={{ aspectRatio: `${w} / ${h}` }}>
        <Image src={src} alt={alt} fill sizes={align === "left" || tall ? "(min-width: 768px) 420px, 100vw" : "(min-width: 768px) 680px, 100vw"} className="object-cover" />
      </div>
      {caption && <figcaption className="mt-2 text-xs leading-relaxed text-sub">{caption}</figcaption>}
    </figure>
  );
}

/** 写真を2枚、横に並べる（スマホでは縦に並ぶ）。中に <Photo> を2つ書く */
export function Photos({ children }: { children: ReactNode }) {
  return <div className="!my-8 clear-both mx-auto grid gap-x-4 gap-y-6 md:w-[82%] md:grid-cols-2 [&>figure]:!my-0 [&>figure]:!w-full">{children}</div>;
}

/** 本人の発言（本文の「> 言葉」）。地の文と交互に置く */
function Voice({ children }: { children?: ReactNode }) {
  return (
    <blockquote className="iv-voice" data-reveal="quick">
      {children}
    </blockquote>
  );
}

/** 本文の段落。スクロールで画面に入ったときに現れる */
function Para({ children }: { children?: ReactNode }) {
  return <p data-reveal="quick">{children}</p>;
}

/** 章の中の小見出し（### 見出し） */
function Sub({ children }: { children?: ReactNode }) {
  return <h3 data-reveal="quick">{children}</h3>;
}

/** 大事な部分に引く、黄色のマーカー */
export function Mark({ children }: { children: ReactNode }) {
  return <mark className="iv-mark">{children}</mark>;
}

/** こんな人に読んでほしい（中に箇条書きを書く） */
export function Readers({ children }: { children: ReactNode }) {
  return (
    <aside className="iv-box" data-reveal="quick">
      <p className="iv-box-label">こんな人に読んでほしい</p>
      {children}
    </aside>
  );
}

/** これまでの歩み（中に番号付きの箇条書きを書く） */
export function Route({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="iv-box iv-route" data-reveal="quick">
      <p className="iv-box-label">{title}</p>
      {children}
    </aside>
  );
}

/** 考え方・読みどころの囲み */
export function Point({ label, title, children }: { label: string; title: string; children: ReactNode }) {
  return (
    <aside className="iv-box iv-point" data-reveal="quick">
      <p className="iv-box-label">{label}</p>
      <p className="iv-point-title">{title}</p>
      {children}
    </aside>
  );
}

/** Instagram へのリンク。アカウント名（@〜）は href から取る */
export function Instagram({ href, label }: { href: string; label: string }) {
  const account = href.replace(/\/+$/, "").split("/").pop();
  return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="iv-insta" data-reveal="quick">
        <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4.2" />
          <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
        </svg>
        <span className="iv-insta-text">
          <span className="iv-insta-label">{label}</span>
          <span className="iv-insta-account">@{account}</span>
        </span>
        <span aria-hidden="true" className="iv-insta-arrow">→</span>
      </a>
  );
}

/** 公式サイト・予約ページへのリンク。URL の計測用の ?以降 は書かない */
export function Website({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="iv-insta iv-site" data-reveal="quick">
      <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.6 2.8 3.9 5.8 3.9 9s-1.3 6.2-3.9 9c-2.6-2.8-3.9-5.8-3.9-9S9.4 5.8 12 3z" />
      </svg>
      <span className="iv-insta-text">
        <span className="iv-insta-label">公式サイト</span>
        <span className="iv-insta-account">{label}</span>
      </span>
      <span aria-hidden="true" className="iv-insta-arrow">→</span>
    </a>
  );
}

/** リンクのボタンを横に並べる */
export function Links({ children }: { children: ReactNode }) {
  return <div className="iv-links">{children}</div>;
}

export const mdxComponents = { ChapterTitle, Q, Quote, Photo, Photos, Mark, Readers, Route, Point, Instagram, Website, Links, blockquote: Voice, p: Para, h3: Sub };
