import RsvpForm from "@/components/rsvp-form";
import CaminhoStory from "@/components/caminho-story";

export default function Home() {
  return (
    <main>
      {/* HEADER / NAVIGATION */}
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#inicio">
            <span className="brand-mark">✳</span>
            <span className="brand-text">Uma noite de <strong>brasilidades</strong></span>
          </a>
          <nav className="nav" aria-label="Navegação principal">
            <a href="#historia" className="nav-link">A história</a>
            <a href="#detalhes" className="nav-link nav-details">O encontro</a>
            <a href="#rsvp" className="nav-cta">Confirmar presença</a>
          </nav>
        </div>
      </header>

      {/* HERO */}
      <section className="hero" id="inicio">
        <div className="hero-inner">
          <div className="hero-content">
            <div className="eyebrow hero-eyebrow">
              <span className="eyebrow-dot" />
              Uma noite de brasilidades
            </div>
            <h1>Meu aniversário<br />de <em>40 anos.</em></h1>
            <p className="hero-subtitle">
              Um samba, uma mesa cheia e as pessoas que fazem a vida valer a festa. Falta só você.
            </p>
            <div className="hero-actions">
              <a href="#rsvp" className="btn-primary">Confirmar presença</a>
              <a href="#historia" className="link-animated" style={{ fontSize: 'var(--size-small)' }}>
                Conheça a história →
              </a>
            </div>
            <div className="hero-meta">
              <span>09 JAN 2027</span>
              <div className="hero-meta-divider" />
              <span>A PARTIR DAS 16H</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-visual-circle" />
            <div className="hero-visual-accent" style={{ top: '20%', left: '15%' }}>✳</div>
            <div className="hero-visual-accent" style={{ top: '60%', right: '10%', fontSize: '2.5rem' }}>♪</div>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <section className="marquee" aria-hidden="true">
        <div className="marquee-inner">
          <div className="marquee-item">
            <span>SAMBA</span>
            <span className="marquee-separator">✳</span>
            <span>CAIPIRINHA</span>
            <span className="marquee-separator">✳</span>
            <span>CHOPP GELADO</span>
            <span className="marquee-separator">✳</span>
            <span>BOAS HISTÓRIAS</span>
            <span className="marquee-separator">✳</span>
            <span>BRASILIDADES</span>
          </div>
          <div className="marquee-item">
            <span>SAMBA</span>
            <span className="marquee-separator">✳</span>
            <span>CAIPIRINHA</span>
            <span className="marquee-separator">✳</span>
            <span>CHOPP GELADO</span>
            <span className="marquee-separator">✳</span>
            <span>BOAS HISTÓRIAS</span>
            <span className="marquee-separator">✳</span>
            <span>BRASILIDADES</span>
          </div>
        </div>
      </section>

      {/* A HISTÓRIA */}
      <section className="story-section" id="historia">
        <div className="section-container">
          <div className="story-header">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              O começo de tudo
            </div>
            <h2>Toda festa é um<br /><em>cruzamento de caminhos.</em></h2>
          </div>

          <div className="story-content">
            <aside className="story-aside">
              <div className="story-aside-mark">✳</div>
              <h3 className="story-aside-title">Uma história<br />para compartilhar</h3>
              <div className="divider-wave" style={{ marginTop: 'var(--spacing-lg)' }} />
            </aside>

            <article className="story-copy">
              <p className="lead">A minha começou em casa, numa mesa cheia.</p>
              
              <p>Aprendi cedo que família e amigos não são "convidados": são extensão da gente. E que quem gosta de gente acaba virando anfitrião por vocação — organiza o churrasco, junta o pessoal, abre a porta. Sempre fui assim: agregador. Se tem uma coisa que eu sei fazer é transformar casa em ponto de encontro.</p>

              <p>Nesse meio-tempo, a vida foi me dando uns hobbies que dizem muito sobre mim. O samba — esse que a gente canta de olho fechado e bate na mesa sem perceber. O futebol — paixão de brasileiro, desculpa pra abraçar estranho e discutir com amigo. E a cozinha, onde eu me divirto: colocar a mão na massa, provar, ajustar o tempero, servir. Cozinhar é a minha forma de cuidar.</p>

              <p>Mas não pense que eu fico parado. Sou inquieto. Academia todo dia, pilates, fisioterapia — e aqui vai o conselho da minha amiga fisio, que virou lema: "a melhor dica pra envelhecer bem é ter um fisio pra chamar de seu". No meu caso, tenho dois. 😄</p>

              <p>E já pedalei muito, por esse Brasil afora. Fiz três vezes o Caminho da Fé, aquela travessia linda pela Serra da Mantiqueira — que é, ao mesmo tempo, cansaço, silêncio, fé e paisagem. Quem já fez sabe: o caminho não é sobre chegar. É sobre o que acontece com a gente no meio.</p>
            </article>

            <CaminhoStory />

            <article className="story-copy story-copy-continuation" id="historia-continua">
              <p>Em casa, tenho um porto seguro: um relacionamento de mais de 20 anos, de paz. Dessas pazes que não são ausência de nada — são presença de tudo. É o meu chão.</p>

              <p>E quando dá, viajo. Não importa muito pra onde: pelo Brasil ou fora dele, o que me move é conhecer — cultura, culinária, gente. Mas confesso: tenho uma paixão teimosa pelo meu país e pela riqueza da nossa cultura. É dela que eu nunca canso.</p>

              <p>Então, quando chegou a hora de comemorar meus 40 anos, a resposta foi óbvia: junta tudo num lugar só. O samba, a caipirinha, o chopp gelado, a comidinha de boteco, os amigos, a família, o Brasil. Essa festa é a minha vida em forma de noite: caminhos que se cruzam, gente que se encontra, e um samba tocando ao fundo.</p>

              <p className="signoff">Você é parte dessa história. Vem.</p>
            </article>
          </div>
        </div>
      </section>

      {/* O ENCONTRO */}
      <section className="details-section" id="detalhes">
        <div className="details-inner">
          <div className="details-header">
            <div>
              <div className="eyebrow" style={{ color: 'var(--color-green-light)' }}>
                <span className="eyebrow-dot" />
                Anote na agenda
              </div>
              <h2>O encontro<br /><em>já tem lugar.</em></h2>
            </div>
            <div className="details-seal">
              VEM<br />PRO<br />SAMBA<span>✳</span>
            </div>
          </div>

          <div className="detail-grid">
            <div className="detail-item">
              <div className="detail-number">01 — QUANDO</div>
              <h3>9 de janeiro<br />de 2027</h3>
              <p>Sábado, a partir das 16h</p>
            </div>
            <div className="detail-item">
              <div className="detail-number">02 — ONDE</div>
              <h3>Casa dos<br />meus pais</h3>
              <p>Rua Carlos Lima, 26</p>
            </div>
            <div className="detail-item">
              <div className="detail-number">03 — COMO VIR</div>
              <h3>Brasilidade<br />livre</h3>
              <p>Camisa colorida, vestido leve ou seu melhor look de boteco.</p>
            </div>
          </div>

          <p className="details-note">
            ✳ &nbsp; O importante é vir com vontade de celebrar.
          </p>
        </div>
      </section>

      {/* PLAYLIST */}
      <section className="playlist-section" id="playlist">
        <div className="playlist-inner">
          <div className="playlist-intro">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              A trilha da festa
            </div>
            <h2>Já pode entrar<br />no <em>clima.</em></h2>
            <p>Um gostinho do som que vai embalar o nosso encontro. Aperte o play e vem com a gente.</p>
            <a href="https://open.spotify.com/playlist/6fhVd4wdv46n2pfRhspch3" target="_blank" rel="noopener noreferrer" className="playlist-link">
              Abrir playlist no Spotify ↗
            </a>
          </div>
          <iframe
            className="playlist-player"
            title="Playlist da festa no Spotify"
            src="https://open.spotify.com/embed/playlist/6fhVd4wdv46n2pfRhspch3"
            width="100%"
            height="352"
            loading="lazy"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          />
        </div>
      </section>

      {/* RSVP */}
      <section className="rsvp-section" id="rsvp">
        <div className="rsvp-inner">
          <div className="rsvp-intro">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              A festa fica melhor com você
            </div>
            <h2>Seu lugar<br />nessa <em>história.</em></h2>
            <p className="rsvp-intro-text">
              Para preparar tudo com carinho, conte pra gente se você vem. E, claro, deixe sua sugestão de samba!
            </p>
            <div className="rsvp-decoration">
              <span className="rsvp-decoration-mark">✳</span>
              <span className="rsvp-decoration-text">Gente que<br />faz a festa</span>
            </div>
          </div>
          <div>
            <RsvpForm />
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-col-left">
            <span className="footer-mark">✳</span>
            <div className="footer-info">
              <h3>Uma noite de brasilidades.</h3>
              <p>Uma festa feita de encontros, memórias e samba.</p>
            </div>
          </div>
          <div className="footer-col-right">
            <div className="footer-meta">09 JAN 2027 · A PARTIR DAS 16H</div>
            <div className="footer-links">
              <a href="#inicio">Voltar ao topo ↑</a>
              <a href="/admin">Área do anfitrião</a>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
