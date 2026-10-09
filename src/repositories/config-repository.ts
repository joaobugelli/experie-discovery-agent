import fs from 'node:fs/promises';
import path from 'node:path';
import { Campaign, CampaignSchema, Research, ResearchSchema } from '../types/schemas';

export type MarkdownCategory =
  | 'methodologies'
  | 'personas'
  | 'contexts'
  | 'goals'
  | 'hypotheses'
  | 'dynamics'
  | 'roles'
  | 'templates';

export interface ConfigRepository {
  getResearch(id: string): Promise<Research>;
  getCampaign(hashCode: string): Promise<Campaign>;
  getMarkdown(category: MarkdownCategory, name: string): Promise<string>;
}

export class LocalFileConfigRepository implements ConfigRepository {
  private baseDir: string;

  constructor(baseDir?: string) {
    this.baseDir = baseDir ?? path.resolve(process.cwd(), 'config');
  }

  async getResearch(id: string): Promise<Research> {
    const filePath = path.join(this.baseDir, 'researches', `${id}.json`);
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      const json = JSON.parse(content);
      return ResearchSchema.parse(json);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        throw new Error(`Pesquisa não encontrada com o id: "${id}" em ${filePath}`);
      }
      throw error;
    }
  }

  async getCampaign(hashCode: string): Promise<Campaign> {
    const filePath = path.join(this.baseDir, 'campaigns', `${hashCode}.json`);
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      const json = JSON.parse(content);
      return CampaignSchema.parse(json);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        throw new Error(`Campanha não encontrada com o hash_code: "${hashCode}" em ${filePath}`);
      }
      throw error;
    }
  }

  async getMarkdown(category: MarkdownCategory, name: string): Promise<string> {
    // Normaliza nome caso já venha com extensão .md
    const cleanName = name.endsWith('.md') ? name : `${name}.md`;
    const filePath = path.join(this.baseDir, category, cleanName);
    try {
      return await fs.readFile(filePath, 'utf-8');
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        throw new Error(`Arquivo Markdown não encontrado: categoria "${category}", nome "${cleanName}" em ${filePath}`);
      }
      throw error;
    }
  }
}
