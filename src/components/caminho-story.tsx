import Image from "next/image";

const chapters = [
  {
    date: "08 ABR 2019",
    title: "A partida",
    text: "Saí de Águas da Prata sozinho, depois de uma madrugada inteira de chuva. As estradas de terra viraram barro, e levei horas para chegar a Andradas. Em alguns trechos, era mais fácil carregar a bike do que pedalar.",
    photos: [
      { file: "P_20190408_080845_BF.webp", width: 1800, height: 1350, alt: "Ciclista ao lado da placa de Águas da Prata, onde nasceu o Caminho da Fé.", caption: "Águas da Prata: o começo de tudo." },
      { file: "P_20190408_140322_vHDR_Auto.webp", width: 1800, height: 1013, alt: "Ciclista com a bicicleta coberta de barro diante de um vale verde.", caption: "O primeiro dia, entre barro e montanhas." },
    ],
  },
  {
    date: "09 ABR 2019",
    title: "O caminho encontra companhia",
    text: "Saí sozinho, mas não terminei nem o primeiro dia assim. Conheci dois amigos e seguimos juntos até o fim do Caminho da Fé. Também guardo as pessoas que encontramos e aquelas que abriram as portas de suas casas para nos receber.",
    photos: [
      { file: "P_20190409_104732_BF.webp", width: 1350, height: 1800, alt: "Ciclista em primeiro plano e seus dois amigos pedalando ao fundo, perto de um portal.", caption: "Os dois amigos que o caminho me trouxe." },
      { file: "P_20190409_122545_BF.webp", width: 1350, height: 1800, alt: "Ciclista ao lado de uma árvore decorada com peças coloridas de crochê.", caption: "As surpresas que aparecem pelo caminho." },
    ],
  },
  {
    date: "10 — 12 ABR 2019",
    title: "Subidas, silêncio e imensidão",
    text: "Eu tinha estudado e me preparado, mas nunca tinha experimentado nada parecido. Foram infinitas subidas empurrando a bike e paisagens que não cabem numa descrição: precisam ser vistas com os próprios olhos.",
    photos: [
      { file: "P_20190410_095658_BF.webp", width: 1800, height: 1350, alt: "Ciclista diante da Porteira do Céu, com montanhas verdes ao fundo.", caption: "Uma parada na Porteira do Céu." },
      { file: "P_20190411_153918_vHDR_Auto.webp", width: 1800, height: 1013, alt: "Panorama de montanhas e vales verdes sob o céu azul.", caption: "A imensidão da serra." },
      { file: "P_20190412_101654_vHDR_Auto.webp", width: 1800, height: 1013, alt: "Placa de madeira indicando a divisa entre Minas Gerais e São Paulo em meio às árvores.", caption: "Entre Minas Gerais e São Paulo." },
    ],
  },
  {
    date: "13 ABR 2019",
    title: "Uma chegada, não o fim",
    text: "Passei por Campos do Jordão e cheguei a Aparecida. Depois de tanto esforço, concluir o Caminho da Fé valeu cada subida. Valeu tanto que voltei mais duas vezes. Mas, naquela viagem, eu ainda tinha estrada pela frente.",
    photos: [
      { file: "P_20190413_082302_BF.webp", width: 1800, height: 1350, alt: "Ciclista em frente ao portal de Campos do Jordão.", caption: "Passagem por Campos do Jordão." },
      { file: "P_20190413_125423_BF.webp", width: 1350, height: 1800, alt: "Ciclista comemorando em frente ao Santuário Nacional em Aparecida.", caption: "Aparecida: o Caminho da Fé concluído." },
    ],
  },
  {
    date: "15 ABR 2019",
    title: "A estrada continua",
    text: "Depois do Caminho, segui em direção ao litoral, passando pela Estrada Real, perto de Cunha, e por Paraty. A cada trecho, a paisagem mudava e a viagem ganhava um novo capítulo.",
    photos: [
      { file: "P_20190415_093211_vHDR_Auto.webp", width: 1013, height: 1800, alt: "Cachoeira cercada por vegetação, vista por trás da roda de uma bicicleta.", caption: "Uma pausa para olhar em volta." },
      { file: "P_20190415_095957_vHDR_Auto.webp", width: 1013, height: 1800, alt: "Marco da Estrada Real em meio à vegetação.", caption: "Pela Estrada Real." },
      { file: "P_20190415_105932_BF.webp", width: 1800, height: 1350, alt: "Ciclista junto ao letreiro de Paraty.", caption: "Chegada a Paraty." },
    ],
  },
  {
    date: "16 ABR 2019",
    title: "Quando a estrada encontra o mar",
    text: "A maravilhosa Rio-Santos trouxe uma nova recompensa: a estrada, a mata e o mar dividindo a mesma paisagem.",
    photos: [
      { file: "P_20190416_105550_vHDR_Auto.webp", width: 1800, height: 1013, alt: "Estrada entre morros cobertos de mata, com o mar ao fundo.", caption: "O mar aparece no horizonte." },
      { file: "P_20190416_120253_vHDR_Auto.webp", width: 1800, height: 1013, alt: "Vista do mar, de ilhas e montanhas a partir da estrada.", caption: "A Rio-Santos e suas paisagens." },
    ],
  },
  {
    date: "18 ABR 2019",
    title: "A praia e o reencontro",
    text: "O destino final era a bela Praia da Lagoinha, em Ubatuba, para encontrar a turma com quem sempre viajo para a praia. Saí sozinho e cheguei com mais histórias e encontros para guardar.",
    photos: [
      { file: "P_20190418_075733_vHDR_Auto.webp", width: 1800, height: 1013, alt: "Bicicleta na areia da praia, diante do mar e das montanhas.", caption: "A bike chegou à praia." },
    ],
  },
];

export default function CaminhoStory() {
  return (
    <section className="journey" aria-labelledby="journey-title">
      <header className="journey-header">
        <div className="eyebrow"><span className="eyebrow-dot" /> Um caminho em fotografias</div>
        <h3 id="journey-title">Saí sozinho.<br /><em>O caminho tinha outros planos.</em></h3>
        <p>De Águas da Prata a Ubatuba, uma viagem de bicicleta, encontros e paisagens que merecem ser vistas.</p>
        <a className="link-animated journey-skip" href="#historia-continua">Continuar lendo a história ↓</a>
      </header>

      {chapters.map((chapter, index) => (
        <div className="journey-chapter" key={chapter.date}>
          <div className="journey-chapter-intro">
            <span className="journey-chapter-number">{String(index + 1).padStart(2, "0")} / {chapter.date}</span>
            <h4>{chapter.title}</h4>
            <p>{chapter.text}</p>
          </div>
          <div className="journey-photos">
            {chapter.photos.map((photo) => (
              <figure className="journey-photo" key={photo.file}>
                <Image
                  src={`/caminho-da-fe/${photo.file}`}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
                <figcaption>{photo.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
