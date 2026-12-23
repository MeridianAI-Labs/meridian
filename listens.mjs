import { readFileSync } from 'node:fs';

// O texto e as gravuras ficam em essays/everything-that-listens/. gerar.py monta as duas páginas; aqui entra só o <main>.
const folder = new URL('./essays/everything-that-listens/', import.meta.url);
export const listensFiles = ['estilo.css', 'cena.js', 'abertura.webp', 'final.webp', 'folha-final.webp', 'templo.webp', 'templo-linha.webp'];
export const listensFolder = folder;

export default function listens(author, pt = false) {
  const html = readFileSync(new URL(pt ? 'index.html' : 'en.html', folder), 'utf8');
  const [, version] = html.match(/estilo\.css\?v=(\w+)/);
  return {
    slug: 'everything-that-listens', date: '2026-12-22', layout: 'essay', lang: pt ? 'pt-BR' : 'en',
    title: pt ? 'Tudo o que escuta' : 'Everything That Listens', kind: pt ? 'Ensaio' : 'Essay',
    topics: ['AI security', 'Robotics'], authors: [author], cover: 'everything-that-listens.webp',
    summary: pt
      ? 'Ataques cibernéticos existem desde o começo da internet. O que muda quando colocamos inteligência artificial em todas as coisas?'
      : 'Cyberattacks are nearly as old as the internet. What changes when we put artificial intelligence in everything?',
    sections: [], version, wide: 'assets/everything-that-listens/abertura.webp',
    body: html.match(/<main[\s\S]*<\/main>/)[0].replace(/src="(?!https?:|\.\.\/)([^"]+)"/g, 'src="../../assets/everything-that-listens/$1"'),
  };
}
