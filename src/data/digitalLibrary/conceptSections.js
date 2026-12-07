export function groupPagesByConcept(pages = []) {
  const sections = [];

  for (const page of pages) {
    const title = String(page.chapter || 'Unclassified concept').trim() || 'Unclassified concept';
    const key = title.toLocaleLowerCase();
    const current = sections[sections.length - 1];

    if (!current || current.key !== key) {
      sections.push({
        id: `concept-${page.page}`,
        key,
        title,
        startPage: page.page,
        endPage: page.page,
        pages: [page],
      });
      continue;
    }

    current.endPage = page.page;
    current.pages.push(page);
  }

  return sections;
}
