import RsvpForm from "@/components/rsvp-form";

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#inicio" aria-label="Uma noite de brasilidades, início">
          <span className="brand-mark">✳</span> UMA NOITE <span>DE BRASILIDADES</span>
        </a>
        <nav aria-label="Navegação principal">
          <a href="#historia">A história</a>
          <a href="#detalhes">O encontro</a>
          <a className="nav-cta" href="#rsvp">Confirmar presença <span>↗</span></a>
        </nav>
      </header>

      <section className="hero" id="inicio">
        <div className="hero-content">
          <p className="eyebrow"><span className="eyebrow-dot" /> UM CONVITE PARA CELEBRAR A VIDA</p>
          <h1>Uma noite<br />de <em>brasilidades.</em></h1>
          <p className="hero-description">Um samba, uma mesa cheia e as pessoas que fazem a vida valer a festa. Falta só você.</p>
          <div className="hero-actions">
            <a className="button button-light" href="#rsvp">Confirmar presença <span>↗</span></a>
            <a className="text-link" href="#historia">Conheça a história <span>↓</span></a>
          </div>
          <div className="hero-meta"><span>09 JAN 2027</span><span className="meta-divider" /><span>A PARTIR DAS 16H</span></div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-sun"><span>É DIA<br />DE FESTA!</span></div>
          <div className="art-flower flower-one">✳</div>
          <div className="art-flower flower-two">✳</div>
          <div className="art-disc"><div className="disc-center">♪</div></div>
          <div className="art-caption">BOAS HISTÓRIAS<br />MERECEM BRINDE <span>✦</span></div>
        </div>
        <div className="hero-bottom"><span>GENTE BOA, SAMBA E CORAÇÃO</span><span>FEITO PARA ESTAR JUNTO <span>✳</span></span></div>
      </section>

      <div className="ticker" aria-hidden="true"><span>SAMBA</span><b>✳</b><span>AMIZADE</span><b>✳</b><span>CAIPIRINHA</span><b>✳</b><span>BOAS HISTÓRIAS</span><b>✳</b><span>BRASILIDADES</span><b>✳</b><span>SAMBA</span></div>

      <section className="story section-wrap" id="historia">
        <div className="section-heading">
          <p className="eyebrow dark-eyebrow"><span className="eyebrow-dot" /> O COMEÇO DE TUDO</p>
          <h2>Toda festa é um<br /><em>cruzamento de caminhos.</em></h2>
        </div>
        <div className="story-grid">
          <div className="story-aside"><span className="aside-symbol">✳</span><p>UMA HISTÓRIA<br />PARA COMPARTILHAR</p><span className="aside-line" /></div>
          <div className="story-copy">
            <p className="lead">A minha começou em casa, numa mesa cheia.</p>
            <p>Aprendi cedo que família e amigos não são &ldquo;convidados&rdquo;: são extensão da gente. E que quem gosta de gente acaba virando anfitrião por vocação — organiza o churrasco, junta o pessoal, abre a porta. Sempre fui assim: agregador. Se tem uma coisa que eu sei fazer é transformar casa em ponto de encontro.</p>
            <p>Nesse meio-tempo, a vida foi me dando uns hobbies que dizem muito sobre mim. O samba — esse que a gente canta de olho fechado e bate na mesa sem perceber. O futebol — paixão de brasileiro, desculpa pra abraçar estranho e discutir com amigo. E a cozinha, onde eu me divirto: colocar a mão na massa, provar, ajustar o tempero, servir. Cozinhar é a minha forma de cuidar.</p>
            <p>Mas não pense que eu fico parado. Sou inquieto. Academia todo dia, pilates, fisioterapia — e aqui vai o conselho da minha amiga fisio, que virou lema: &ldquo;a melhor dica pra envelhecer bem é ter um fisio pra chamar de seu&rdquo;. No meu caso, tenho dois. 😄</p>
            <p>E já pedalei muito, por esse Brasil afora. Fiz três vezes o Caminho da Fé, aquela travessia linda pela Serra da Mantiqueira — que é, ao mesmo tempo, cansaço, silêncio, fé e paisagem. Quem já fez sabe: o caminho não é sobre chegar. É sobre o que acontece com a gente no meio.</p>
            <p>Em casa, tenho um porto seguro: um relacionamento de mais de 20 anos, de paz. Dessas pazes que não são ausência de nada — são presença de tudo. É o meu chão.</p>
            <p>E quando dá, viajo. Não importa muito pra onde: pelo Brasil ou fora dele, o que me move é conhecer — cultura, culinária, gente. Mas confesso: tenho uma paixão teimosa pelo meu país e pela riqueza da nossa cultura. É dela que eu nunca canso.</p>
            <p>Então, quando chegou a hora de fazer meu aniversário, a resposta foi óbvia: junta tudo num lugar só. O samba, a caipirinha, o chopp gelado, a comidinha de boteco, os amigos, a família, o Brasil. Essa festa é a minha vida em forma de noite: caminhos que se cruzam, gente que se encontra, e um samba tocando ao fundo.</p>
            <p className="story-signoff">Você é parte dessa história. Vem.</p>
          </div>
        </div>
      </section>

      <section className="details" id="detalhes">
        <div className="section-wrap">
          <div className="details-heading"><div><p className="eyebrow"><span className="eyebrow-dot" /> ANOTE NA AGENDA</p><h2>O encontro<br /><em>já tem lugar.</em></h2></div><div className="details-stamp" aria-hidden="true">VEM<br />PRO<br />SAMBA <span>✳</span></div></div>
          <div className="detail-grid">
            <div className="detail-item"><span className="detail-number">01 / QUANDO</span><h3>9 de janeiro<br />de 2027</h3><p>Sábado, a partir das 16h</p></div>
            <div className="detail-item"><span className="detail-number">02 / ONDE</span><h3>Casa dos<br />meus pais</h3><p>Rua Carlos Lima, 26</p></div>
            <div className="detail-item"><span className="detail-number">03 / COMO VIR</span><h3>Brasilidade<br />livre</h3><p>Camisa colorida, vestido leve ou seu melhor look de boteco.</p></div>
          </div>
          <p className="details-note">✳ &nbsp; O importante é vir com vontade de celebrar.</p>
        </div>
      </section>

      <section className="rsvp section-wrap" id="rsvp">
        <div className="rsvp-intro"><p className="eyebrow dark-eyebrow"><span className="eyebrow-dot" /> A FESTA FICA MELHOR COM VOCÊ</p><h2>Seu lugar<br />nessa <em>história.</em></h2><p>Para preparar tudo com carinho, conte pra gente se você vem. E, claro, deixe sua sugestão de samba!</p><div className="rsvp-decoration" aria-hidden="true">✳ <span>GENTE QUE<br />FAZ A FESTA</span></div></div>
        <RsvpForm />
      </section>

      <footer className="footer"><div><span className="footer-mark">✳</span><strong>Uma noite de brasilidades.</strong><p>Uma festa feita de encontros, memórias e samba.</p></div><div className="footer-end"><span>09 JAN 2027 · A PARTIR DAS 16H</span><a href="#inicio">VOLTAR AO TOPO ↑</a><a href="/admin">ÁREA DO ANFITRIÃO</a></div></footer>
    </main>
  );
}
