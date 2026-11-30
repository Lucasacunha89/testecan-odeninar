import Link from "next/link";

export default function Home() {
  return (
    <main className="hero">
      <div className="topbar">
        <div className="logo"><b>PERSONAL</b>ise<i>.AI</i></div>
        <Link href="/fichas" className="tag">Minhas fichas</Link>
      </div>

      <section className="copy">
        <span className="kicker">// Não treine mais sozinho</span>
        <h1>
          <span className="brand"><span className="p">Personalise</span><span className="ai">.AI</span></span>
          <span className="sub">seu personal <em>de bolso</em></span>
        </h1>
        <p className="desc">
          Tenha na palma da mão o seu personal! Ele ajuda a <strong>montar ou entender sua ficha</strong>, além de{" "}
          <strong>mostrar como executar cada exercício</strong>.
        </p>
        <div className="pills">
          <Link className="pill" href="/perfil"><span>📋</span>Monta sua ficha</Link>
          <Link className="pill" href="/foto"><span>📸</span>Lê a ficha da academia</Link>
          <Link className="pill" href="/aparelhos"><span>🔎</span>Explica cada aparelho</Link>
        </div>
        <div className="cta-wrap">
          <Link className="cta" href="/perfil">
            Quero meu personal
            <span className="arrow">→</span>
          </Link>
          <div className="note">⚡ <span><b>Grátis</b> no protótipo. Leva 1 minuto.</span></div>
        </div>
      </section>

      <section className="stage" aria-label="Prévia do aplicativo">
        <div className="ring" /><div className="ring r2" />
        <div className="chip c1"><b>Vídeos + animação</b>de cada exercício</div>
        <div className="chip c2"><b>3+ fichas</b>montadas para o seu perfil</div>

        <div className="phone">
          <div className="screen">
            <div className="island" />
            <div className="status"><span>9:41</span><span>●●● 5G</span></div>
            <div className="app-head">
              <h3>Treino de <span>hoje</span></h3>
              <div className="avatar" aria-hidden="true" />
            </div>
            <div className="feature">
              <video src="/assets/personagem.mp4" poster="/assets/personagem-poster.jpg" autoPlay muted loop playsInline />
              <div className="over">
                <span className="live">AO VIVO</span>
                <h4>Desenvolvimento c/ halteres</h4>
                <p>4 × 10 · descanso 60s</p>
              </div>
            </div>
            <div className="sec"><b>Sua ficha A</b><span>ver tudo</span></div>
            <div className="rail">
              <div className="card-ex"><img src="/assets/ex-agachamento-barra.jpg" alt="Personal fazendo agachamento com barra" /><span className="play">▶</span><div className="lbl">Agachamento livre<small>Pernas · 4×8</small></div></div>
              <div className="card-ex"><img src="/assets/ex-rosca.jpg" alt="Personal fazendo rosca com halteres" /><span className="play">▶</span><div className="lbl">Rosca direta<small>Bíceps · 3×12</small></div></div>
              <div className="card-ex"><img src="/assets/ex-agachamento-halter.jpg" alt="Personal fazendo agachamento com halteres" /><span className="play">▶</span><div className="lbl">Agachamento c/ halter<small>Pernas · 3×12</small></div></div>
              <div className="card-ex"><img src="/assets/ex-aquecimento.jpg" alt="Personal orientando o aquecimento" /><span className="play">▶</span><div className="lbl">Aquecimento guiado<small>Mobilidade · 5 min</small></div></div>
            </div>
            <div className="tabbar"><span className="on">🏋️</span><span>📋</span><span>💬</span><span>👤</span></div>
          </div>
        </div>
      </section>
    </main>
  );
}
