import type { AdfDocument, AdfNode } from './types.js';

export function textToAdf(text: string): AdfDocument {
  const paragraphs = text.split('\n\n').filter(Boolean);
  const content: AdfNode[] =
    paragraphs.length > 0
      ? paragraphs.map((p) => ({
          type: 'paragraph',
          content: [{ type: 'text', text: p.replace(/\n/g, ' ') }],
        }))
      : [{ type: 'paragraph', content: [] }];

  return { version: 1, type: 'doc', content };
}

export function adfToText(adf: AdfDocument | null | undefined): string {
  if (!adf) return '';
  return extractText(adf.content ?? []).trim();
}

function extractText(nodes: AdfNode[]): string {
  return nodes
    .map((node) => {
      switch (node.type) {
        case 'text':
          return node.text ?? '';
        case 'paragraph':
          return extractText(node.content ?? []) + '\n';
        case 'heading':
          return extractText(node.content ?? []) + '\n';
        case 'bulletList':
        case 'orderedList':
          return extractText(node.content ?? []);
        case 'listItem':
          return '• ' + extractText(node.content ?? []).trim() + '\n';
        case 'codeBlock':
          return extractText(node.content ?? []) + '\n';
        case 'blockquote':
          return '> ' + extractText(node.content ?? []).trim() + '\n';
        case 'hardBreak':
          return '\n';
        case 'rule':
          return '---\n';
        default:
          return extractText(node.content ?? []);
      }
    })
    .join('');
}
