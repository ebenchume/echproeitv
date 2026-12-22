import type {
  AdSlot,
  LiveState,
  NewsArticle,
  PublicMessage,
  ScheduleItem,
  VideoReport,
  VisitStats,
} from '../src/types/tv';

export interface EchproDatabase {
  admin: {
    email: string;
    passwordHash: string;
    salt: string;
    createdAt: string;
  } | null;
  live: LiveState;
  videos: VideoReport[];
  news: NewsArticle[];
  schedule: ScheduleItem[];
  ads: AdSlot[];
  messages: PublicMessage[];
  stats: VisitStats;
}

export function createInitialSeedData(): EchproDatabase {
  const today = new Date().toISOString().slice(0, 10);
  const dailyHistory: { date: string; count: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dailyHistory.push({
      date: d.toISOString().slice(0, 10),
      count: i === 0 ? 48 : 85 + ((i * 29) % 75),
    });
  }

  const live: LiveState = {
    isLive: false,
    activePlatform: 'youtube',
    youtubeUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    facebookUrl: 'https://www.facebook.com/facebook/videos/10153231379946729/',
    title: 'Telejornal da Noite — Edição de Inhambane [Exemplo]',
    description:
      'Acompanhe as principais notícias do dia na cidade da Maxixe e em toda a província de Inhambane. Substitua esta ligação no painel de administração quando iniciar uma emissão em directo.',
    nextProgramTitle: 'Telejornal da Noite — Edição Maxixe',
    nextProgramTime: '19:30 (CAT)',
    nextProgramHost: 'Redacção echpro ei tv',
    updatedAt: new Date().toISOString(),
  };

  const videos: VideoReport[] = [
    {
      id: 'vid-maxixe-baia',
      title: 'Baía de Inhambane: o quotidiano da travessia Maxixe–Inhambane',
      description:
        'Reportagem especial sobre o papel económico e social das embarcações que ligam diariamente as duas margens da baía. Conteúdo de exemplo para substituir no painel.',
      category: 'Sociedade',
      platform: 'youtube',
      url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
      thumbnailUrl: '/src/assets/images/maxixe_bay_news_1797946882073.jpg',
      date: '2026-12-20',
      duration: '08:42',
      featured: true,
      views: 1284,
      isSample: true,
      createdAt: '2026-12-20T18:00:00.000Z',
    },
    {
      id: 'vid-mercado-economia',
      title: 'Mercados locais da Maxixe reforçam oferta de frescos na época festiva',
      description:
        'Comerciantes e agricultores locais partilham os desafios do abastecimento e as expectativas de vendas no fecho do ano. Conteúdo de exemplo.',
      category: 'Economia',
      platform: 'youtube',
      url: 'https://www.youtube.com/watch?v=ScMzIvxBSi4',
      thumbnailUrl: '/src/assets/images/market_economy_report_1797946881320.jpg',
      date: '2026-12-19',
      duration: '06:15',
      featured: false,
      views: 842,
      isSample: true,
      createdAt: '2026-12-19T14:30:00.000Z',
    },
    {
      id: 'vid-torneio-desporto',
      title: 'Torneio juvenil de praia reúne equipas de bairros da Maxixe',
      description:
        'Jovens talentos do futebol local deram espectáculo na areia perante centenas de adeptos. Conteúdo de exemplo para demonstração.',
      category: 'Desporto',
      platform: 'facebook',
      url: 'https://www.facebook.com/facebook/videos/10153231379946729/',
      thumbnailUrl: '/src/assets/images/youth_sports_report_1797946882852.jpg',
      date: '2026-12-18',
      duration: '05:28',
      featured: false,
      views: 1510,
      isSample: true,
      createdAt: '2026-12-18T16:00:00.000Z',
    },
    {
      id: 'vid-cultura-timbila',
      title: 'Noite de Timbila celebra património cultural de Inhambane',
      description:
        'Mestres e jovens músicos subiram ao palco comunitário para preservar a sonoridade tradicional da província. Conteúdo de exemplo.',
      category: 'Cultura',
      platform: 'youtube',
      url: 'https://www.youtube.com/watch?v=jNQXAC9IVRw',
      thumbnailUrl: '/src/assets/images/culture_timbila_report_1797946882512.jpg',
      date: '2026-12-17',
      duration: '09:10',
      featured: false,
      views: 965,
      isSample: true,
      createdAt: '2026-12-17T20:15:00.000Z',
    },
    {
      id: 'vid-educacao-digital',
      title: 'Estudantes da Maxixe apostam em formação digital e empreendedorismo',
      description:
        'Visitámos centros de estudo onde jovens desenvolvem competências tecnológicas para o mercado regional. Conteúdo de exemplo.',
      category: 'Educação',
      platform: 'youtube',
      url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
      thumbnailUrl: '/src/assets/images/education_health_report_1797946882911.jpg',
      date: '2026-12-16',
      duration: '07:04',
      featured: false,
      views: 623,
      isSample: true,
      createdAt: '2026-12-16T11:00:00.000Z',
    },
    {
      id: 'vid-estudio-politica',
      title: 'Entrevista de estúdio: prioridades de infraestrutura e saúde para 2027',
      description:
        'Conversa aberta sobre saneamento, mobilidade urbana e atendimento nas unidades sanitárias da região. Conteúdo de exemplo.',
      category: 'Política',
      platform: 'youtube',
      url: 'https://www.youtube.com/watch?v=ScMzIvxBSi4',
      thumbnailUrl: '/src/assets/images/hero_broadcast_studio_1797946882957.jpg',
      date: '2026-12-15',
      duration: '14:20',
      featured: false,
      views: 1120,
      isSample: true,
      createdAt: '2026-12-15T19:00:00.000Z',
    },
  ];

  const news: NewsArticle[] = [
    {
      id: 'not-mobilidade-baia',
      title: 'Tráfego de passageiros na baía regista aumento na última semana do ano',
      summary:
        'Autoridades locais reforçam medidas de segurança marítima na ponte-cais da Maxixe para garantir travessias tranquilas.',
      content:
        'A ponte-cais da Maxixe voltou a registar elevada procura nos últimos dias, impulsionada pelas deslocações de famílias e visitantes que escolhem a província de Inhambane para a quadra festiva.\n\nOperadores locais sublinham a importância de respeitar a lotação máxima das embarcações e utilizar coletes salva-vidas durante todo o percurso entre a Maxixe e a cidade de Inhambane.\n\nNota: Este artigo é um conteúdo de exemplo preparado para demonstração da plataforma echpro ei tv. Substitua ou elimine através do painel de administração.',
      category: 'Sociedade',
      imageUrl: '/src/assets/images/maxixe_bay_news_1797946882073.jpg',
      author: 'Redacção echpro ei tv',
      date: '2026-12-22',
      readTime: '3 min',
      breaking: true,
      isSample: true,
      createdAt: '2026-12-22T08:00:00.000Z',
    },
    {
      id: 'not-comercio-local',
      title: 'Comércio da Maxixe dinamiza feiras de produtos agrícolas da província',
      summary:
        'Produtores de coco, castanha de caju, citrinos e hortícolas destacam maior procura junto dos mercados municipais.',
      content:
        'Os principais mercados da cidade da Maxixe arrancam a semana com boa movimentação comercial. Vendedores relatam que os produtos frescos vindos do interior da província continuam a liderar as preferências das famílias.\n\nAssociações de comerciantes defendem a continuidade das acções de limpeza e organização dos passeios para facilitar o acesso dos clientes.\n\nNota: Conteúdo de exemplo para substituir no painel de administração.',
      category: 'Economia',
      imageUrl: '/src/assets/images/market_economy_report_1797946881320.jpg',
      author: 'Equipa Economia',
      date: '2026-12-21',
      readTime: '2 min',
      breaking: true,
      isSample: true,
      createdAt: '2026-12-21T15:00:00.000Z',
    },
    {
      id: 'not-saude-prevencao',
      title: 'Campanha comunitária alerta para prevenção de doenças sazonais no verão',
      summary:
        'Profissionais de saúde recomendam atenção à água potável, higiene alimentar e combate aos focos de malária.',
      content:
        'Com o aumento das temperaturas e das chuvas típicas do verão em Inhambane, equipas comunitárias de saúde estão a percorrer bairros da Maxixe com acções de sensibilização.\n\nA recomendação central passa por manter os quintais limpos, evitar água parada e procurar imediatamente a unidade sanitária mais próxima perante sinais de febre persistente.\n\nNota: Conteúdo de exemplo para substituir no painel de administração.',
      category: 'Saúde',
      imageUrl: '/src/assets/images/education_health_report_1797946882911.jpg',
      author: 'Equipa Saúde & Sociedade',
      date: '2026-12-20',
      readTime: '2 min',
      breaking: false,
      isSample: true,
      createdAt: '2026-12-20T09:30:00.000Z',
    },
    {
      id: 'not-cultura-festival',
      title: 'Festival de Música e Dança Tradicional valoriza artistas emergentes',
      summary:
        'Iniciativa cultural pretende abrir mais palco aos grupos juvenis de Timbila e percussão da região sul.',
      content:
        'O intercâmbio entre gerações marcou o encerramento do encontro cultural em Inhambane. Jovens aprendizes apresentaram composições inspiradas nas raízes tradicionais, conquistando aplausos do público.\n\nA organização confirmou a intenção de tornar o evento trimestral em 2027.\n\nNota: Conteúdo de exemplo para substituir no painel de administração.',
      category: 'Cultura',
      imageUrl: '/src/assets/images/culture_timbila_report_1797946882512.jpg',
      author: 'Equipa Cultura',
      date: '2026-12-19',
      readTime: '2 min',
      breaking: false,
      isSample: true,
      createdAt: '2026-12-19T18:45:00.000Z',
    },
    {
      id: 'not-desporto-praia',
      title: 'Equipas juvenis preparam época desportiva de futebol e voleibol de praia',
      summary:
        'Clubes de bairro promovem captações abertas a rapazes e raparigas dos 14 aos 19 anos.',
      content:
        'A mobilização desportiva nos bairros da Maxixe ganha ritmo nesta época de férias escolares, com torneios amigáveis que promovem saúde e convívio entre jovens.\n\nNota: Conteúdo de exemplo para substituir no painel de administração.',
      category: 'Desporto',
      imageUrl: '/src/assets/images/youth_sports_report_1797946882852.jpg',
      author: 'Equipa Desporto',
      date: '2026-12-18',
      readTime: '2 min',
      breaking: false,
      isSample: true,
      createdAt: '2026-12-18T12:15:00.000Z',
    },
  ];

  const schedule: ScheduleItem[] = [
    {
      id: 'sch-seg-1',
      day: 'Segunda',
      startTime: '07:00',
      endTime: '08:30',
      programName: 'Manhã Maxixe',
      description: 'Revista matinal com agenda da cidade, trânsito, tempo e música moçambicana.',
      host: 'Apresentador Exemplo',
      isSample: true,
    },
    {
      id: 'sch-seg-2',
      day: 'Segunda',
      startTime: '12:30',
      endTime: '13:15',
      programName: 'Jornal do Meio-Dia',
      description: 'Síntese das notícias locais de Maxixe e da província de Inhambane.',
      host: 'Redacção echpro ei tv',
      isSample: true,
    },
    {
      id: 'sch-seg-3',
      day: 'Segunda',
      startTime: '19:30',
      endTime: '20:30',
      programName: 'Telejornal da Noite',
      description: 'A edição principal de informação com reportagens e entrevistas do dia.',
      host: 'Equipa de Informação',
      isSample: true,
    },
    {
      id: 'sch-ter-1',
      day: 'Terça',
      startTime: '07:00',
      endTime: '08:30',
      programName: 'Manhã Maxixe',
      description: 'Informação útil, avisos comunitários e participação dos telespectadores.',
      host: 'Apresentador Exemplo',
      isSample: true,
    },
    {
      id: 'sch-ter-2',
      day: 'Terça',
      startTime: '18:00',
      endTime: '19:00',
      programName: 'Negócios da Terra',
      description: 'Empreendedorismo local, agricultura, pescas e oportunidades na província.',
      host: 'Redacção Economia',
      isSample: true,
    },
    {
      id: 'sch-ter-3',
      day: 'Terça',
      startTime: '19:30',
      endTime: '20:30',
      programName: 'Telejornal da Noite',
      description: 'As notícias que marcam a actualidade de Inhambane e do país.',
      host: 'Equipa de Informação',
      isSample: true,
    },
    {
      id: 'sch-qua-1',
      day: 'Quarta',
      startTime: '12:30',
      endTime: '13:15',
      programName: 'Jornal do Meio-Dia',
      description: 'Directos e destaques da manhã na cidade da Maxixe.',
      host: 'Redacção echpro ei tv',
      isSample: true,
    },
    {
      id: 'sch-qua-2',
      day: 'Quarta',
      startTime: '19:30',
      endTime: '20:30',
      programName: 'Voz do Bairro',
      description: 'Reportagens feitas junto das comunidades e acompanhamento das denúncias recebidas.',
      host: 'Equipa Comunitária',
      isSample: true,
    },
    {
      id: 'sch-qui-1',
      day: 'Quinta',
      startTime: '17:30',
      endTime: '18:30',
      programName: 'Saúde em Dia',
      description: 'Conversas práticas com profissionais sobre prevenção e bem-estar familiar.',
      host: 'Convidados de Saúde',
      isSample: true,
    },
    {
      id: 'sch-qui-2',
      day: 'Quinta',
      startTime: '19:30',
      endTime: '20:30',
      programName: 'Telejornal da Noite',
      description: 'Edição principal de notícias e análise semanal.',
      host: 'Equipa de Informação',
      isSample: true,
    },
    {
      id: 'sch-sex-1',
      day: 'Sexta',
      startTime: '19:30',
      endTime: '20:30',
      programName: 'Telejornal da Noite',
      description: 'Balanço informativo da semana na província de Inhambane.',
      host: 'Equipa de Informação',
      isSample: true,
    },
    {
      id: 'sch-sex-2',
      day: 'Sexta',
      startTime: '21:00',
      endTime: '22:15',
      programName: 'Palco Inhambane',
      description: 'Cultura, música tradicional, talentos juvenis e agenda do fim-de-semana.',
      host: 'Redacção Cultura',
      isSample: true,
    },
    {
      id: 'sch-sab-1',
      day: 'Sábado',
      startTime: '10:00',
      endTime: '11:30',
      programName: 'Educação & Futuro',
      description: 'Debate sobre ensino, bolsas, formação técnica e inovação juvenil.',
      host: 'Redacção Educação',
      isSample: true,
    },
    {
      id: 'sch-sab-2',
      day: 'Sábado',
      startTime: '15:30',
      endTime: '17:00',
      programName: 'Jornada Desportiva',
      description: 'Acompanhamento dos torneios e campeonatos locais da província.',
      host: 'Equipa Desporto',
      isSample: true,
    },
    {
      id: 'sch-dom-1',
      day: 'Domingo',
      startTime: '19:00',
      endTime: '20:15',
      programName: 'Especial da Semana',
      description: 'Compilação das melhores reportagens exibidas durante a semana na echpro ei tv.',
      host: 'Redacção echpro ei tv',
      isSample: true,
    },
  ];

  const ads: AdSlot[] = [
    {
      id: 'ad-espaco-1',
      advertiserName: 'Espaço reservado para anunciante local',
      tagline: 'Divulgue a sua empresa na echpro ei tv',
      description:
        'Alcance milhares de espectadores na cidade da Maxixe e província de Inhambane através de banners, patrocínios de programas e reportagens comerciais.',
      imageUrl: '/src/assets/images/maxixe_bay_news_1797946882073.jpg',
      contactPhone: '+258 827473434',
      targetUrl: '#participacao',
      placement: 'banner',
      active: true,
      impressions: 240,
      clicks: 18,
      isSample: true,
    },
    {
      id: 'ad-espaco-2',
      advertiserName: 'Parceiro Comercial (Exemplo)',
      tagline: 'Apoie a comunicação digital em Inhambane',
      description:
        'Espaço ideal para comércio, turismo, restauração, educação e serviços locais. Gerível no painel de administração.',
      imageUrl: '/src/assets/images/market_economy_report_1797946881320.jpg',
      contactPhone: '+258 827473434',
      targetUrl: '#participacao',
      placement: 'lateral',
      active: true,
      impressions: 185,
      clicks: 11,
      isSample: true,
    },
  ];

  const messages: PublicMessage[] = [
    {
      id: 'msg-exemplo-1',
      type: 'Sugestão',
      name: 'Leitor de Exemplo',
      phone: '+258 84 000 0000',
      email: 'exemplo@echpro.mz',
      location: 'Bairro Chambone, Maxixe',
      message:
        'Esta é uma mensagem de exemplo para demonstrar como as sugestões, denúncias e avisos do público aparecem no painel de administração.',
      status: 'novo',
      createdAt: `${today}T07:30:00.000Z`,
    },
  ];

  return {
    admin: null,
    live,
    videos,
    news,
    schedule,
    ads,
    messages,
    stats: {
      totalVisits: dailyHistory.reduce((acc, item) => acc + item.count, 0),
      todayVisits: dailyHistory[dailyHistory.length - 1].count,
      dailyHistory,
    },
  };
}
