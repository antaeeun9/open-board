import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { createClient } from "@supabase/supabase-js";
import { MessageSquareText, Plus, Send, RefreshCw, Search, X, Clock3 } from "lucide-react";
import "./style.css";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

function formatDate(value) {
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit"
  }).format(new Date(value));
}

function App() {
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [author, setAuthor] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadPosts() {
    if (!supabase) { setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase
      .from("posts")
      .select("id, title, body, author, created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) setError("게시글을 불러오지 못했습니다. 데이터베이스 설정을 확인해 주세요.");
    else setPosts(data || []);
    setLoading(false);
  }

  useEffect(() => { loadPosts(); }, []);

  async function submitPost(event) {
    event.preventDefault();
    setError(""); setNotice("");
    if (!supabase) {
      setError("아직 데이터베이스 연결이 완료되지 않았습니다. 설치 안내의 환경변수 설정을 진행해 주세요.");
      return;
    }
    const cleanTitle = title.trim();
    const cleanBody = body.trim();
    const cleanAuthor = author.trim();
    if (!cleanTitle || !cleanBody) {
      setError("제목과 본문을 모두 입력해 주세요.");
      return;
    }
    if (cleanTitle.length > 100 || cleanBody.length > 5000 || cleanAuthor.length > 30) {
      setError("제목은 100자, 본문은 5,000자, 작성자명은 30자 이내로 입력해 주세요.");
      return;
    }
    setSubmitting(true);
    const { error: insertError } = await supabase.from("posts").insert({
      title: cleanTitle, body: cleanBody, author: cleanAuthor || "익명"
    });
    setSubmitting(false);
    if (insertError) {
      setError("게시글 등록에 실패했습니다. 잠시 후 다시 시도해 주세요.");
      return;
    }
    setTitle(""); setBody(""); setAuthor(""); setShowForm(false);
    setNotice("게시글을 등록했습니다.");
    await loadPosts();
  }

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter(p =>
      p.title.toLowerCase().includes(q) ||
      p.body.toLowerCase().includes(q) ||
      (p.author || "").toLowerCase().includes(q)
    );
  }, [posts, query]);

  if (!supabase) {
    return <SetupNotice />;
  }

  return (
    <main className="page">
      <header className="topbar">
        <a className="brand" href="/">
          <span className="brand-mark"><MessageSquareText size={19} /></span>
          <span>2027 일본 비전트립</span>
        </a>
        <span className="top-caption">2027 수원성 청년공동체</span>
      </header>

      <section className="hero">
        <div className="eyebrow"><span className="live-dot" /> OPEN COMMUNITY</div>
        <h1>일본 비전트립의<br /><em>이름을 지어주세요.</em></h1>
        <p>2027 일본 비전트립의 정식 팀명은??</p>
        <button className="primary-button hero-button" onClick={() => { setShowForm(true); setError(""); }}>
          <Plus size={18} /> 글 작성하기
        </button>
      </section>

      <section className="board">
        <div className="board-heading">
          <div>
            <div className="section-kicker">COMMUNITY WALL</div>
            <h2>게시글 <span>{posts.length}</span></h2>
          </div>
          <div className="board-actions">
            <label className="searchbox">
              <Search size={16} />
              <input value={query} onChange={e => setQuery(e.target.value)} placeholder="게시글 검색" />
            </label>
            <button className="icon-button" onClick={loadPosts} aria-label="새로고침"><RefreshCw size={17} /></button>
          </div>
        </div>

        {notice && <div className="notice">{notice}</div>}
        {error && <div className="error">{error}</div>}

        {loading ? (
          <div className="empty"><RefreshCw className="spin" size={22} /><p>게시글을 불러오는 중입니다.</p></div>
        ) : filteredPosts.length === 0 ? (
          <div className="empty">
            <div className="empty-icon"><MessageSquareText size={24} /></div>
            <h3>{query ? "검색 결과가 없습니다." : "아직 게시글이 없습니다."}</h3>
            <p>{query ? "다른 검색어를 입력해 보세요." : "첫 번째 이야기를 남겨보세요."}</p>
            {!query && <button className="text-button" onClick={() => setShowForm(true)}>첫 글 작성하기 <span>→</span></button>}
          </div>
        ) : (
          <div className="post-grid">
            {filteredPosts.map((post, index) => (
              <article
                className="post-card"
                key={post.id}
                onClick={() => setSelectedPost(post)}
                onKeyDown={e => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedPost(post);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`${post.title} 게시글 전체 보기`}
                style={{ cursor: "pointer" }}
              >
                <div className="post-topline">
                  <span className="post-number">NOTE {String(posts.length - index).padStart(2, "0")}</span>
                  <span className="post-date"><Clock3 size={13} /> {formatDate(post.created_at)}</span>
                </div>
                <h3>{post.title}</h3>
                <p className="post-body">{post.body}</p>
                <div className="post-author"><span className="avatar">{(post.author || "익").slice(0,1)}</span>{post.author || "익명"}</div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer><span>2027 일본 비전트립</span><span>서로를 존중하는 글을 남겨주세요.</span></footer>

      {selectedPost && (
        <div
          className="modal-backdrop"
          onMouseDown={e => { if (e.target === e.currentTarget) setSelectedPost(null); }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            background: "rgba(15, 23, 42, 0.58)"
          }}
        >
          <section
            className="compose post-reader"
            role="dialog"
            aria-modal="true"
            aria-labelledby="post-reader-title"
            style={{
              width: "min(760px, 100%)",
              maxHeight: "88vh",
              overflowY: "auto",
              background: "#fff",
              borderRadius: "18px",
              padding: "28px",
              boxSizing: "border-box"
            }}
          >
            <div className="compose-head" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "16px" }}>
              <div>
                <div className="section-kicker">POST DETAIL</div>
                <h2 id="post-reader-title" style={{ marginTop: "8px", overflowWrap: "anywhere" }}>{selectedPost.title}</h2>
                <div style={{ marginTop: "10px", color: "#64748b", fontSize: "13px" }}>
                  {selectedPost.author || "익명"} · {formatDate(selectedPost.created_at)}
                </div>
              </div>
              <button className="icon-button" onClick={() => setSelectedPost(null)} aria-label="게시글 닫기">
                <X size={19} />
              </button>
            </div>
            <div
              className="post-reader-body"
              style={{
                marginTop: "24px",
                paddingTop: "22px",
                borderTop: "1px solid #e2e8f0",
                color: "#334155",
                fontSize: "15px",
                lineHeight: 1.9,
                whiteSpace: "pre-wrap",
                overflowWrap: "anywhere",
                wordBreak: "break-word"
              }}
            >
              {selectedPost.body}
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "24px" }}>
              <button className="primary-button" onClick={() => setSelectedPost(null)}>닫기</button>
            </div>
          </section>
        </div>
      )}

      {showForm && (
        <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowForm(false); }}>
          <section className="compose" role="dialog" aria-modal="true" aria-labelledby="compose-title">
            <div className="compose-head">
              <div><div className="section-kicker">NEW POST</div><h2 id="compose-title">새 글 작성</h2></div>
              <button className="icon-button" onClick={() => setShowForm(false)} aria-label="닫기"><X size={19} /></button>
            </div>
            <form onSubmit={submitPost}>
              <label className="field-label">제목 <span>필수</span></label>
              <input className="field" value={title} onChange={e => setTitle(e.target.value)} maxLength={100} placeholder="제목을 입력해 주세요" required />
              <div className="field-meta">{title.length}/100</div>
              <label className="field-label body-label">본문 <span>필수</span></label>
              <textarea className="field textarea" value={body} onChange={e => setBody(e.target.value)} maxLength={5000} placeholder="함께 나누고 싶은 이야기를 적어주세요." required />
              <div className="field-meta">{body.length}/5,000</div>
              <label className="field-label author-label">작성자명 <small>선택 · 비워두면 익명으로 등록됩니다.</small></label>
              <input className="field" value={author} onChange={e => setAuthor(e.target.value)} maxLength={30} placeholder="익명" />
              <p className="privacy-note">게시글은 이 게시판에 접속한 모든 사람에게 공개됩니다.</p>
              {error && <div className="error">{error}</div>}
              <button className="primary-button submit-button" type="submit" disabled={submitting}>
                <Send size={16} /> {submitting ? "등록 중..." : "게시글 등록"}
              </button>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}

function SetupNotice() {
  return <main className="setup-page">
    <div className="setup-card">
      <div className="brand-mark"><MessageSquareText size={20} /></div>
      <div className="section-kicker">OPEN BOARD SETUP</div>
      <h1>데이터베이스 연결이<br />필요합니다.</h1>
      <p>사이트 화면은 준비되었습니다. 실제 게시글을 여러 사람과 공유하려면 Supabase 프로젝트를 만들고 환경변수를 설정해야 합니다.</p>
      <ol>
        <li>Supabase에서 새 프로젝트를 생성합니다.</li>
        <li>프로젝트의 Project URL과 anon/publishable key를 복사합니다.</li>
        <li>배포 서비스의 환경변수에 <code>VITE_SUPABASE_URL</code>, <code>VITE_SUPABASE_ANON_KEY</code>를 등록합니다.</li>
        <li><code>supabase-schema.sql</code> 내용을 Supabase SQL Editor에서 실행합니다.</li>
      </ol>
      <p className="setup-foot">자세한 순서는 압축 파일의 README.md에 정리되어 있습니다.</p>
    </div>
  </main>;
}

createRoot(document.getElementById("root")).render(<App />);
