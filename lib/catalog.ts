// Catálogo do protótipo v0 (sem banco). A IA só pode escolher exercícios por estes slugs.
// youtube: id de um vídeo público (embed com crédito). Preencha depois de escolher os vídeos.

export type Grupo = "peito" | "costas" | "pernas" | "ombros" | "bracos" | "core";

export type Exercicio = {
  slug: string;
  nome: string;
  grupo: Grupo;
  musculos: readonly string[];
  aparelho: string;
  passos: readonly string[];
  erros: readonly string[];
  sinonimos: readonly string[];
  youtube?: { readonly id: string; readonly canal: string };
};

export const CATALOGO = [
  { slug: "supino-reto-barra", nome: "Supino reto com barra", grupo: "peito", musculos: ["peitoral maior", "tríceps", "deltoide anterior"], aparelho: "Banco reto com barra",
    passos: ["Deite com os olhos abaixo da barra e os pés firmes no chão", "Pegada um pouco mais larga que os ombros", "Desça a barra até a linha do mamilo, controlando", "Empurre para cima sem travar os cotovelos"],
    erros: ["Tirar o quadril do banco", "Quicar a barra no peito", "Cotovelos abertos a 90° do tronco"], sinonimos: ["supino reto", "supino com barra", "supino plano", "bench press"] },
  { slug: "supino-inclinado-halteres", nome: "Supino inclinado com halteres", grupo: "peito", musculos: ["peitoral superior", "deltoide anterior", "tríceps"], aparelho: "Banco inclinado e halteres",
    passos: ["Banco entre 30° e 45°", "Halteres na linha do peito, punhos firmes", "Desça até sentir o peito alongar", "Suba aproximando os halteres sem bater um no outro"],
    erros: ["Banco inclinado demais (vira exercício de ombro)", "Descer rápido demais", "Arquear muito a lombar"], sinonimos: ["supino inclinado", "supino inclinado com halter", "sup inclinado hlt"] },
  { slug: "crucifixo-maquina", nome: "Crucifixo no peck deck", grupo: "peito", musculos: ["peitoral maior"], aparelho: "Peck deck (voador)",
    passos: ["Ajuste o banco para as pegadas ficarem na altura do peito", "Costas apoiadas, cotovelos levemente flexionados", "Feche os braços à frente contraindo o peito", "Volte devagar até alongar"],
    erros: ["Banco alto ou baixo demais", "Usar o embalo", "Deixar o peso bater na volta"], sinonimos: ["crucifixo maquina", "peck deck", "voador", "fly maquina"] },
  { slug: "crossover-polia-alta", nome: "Crossover na polia alta", grupo: "peito", musculos: ["peitoral maior"], aparelho: "Crossover (polias)",
    passos: ["Polias no alto e um pé à frente do outro", "Tronco levemente inclinado à frente", "Traga as mãos para baixo, à frente do quadril", "Volte controlando até abrir o peito"],
    erros: ["Dobrar e esticar os cotovelos (vira tríceps)", "Usar peso que tira você do lugar"], sinonimos: ["crossover", "cross over", "cruzamento na polia"] },
  { slug: "flexao-de-braco", nome: "Flexão de braço", grupo: "peito", musculos: ["peitoral maior", "tríceps", "core"], aparelho: "Peso corporal",
    passos: ["Mãos um pouco além da largura dos ombros", "Corpo reto da cabeça aos pés", "Desça até o peito quase tocar o chão", "Empurre mantendo o abdômen firme"],
    erros: ["Quadril caído", "Descer só a cabeça", "Amplitude curta"], sinonimos: ["flexao", "apoio", "flexao de bracos"] },
  { slug: "puxada-frente", nome: "Puxada frente no pulley", grupo: "costas", musculos: ["latíssimo do dorso", "bíceps"], aparelho: "Puxador (pulley alto)",
    passos: ["Ajuste a almofada travando as coxas", "Pegada aberta, um pouco além dos ombros", "Puxe a barra até o alto do peito levando os cotovelos para baixo", "Suba controlando até esticar os braços"],
    erros: ["Jogar o tronco para trás", "Puxar atrás da nuca", "Puxar só com os braços, sem descer as escápulas"], sinonimos: ["puxada frente", "puxada alta", "pulldown", "puxador frente", "pulley frente"] },
  { slug: "remada-baixa-triangulo", nome: "Remada baixa com triângulo", grupo: "costas", musculos: ["latíssimo do dorso", "romboides", "bíceps"], aparelho: "Remada baixa (pulley baixo)",
    passos: ["Sente com joelhos levemente flexionados e coluna reta", "Puxe o triângulo até o abdômen", "Junte as escápulas no final", "Volte esticando os braços sem curvar as costas"],
    erros: ["Balançar o tronco", "Curvar a lombar na volta", "Encolher os ombros"], sinonimos: ["remada baixa", "remada sentada", "remada triangulo"] },
  { slug: "remada-curvada-barra", nome: "Remada curvada com barra", grupo: "costas", musculos: ["latíssimo do dorso", "romboides", "lombar"], aparelho: "Barra livre",
    passos: ["Joelhos levemente flexionados, tronco inclinado à frente", "Coluna neutra", "Puxe a barra até o umbigo", "Desça controlando"],
    erros: ["Arredondar a coluna", "Levantar o tronco a cada repetição", "Carga alta demais"], sinonimos: ["remada curvada", "remada pronada"] },
  { slug: "remada-unilateral-halter", nome: "Remada unilateral com halter (serrote)", grupo: "costas", musculos: ["latíssimo do dorso", "romboides"], aparelho: "Banco e halter",
    passos: ["Apoie joelho e mão do mesmo lado no banco", "Costas paralelas ao chão", "Puxe o halter em direção ao quadril", "Desça até esticar o braço"],
    erros: ["Girar o tronco", "Puxar para o peito em vez do quadril"], sinonimos: ["remada unilateral", "serrote", "remada serrote"] },
  { slug: "remada-maquina", nome: "Remada na máquina articulada", grupo: "costas", musculos: ["latíssimo do dorso", "romboides"], aparelho: "Máquina de remada articulada",
    passos: ["Ajuste o banco para a pegada ficar na altura do peito", "Peito apoiado na almofada", "Puxe levando os cotovelos para trás", "Volte devagar"],
    erros: ["Tirar o peito do apoio", "Amplitude curta"], sinonimos: ["remada maquina", "remada articulada"] },
  { slug: "agachamento-livre", nome: "Agachamento livre", grupo: "pernas", musculos: ["quadríceps", "glúteos", "posteriores", "core"], aparelho: "Barra livre (rack)",
    passos: ["Barra apoiada no trapézio, pés na largura dos ombros", "Inspire e trave o abdômen", "Desça levando o quadril para trás e para baixo", "Suba empurrando o chão"],
    erros: ["Joelhos fechando para dentro", "Calcanhar saindo do chão", "Arredondar a lombar no fundo"], sinonimos: ["agachamento", "agachamento livre", "squat"] },
  { slug: "agachamento-smith", nome: "Agachamento no smith", grupo: "pernas", musculos: ["quadríceps", "glúteos"], aparelho: "Smith machine",
    passos: ["Pés um pouco à frente da barra", "Destrave girando a barra", "Desça até as coxas ficarem paralelas ao chão", "Suba sem travar os joelhos"],
    erros: ["Pés muito para trás", "Esquecer de travar a barra no final"], sinonimos: ["agachamento smith", "agachamento guiado"] },
  { slug: "leg-press", nome: "Leg press 45°", grupo: "pernas", musculos: ["quadríceps", "glúteos"], aparelho: "Leg press 45°",
    passos: ["Costas e quadril bem apoiados", "Pés na largura dos ombros, no meio da plataforma", "Destrave e desça até os joelhos chegarem perto de 90°", "Empurre sem travar os joelhos"],
    erros: ["Tirar o quadril do banco no fundo", "Travar os joelhos em cima", "Joelhos fechando para dentro"], sinonimos: ["leg press", "leg 45", "leg press 45", "leg"] },
  { slug: "hack-machine", nome: "Agachamento no hack", grupo: "pernas", musculos: ["quadríceps", "glúteos"], aparelho: "Hack machine",
    passos: ["Costas apoiadas e ombros sob as almofadas", "Pés no meio da plataforma", "Desça controlando", "Suba empurrando com o pé inteiro"],
    erros: ["Calcanhar saindo da plataforma", "Descer rápido demais"], sinonimos: ["hack", "agachamento hack"] },
  { slug: "cadeira-extensora", nome: "Cadeira extensora", grupo: "pernas", musculos: ["quadríceps"], aparelho: "Cadeira extensora",
    passos: ["Ajuste o encosto para o joelho alinhar com o eixo da máquina", "Rolo apoiado logo acima do tornozelo", "Estenda as pernas até quase esticar", "Desça devagar"],
    erros: ["Joelho fora do eixo da máquina", "Usar o embalo", "Deixar o peso bater"], sinonimos: ["extensora", "cadeira extensora", "extensao de joelhos"] },
  { slug: "mesa-flexora", nome: "Mesa flexora", grupo: "pernas", musculos: ["posteriores da coxa"], aparelho: "Mesa flexora",
    passos: ["Deite de bruços com o joelho logo após a borda do banco", "Rolo acima do calcanhar", "Flexione os joelhos trazendo o rolo ao glúteo", "Volte controlando"],
    erros: ["Tirar o quadril do banco", "Amplitude curta"], sinonimos: ["mesa flexora", "flexora deitado", "flexora"] },
  { slug: "cadeira-flexora", nome: "Cadeira flexora", grupo: "pernas", musculos: ["posteriores da coxa"], aparelho: "Cadeira flexora",
    passos: ["Joelho alinhado com o eixo e coxa travada", "Rolo atrás do tornozelo", "Flexione puxando o rolo para baixo", "Volte devagar"],
    erros: ["Coxa sem a trava", "Soltar o peso na volta"], sinonimos: ["cadeira flexora", "flexora sentado"] },
  { slug: "stiff", nome: "Stiff com barra", grupo: "pernas", musculos: ["posteriores da coxa", "glúteos", "lombar"], aparelho: "Barra livre",
    passos: ["Em pé com a barra na frente das coxas", "Joelhos levemente flexionados e fixos", "Desça a barra rente às pernas levando o quadril para trás", "Suba contraindo os glúteos"],
    erros: ["Arredondar a coluna", "Dobrar os joelhos como num agachamento"], sinonimos: ["stiff", "levantamento terra romeno", "rdl"] },
  { slug: "cadeira-abdutora", nome: "Cadeira abdutora", grupo: "pernas", musculos: ["glúteo médio"], aparelho: "Cadeira abdutora",
    passos: ["Costas apoiadas, almofadas na lateral dos joelhos", "Abra as pernas controlando", "Segure 1 segundo", "Feche devagar"],
    erros: ["Usar o embalo", "Deixar as placas baterem"], sinonimos: ["abdutora", "cadeira abdutora", "abducao"] },
  { slug: "cadeira-adutora", nome: "Cadeira adutora", grupo: "pernas", musculos: ["adutores"], aparelho: "Cadeira adutora",
    passos: ["Almofadas na parte interna dos joelhos", "Feche as pernas controlando", "Abra devagar até sentir alongar"],
    erros: ["Abrir mais do que é confortável", "Usar o embalo"], sinonimos: ["adutora", "cadeira adutora", "aducao"] },
  { slug: "panturrilha-sentado", nome: "Panturrilha sentado", grupo: "pernas", musculos: ["sóleo", "gastrocnêmio"], aparelho: "Máquina de panturrilha",
    passos: ["Ponta dos pés na plataforma, almofada sobre as coxas", "Desça o calcanhar até alongar", "Suba o máximo na ponta dos pés", "Segure 1 segundo no alto"],
    erros: ["Amplitude curta", "Quicar no fundo"], sinonimos: ["panturrilha", "panturrilha sentado", "gemeos"] },
  { slug: "afundo-halteres", nome: "Afundo com halteres", grupo: "pernas", musculos: ["quadríceps", "glúteos"], aparelho: "Halteres",
    passos: ["Um pé à frente e outro atrás", "Tronco reto", "Desça até o joelho de trás quase tocar o chão", "Suba empurrando com a perna da frente"],
    erros: ["Joelho da frente passando muito da ponta do pé", "Tronco inclinado"], sinonimos: ["afundo", "avanco", "passada"] },
  { slug: "desenvolvimento-halteres", nome: "Desenvolvimento com halteres", grupo: "ombros", musculos: ["deltoide anterior", "deltoide lateral", "tríceps"], aparelho: "Banco com encosto e halteres",
    passos: ["Sentado com o encosto reto", "Halteres na altura das orelhas", "Empurre para cima sem bater os halteres", "Desça controlando"],
    erros: ["Arquear muito a lombar", "Descer abaixo do ombro sentindo dor"], sinonimos: ["desenvolvimento", "desenvolvimento halteres", "desenv hlt"] },
  { slug: "desenvolvimento-maquina", nome: "Desenvolvimento na máquina", grupo: "ombros", musculos: ["deltoide anterior", "deltoide lateral"], aparelho: "Máquina de desenvolvimento",
    passos: ["Ajuste o banco para as pegadas ficarem na altura dos ombros", "Costas apoiadas", "Empurre para cima", "Desça devagar"],
    erros: ["Banco baixo demais", "Tirar as costas do encosto"], sinonimos: ["desenvolvimento maquina"] },
  { slug: "elevacao-lateral", nome: "Elevação lateral com halteres", grupo: "ombros", musculos: ["deltoide lateral"], aparelho: "Halteres",
    passos: ["Em pé com os halteres ao lado do corpo", "Cotovelos levemente flexionados", "Eleve os braços até a altura dos ombros", "Desça devagar"],
    erros: ["Subir acima dos ombros", "Usar o embalo do corpo", "Encolher o trapézio"], sinonimos: ["elevacao lateral", "lateral", "abducao de ombros"] },
  { slug: "rosca-direta", nome: "Rosca direta com barra", grupo: "bracos", musculos: ["bíceps"], aparelho: "Barra livre",
    passos: ["Em pé, pegada na largura dos ombros", "Cotovelos colados ao corpo", "Suba a barra flexionando os cotovelos", "Desça até quase esticar"],
    erros: ["Balançar o tronco", "Levar os cotovelos para frente"], sinonimos: ["rosca direta", "rosca barra"] },
  { slug: "rosca-alternada", nome: "Rosca alternada com halteres", grupo: "bracos", musculos: ["bíceps", "braquial"], aparelho: "Halteres",
    passos: ["Halteres ao lado do corpo", "Suba um braço girando a palma para cima", "Desça controlando", "Alterne os lados"],
    erros: ["Usar o embalo", "Descer rápido"], sinonimos: ["rosca alternada", "rosca halteres"] },
  { slug: "triceps-polia", nome: "Tríceps na polia", grupo: "bracos", musculos: ["tríceps"], aparelho: "Polia alta com barra ou corda",
    passos: ["Barra ou corda na polia alta", "Cotovelos colados ao corpo", "Estenda os braços até esticar", "Volte até 90° sem mexer os cotovelos"],
    erros: ["Cotovelos abrindo", "Usar o peso do corpo"], sinonimos: ["triceps polia", "triceps pulley", "triceps corda", "triceps barra"] },
  { slug: "triceps-testa", nome: "Tríceps testa", grupo: "bracos", musculos: ["tríceps"], aparelho: "Banco reto e barra",
    passos: ["Deitado, barra acima do peito", "Flexione os cotovelos levando a barra à testa", "Mantenha os cotovelos apontados para cima", "Estenda de volta"],
    erros: ["Cotovelos abrindo", "Mexer os ombros"], sinonimos: ["triceps testa", "testa"] },
  { slug: "prancha", nome: "Prancha abdominal", grupo: "core", musculos: ["reto abdominal", "transverso"], aparelho: "Colchonete",
    passos: ["Antebraços no chão, cotovelos abaixo dos ombros", "Corpo reto da cabeça aos pés", "Contraia abdômen e glúteos", "Respire sem perder a postura"],
    erros: ["Quadril alto ou caído", "Prender a respiração"], sinonimos: ["prancha", "prancha isometrica", "plank"] },
] as const satisfies readonly Exercicio[];

export type Slug = (typeof CATALOGO)[number]["slug"];
export const SLUGS = CATALOGO.map((e) => e.slug) as [Slug, ...Slug[]];

export function porSlug(slug: string): Exercicio | undefined {
  return (CATALOGO as readonly Exercicio[]).find((e) => e.slug === slug);
}

/** Lista compacta para o prompt da IA: slug | nome | grupo | sinônimos */
export function catalogoParaPrompt(): string {
  return CATALOGO.map((e) => `${e.slug} | ${e.nome} | ${e.grupo} | ${e.sinonimos.join(", ")}`).join("\n");
}
