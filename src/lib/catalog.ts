export const desktop = ['Windows', 'macOS', 'Linux'];
const mobile = ['Android', 'iOS'];
export const apps = [
  { name: 'Logseq', category: 'Notes', license: 'AGPL-3.0', platforms: [...desktop, ...mobile], description: 'Connect ideas in an outline with backlinks, daily pages, and tasks.', download: 'https://github.com/logseq/logseq/releases/latest' },
  { name: 'Joplin', category: 'Notes', license: 'AGPL-3.0', platforms: [...desktop, ...mobile], description: 'Keep Markdown notes and to-do lists in notebooks and sync them across devices.', download: 'https://joplinapp.org/help/install/' },
  { name: 'GIMP', category: 'Design', license: 'GPL-3.0', platforms: desktop, description: 'Retouch photos, work with layers, and edit raster graphics.', download: 'https://www.gimp.org/downloads/' },
  { name: 'Blender', category: 'Design', license: 'GPL', platforms: desktop, description: 'Model, sculpt, animate, and render 3D scenes.', download: 'https://www.blender.org/download/' },
  { name: 'VLC', category: 'Media', license: 'GPL-2.0', platforms: [...desktop, ...mobile], description: 'Play local media and network streams across a wide range of formats.', download: 'https://www.videolan.org/vlc/' },
  { name: 'ShareX', category: 'Utilities', license: 'GPL-3.0', platforms: ['Windows'], description: 'Capture regions, record screens, and annotate screenshots.', download: 'https://getsharex.com/downloads' },
  { name: 'HandBrake', category: 'Media', license: 'GPL-2.0', platforms: desktop, description: 'Convert and compress videos using device presets or your own encoding settings.', download: 'https://handbrake.fr/downloads.php' },
  { name: 'Audacity', category: 'Media', license: 'GPL-3.0', platforms: desktop, description: 'Record, edit, and mix audio with a multitrack waveform editor.', download: 'https://www.audacityteam.org/download/' },
  { name: 'Inkscape', category: 'Design', license: 'GPL', platforms: desktop, description: 'Draw illustrations, diagrams, typography, and scalable vector graphics.', download: 'https://inkscape.org/release/' },
  { name: 'Bitwarden', category: 'Utilities', license: 'GPL-3.0 clients', platforms: [...desktop, ...mobile, 'Web'], description: 'Store and generate passwords with a free personal vault and open source clients.', download: 'https://bitwarden.com/download/', web: 'https://vault.bitwarden.com/' },
  { name: 'LocalSend', category: 'Utilities', license: 'Apache 2.0', platforms: [...desktop, ...mobile, 'Web'], description: 'Send files between nearby devices over your local network.', download: 'https://localsend.org/download', web: 'https://web.localsend.org/', alternate: 'https://f-droid.org/packages/org.localsend.localsend_app/' },
];

export const editions = [
  { id: 'gutenberg-2680', title: 'Meditations', author: 'Marcus Aurelius · George Long', genre: 'Philosophy', source: 'Project Gutenberg', license: 'Public domain in the US', color: 'violet', pages: 0, description: 'Private reflections on attention, duty, and responding to what is within your control.', preview: 'https://www.gutenberg.org/cache/epub/2680/pg2680-images.html', download: 'https://www.gutenberg.org/ebooks/2680.epub3.images', format: 'EPUB' },
  { id: 'standard-meditations', title: 'Meditations', author: 'Marcus Aurelius · George Long', genre: 'Philosophy', source: 'Standard Ebooks', license: 'Public domain in the US', color: 'blue', pages: 0, description: 'A carefully typeset digital edition of George Long’s translation of the Stoic notebook.', preview: 'https://standardebooks.org/ebooks/marcus-aurelius/meditations/george-long/text', download: 'https://standardebooks.org/ebooks/marcus-aurelius/meditations/george-long/downloads/marcus-aurelius_meditations_george-long.epub', format: 'EPUB' },
  { id: 'gutenberg-4507', title: 'As a Man Thinketh', author: 'James Allen', genre: 'Personal growth', source: 'Project Gutenberg', license: 'Public domain in the US', color: 'rose', pages: 0, description: 'A short essay on the relationship between thought, action, and character.', preview: 'https://www.gutenberg.org/cache/epub/4507/pg4507-images.html', download: 'https://www.gutenberg.org/ebooks/4507.epub3.images', format: 'EPUB' },
  { id: 'openlibrary-meditations', title: 'Meditations', author: 'Marcus Aurelius · 1906 edition', genre: 'Philosophy', source: 'Open Library', license: 'Public domain in the US', color: 'amber', pages: 182, description: 'A digitized copy of the 1906 Dent and E. P. Dutton edition.', preview: 'https://openlibrary.org/books/OL7242701M/Meditations', download: 'https://archive.org/download/meditations00marcuoft/meditations00marcuoft.pdf', format: 'PDF' },
  { id: 'doab-open-education', title: 'Open Education', author: 'Patrick Blessinger and TJ Bliss, editors', genre: 'Education', source: 'Open Book Publishers', license: 'CC BY 4.0', color: 'teal', pages: 378, description: 'Essays on open educational resources, access to knowledge, and learning design.', preview: 'https://www.openbookpublishers.com/books/10.11647/obp.0103', download: 'https://zenodo.org/records/19846785/files/ac95136f-f19d-44fe-a3a1-621212381cec_book.pdf?download=1', format: 'PDF' },
];

export function bookTitle(id: string, books: { id: string; title: string }[]) {
  return editions.find((book) => book.id === id)?.title || books.find((book) => book.id === id)?.title;
}
