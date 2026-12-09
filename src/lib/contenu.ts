import 'server-only';
import fs from 'fs/promises';
import path from 'path';
import matter from 'gray-matter';
import { marked } from 'marked';

// Pages éditoriales écrites en Markdown dans /content (À propos, FAQ, CGV…).
async function lireContenu(nom: string) {
    const brut = await fs.readFile(path.join(process.cwd(), 'content', `${nom}.md`), 'utf8');
    const { data, content } = matter(brut);
    return {
        titre: String(data.titre ?? ''),
        description: data.description ? String(data.description) : undefined,
        html: await marked.parse(content),
    };
}

export { lireContenu };
