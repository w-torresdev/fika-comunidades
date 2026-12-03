import { PrismaClient, ClubPrivacy, ClubRole, MembershipStatus, BookSource, ClubBookStatus, ReadingStatus, PostType, SpoilerType } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando seed do banco de dados Fika...');

  const passwordHash = await argon2.hash('FikaDev123!', { type: argon2.argon2id });

  const alice = await prisma.user.upsert({
    where: { email: 'alice@fika.dev' },
    update: {},
    create: {
      email: 'alice@fika.dev',
      name: 'Alice Oliveira',
      username: 'alice_leitora',
      passwordHash,
      bio: 'Apaixonada por ficção científica e realismo mágico. Sempre com um café por perto.',
      isPublicShelf: true,
    },
  });

  const bruno = await prisma.user.upsert({
    where: { email: 'bruno@fika.dev' },
    update: {},
    create: {
      email: 'bruno@fika.dev',
      name: 'Bruno Santos',
      username: 'bruno_pag',
      passwordHash,
      bio: 'Leitor de fantasia épica e não-ficção histórica.',
      isPublicShelf: true,
    },
  });

  const clara = await prisma.user.upsert({
    where: { email: 'clara@fika.dev' },
    update: {},
    create: {
      email: 'clara@fika.dev',
      name: 'Clara Mendes',
      username: 'clara_m',
      passwordHash,
      bio: 'Moderadora de clubes de leitura e colecionadora de marcadores.',
      isPublicShelf: false,
    },
  });

  const booksData = [
    {
      slug: 'duna-frank-herbert',
      title: 'Duna',
      subtitle: 'As Crônicas de Duna — Livro 1',
      authors: ['Frank Herbert'],
      isbn13: '9788576573135',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9788576573135-L.jpg',
      pageCount: 680,
      publisher: 'Editora Aleph',
      publishedYear: 2017,
      language: 'pt-BR',
      categories: ['Ficção Científica', 'Clássicos'],
      source: BookSource.MANUAL,
      synopsis: 'Uma história épica de política, religião, ecologia e poder no planeta deserto de Arrakis.',
    },
    {
      slug: 'cem-anos-de-solidao-gabriel-garcia-marquez',
      title: 'Cem Anos de Solidão',
      authors: ['Gabriel García Márquez'],
      isbn13: '9788501012074',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9788501012074-L.jpg',
      pageCount: 448,
      publisher: 'Record',
      publishedYear: 2020,
      language: 'pt-BR',
      categories: ['Realismo Mágico', 'Literatura Latino-Americana'],
      source: BookSource.MANUAL,
      synopsis: 'A saga da família Buendía na cidade fictícia de Macondo ao longo de sete gerações.',
    },
    {
      slug: 'o-nome-do-vento-patrick-rothfuss',
      title: 'O Nome do Vento',
      subtitle: 'A Crônica do Matador do Rei — Dia 1',
      authors: ['Patrick Rothfuss'],
      isbn13: '9788599296493',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9788599296493-L.jpg',
      pageCount: 656,
      publisher: 'Editora Arqueiro',
      publishedYear: 2009,
      language: 'pt-BR',
      categories: ['Fantasia'],
      source: BookSource.MANUAL,
      synopsis: 'Kvothe narra sua própria história, desde sua infância em uma trupe de artistas até a Universidade.',
    },
    {
      slug: 'a-hora-da-estrela-clarice-lispector',
      title: 'A Hora da Estrela',
      authors: ['Clarice Lispector'],
      isbn13: '9788532531841',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9788532531841-L.jpg',
      pageCount: 88,
      publisher: 'Rocco',
      publishedYear: 2020,
      language: 'pt-BR',
      categories: ['Literatura Brasileira', 'Clássicos'],
      source: BookSource.MANUAL,
      synopsis: 'A história de Macabéa, uma datilógrafa alagoana no Rio de Janeiro, contada por Rodrigo S.M.',
    },
    {
      slug: 'projeto-hail-mary-andy-weir',
      title: 'Devoradores de Estrelas',
      subtitle: 'Project Hail Mary',
      authors: ['Andy Weir'],
      isbn13: '9786555602623',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9786555602623-L.jpg',
      pageCount: 496,
      publisher: 'Suma',
      publishedYear: 2021,
      language: 'pt-BR',
      categories: ['Ficção Científica'],
      source: BookSource.MANUAL,
      synopsis: 'Ryland Grace acorda de um coma em uma nave espacial sem lembrar quem é ou qual é sua missão.',
    },
  ];

  const books = [];
  for (const b of booksData) {
    const book = await prisma.book.upsert({
      where: { slug: b.slug },
      update: {},
      create: b,
    });
    books.push(book);
  }

  // Clubes: 2 públicos, 1 restrito, 1 privado
  const clubPublico1 = await prisma.club.upsert({
    where: { slug: 'cafe-e-ficcao-cientifica' },
    update: {},
    create: {
      slug: 'cafe-e-ficcao-cientifica',
      name: 'Café & Ficção Científica',
      description: 'Leituras mensais de sci-fi clássico e contemporâneo, sem pressa e com muito debate.',
      privacy: ClubPrivacy.PUBLIC,
      creator: { connect: { id: alice.id } },
      memberCount: 2,
      members: {
        create: [
          { userId: alice.id, role: ClubRole.OWNER, status: MembershipStatus.ACTIVE },
          { userId: bruno.id, role: ClubRole.MEMBER, status: MembershipStatus.ACTIVE },
        ],
      },
      books: {
        create: [
          { bookId: books[0].id, status: ClubBookStatus.CURRENT },
          { bookId: books[4].id, status: ClubBookStatus.WISHLIST },
        ],
      },
    },
  });

  const clubPublico2 = await prisma.club.upsert({
    where: { slug: 'classicos-latino-americanos' },
    update: {},
    create: {
      slug: 'classicos-latino-americanos',
      name: 'Clássicos Latino-Americanos',
      description: 'Explorando obras fundamentais da literatura brasileira e hispano-americana.',
      privacy: ClubPrivacy.PUBLIC,
      creator: { connect: { id: clara.id } },
      memberCount: 2,
      members: {
        create: [
          { userId: clara.id, role: ClubRole.OWNER, status: MembershipStatus.ACTIVE },
          { userId: alice.id, role: ClubRole.MODERATOR, status: MembershipStatus.ACTIVE },
        ],
      },
      books: {
        create: [
          { bookId: books[1].id, status: ClubBookStatus.CURRENT },
          { bookId: books[3].id, status: ClubBookStatus.COMPLETED },
        ],
      },
    },
  });

  await prisma.club.upsert({
    where: { slug: 'fantasia-epica-brasil' },
    update: {},
    create: {
      slug: 'fantasia-epica-brasil',
      name: 'Fantasia Épica Brasil',
      description: 'Clube restrito para leitores de sagas longas de fantasia.',
      privacy: ClubPrivacy.RESTRICTED,
      creator: { connect: { id: bruno.id } },
      memberCount: 1,
      members: {
        create: [{ userId: bruno.id, role: ClubRole.OWNER, status: MembershipStatus.ACTIVE }],
      },
      books: {
        create: [{ bookId: books[2].id, status: ClubBookStatus.CURRENT }],
      },
    },
  });

  await prisma.club.upsert({
    where: { slug: 'clube-secreto-da-madrugada' },
    update: {},
    create: {
      slug: 'clube-secreto-da-madrugada',
      name: 'Clube Secreto da Madrugada',
      description: 'Grupo privado de amigos para leituras experimentais.',
      privacy: ClubPrivacy.PRIVATE,
      creator: { connect: { id: alice.id } },
      memberCount: 1,
      members: {
        create: [{ userId: alice.id, role: ClubRole.OWNER, status: MembershipStatus.ACTIVE }],
      },
    },
  });

  // Progresso de leitura
  await prisma.userBook.upsert({
    where: { userId_bookId: { userId: alice.id, bookId: books[0].id } },
    update: {},
    create: {
      userId: alice.id,
      bookId: books[0].id,
      status: ReadingStatus.READING,
      currentPage: 250,
      startedAt: new Date(),
    },
  });

  // Posts com e sem spoiler
  const existingPosts = await prisma.post.count({ where: { clubId: clubPublico1.id } });
  if (existingPosts === 0) {
    await prisma.post.createMany({
      data: [
        {
          clubId: clubPublico1.id,
          authorId: alice.id,
          bookId: books[0].id,
          type: PostType.ANNOUNCEMENT,
          title: 'Boas-vindas à leitura de Duna!',
          content: 'Pessoal, nossa meta desta semana é chegar até a página 180. Compartilhem suas primeiras impressões sem spoilers aqui!',
          isPinned: true,
          isSpoiler: false,
          spoilerType: SpoilerType.NONE,
        },
        {
          clubId: clubPublico1.id,
          authorId: bruno.id,
          bookId: books[0].id,
          type: PostType.DISCUSSION,
          title: 'Sobre a cena do jantar em Arrakeen',
          content: 'A tensão política naquela mesa de jantar (por volta da página 210) mostra o quanto o Duque Leto já sabia da armadilha.',
          isSpoiler: true,
          spoilerType: SpoilerType.PAGE,
          spoilerPage: 210,
          spoilerLabel: 'Spoiler até p. 210 de Duna',
        },
        {
          clubId: clubPublico2.id,
          authorId: clara.id,
          bookId: books[1].id,
          type: PostType.DISCUSSION,
          title: 'Primeiras páginas de Macondo',
          content: 'A famosa frase de abertura já entrega o tom circular do tempo no livro. O que acharam?',
          isSpoiler: false,
          spoilerType: SpoilerType.NONE,
        },
      ],
    });
  }

  console.log('Seed concluído com sucesso!');
}

main()
  .catch((e) => {
    console.error('Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
