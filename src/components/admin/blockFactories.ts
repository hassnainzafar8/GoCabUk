import type { CmsBlock, CmsBlockType } from '../../types/cms';

export interface BlockCatalogItem {
  key: string;
  type: CmsBlockType;
  label: string;
  description: string;
  category: 'Text' | 'Media' | 'Layout' | 'Conversion' | 'Advanced';
  orderedList?: boolean;
}

export const BLOCK_CATALOG: BlockCatalogItem[] = [
  { key: 'paragraph', type: 'paragraph', label: 'Paragraph', description: 'Body copy text block', category: 'Text' },
  { key: 'heading', type: 'heading', label: 'Heading (H1–H6)', description: 'Section or sub-heading', category: 'Text' },
  { key: 'list_bullet', type: 'list', label: 'Bullet List', description: 'Unordered list items', category: 'Text', orderedList: false },
  { key: 'list_ordered', type: 'list', label: 'Numbered List', description: 'Ordered step list', category: 'Text', orderedList: true },
  { key: 'quote', type: 'quote', label: 'Quote / Testimonial', description: 'Highlighted quote with citation', category: 'Text' },
  { key: 'image', type: 'image', label: 'Image', description: 'Single image with alt text & caption', category: 'Media' },
  { key: 'gallery', type: 'gallery', label: 'Image Gallery', description: 'Responsive grid or bento gallery', category: 'Media' },
  { key: 'columns', type: 'columns', label: 'Columns', description: 'Multi-column layout container', category: 'Layout' },
  { key: 'separator', type: 'separator', label: 'Separator / Divider', description: 'Horizontal visual divider', category: 'Layout' },
  { key: 'spacer', type: 'spacer', label: 'Spacer', description: 'Vertical breathing space', category: 'Layout' },
  { key: 'table', type: 'table', label: 'Table', description: 'Structured rows & headers', category: 'Layout' },
  { key: 'button', type: 'button', label: 'Button', description: 'Single CTA button link', category: 'Conversion' },
  { key: 'cta', type: 'cta', label: 'Call to Action Box', description: 'Branded navy/teal banner with buttons', category: 'Conversion' },
  { key: 'faq', type: 'faq', label: 'FAQ / Accordion', description: 'Expandable questions & answers', category: 'Conversion' },
  { key: 'notice', type: 'notice', label: 'Notice Box', description: 'Info, tip, or important alert box', category: 'Conversion' },
  { key: 'internal_link', type: 'internal_link', label: 'Internal Link Card', description: 'Promote another GO CAB UK page', category: 'Conversion' },
  { key: 'pattern_ref', type: 'pattern_ref', label: 'Reusable Pattern', description: 'Insert a saved synced block pattern', category: 'Advanced' },
  { key: 'system_embed', type: 'system_embed', label: 'System Embed', description: 'Booking form, contact form, or fleet grid', category: 'Advanced' },
  { key: 'custom_html', type: 'custom_html', label: 'Custom HTML', description: 'Sanitized safe HTML snippet', category: 'Advanced' },
];

export function makeBlockId(): string {
  return `blk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createDefaultBlock(item: BlockCatalogItem): CmsBlock {
  const id = makeBlockId();
  switch (item.key) {
    case 'heading':
      return { id, type: 'heading', level: 2, text: 'New Heading' };
    case 'list_bullet':
      return { id, type: 'list', ordered: false, items: ['First point', 'Second point'] };
    case 'list_ordered':
      return { id, type: 'list', ordered: true, items: ['Step one', 'Step two'] };
    case 'quote':
      return { id, type: 'quote', text: 'Enter quote text here.', citation: '' };
    case 'image':
      return { id, type: 'image', media_id: null, src: '', alt: '', caption: '', align: 'center' };
    case 'gallery':
      return { id, type: 'gallery', layout: 'grid', columns: 3, items: [] };
    case 'button':
      return { id, type: 'button', label: 'Request a Quote', href: '/book', variant: 'primary', align: 'left' };
    case 'separator':
      return { id, type: 'separator', style: 'solid' };
    case 'spacer':
      return { id, type: 'spacer', height: 'md' };
    case 'columns':
      return {
        id,
        type: 'columns',
        layout: '50-50',
        columns: [
          { id: makeBlockId(), blocks: [{ id: makeBlockId(), type: 'paragraph', text: 'Left column text.' }] },
          { id: makeBlockId(), blocks: [{ id: makeBlockId(), type: 'paragraph', text: 'Right column text.' }] },
        ],
      };
    case 'table':
      return {
        id,
        type: 'table',
        caption: '',
        headers: ['Column 1', 'Column 2'],
        rows: [
          ['Value A', 'Value B'],
          ['Value C', 'Value D'],
        ],
      };
    case 'faq':
      return {
        id,
        type: 'faq',
        heading: 'Frequently Asked Questions',
        items: [{ question: 'How do I request a transfer quote?', answer: 'Submit your journey details using our online enquiry form.' }],
      };
    case 'cta':
      return {
        id,
        type: 'cta',
        heading: 'Ready to plan your journey?',
        body: 'Request a tailored written quotation from our UK private hire team.',
        button_label: 'Book Now',
        button_href: '/book',
        secondary_label: 'Contact Us',
        secondary_href: '/contact-us',
        tone: 'navy',
      };
    case 'notice':
      return { id, type: 'notice', variant: 'info', title: 'Helpful Note', text: 'Share important journey or pickup information here.' };
    case 'internal_link':
      return { id, type: 'internal_link', label: 'Heathrow Airport Transfers', href: '/heathrow-airport-transfers/', description: 'Direct private hire transfers to and from Heathrow terminals.' };
    case 'pattern_ref':
      return { id, type: 'pattern_ref', pattern_id: 0, pattern_name: '' };
    case 'system_embed':
      return { id, type: 'system_embed', embed_key: 'booking_form', heading: 'Request a Transfer Quote' };
    case 'custom_html':
      return { id, type: 'custom_html', html: '<p>Safe HTML content</p>' };
    default:
      return { id, type: 'paragraph', text: 'Start typing your paragraph content…', align: 'left' };
  }
}

export function cloneBlockWithNewId(block: CmsBlock): CmsBlock {
  const copy = JSON.parse(JSON.stringify(block)) as CmsBlock;
  copy.id = makeBlockId();
  if (copy.type === 'columns') {
    copy.columns = copy.columns.map((col) => ({
      id: makeBlockId(),
      blocks: col.blocks.map(cloneBlockWithNewId),
    }));
  }
  return copy;
}
