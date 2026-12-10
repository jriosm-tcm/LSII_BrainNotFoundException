import { useLanguage } from '../i18n/LanguageContext';
import { useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CatalogGrid } from '../components/CatalogGrid';
import { useVideoNavigation } from '../hooks/useVideoNavigation';
import { useAllVideos } from '../hooks/useAllVideos';

const PAGE_SIZE = 12;

export function VideosPage() {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const heading = useRef<HTMLHeadingElement>(null);
  const query = searchParams.get('q') ?? '';
  const { loading, message, value } = useAllVideos(query);
  const openVideo = useVideoNavigation();

  const category = searchParams.get('category') ?? '';
  const categoryOf = (video: (typeof value)[number]) => video.category?.trim() || 'Other';
  const categories = [...new Set([...value.map(categoryOf), ...(category ? [category] : [])])]
    .sort((a, b) => a.localeCompare(b));
  const filteredVideos = category ? value.filter(video => categoryOf(video) === category) : value;
  const totalPages = Math.max(1, Math.ceil(filteredVideos.length / PAGE_SIZE));
  const requestedPage = Number(searchParams.get('page') ?? '1');
  const currentPage = Number.isSafeInteger(requestedPage) && requestedPage > 0
    ? Math.min(requestedPage, totalPages) : 1;
  const start = (currentPage - 1) * PAGE_SIZE;
  const end = Math.min(start + PAGE_SIZE, filteredVideos.length);
  const visibleVideos = filteredVideos.slice(start, end);
  const firstPageButton = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
  const pageButtons = Array.from({ length: Math.min(5, totalPages) }, (_, index) => firstPageButton + index);

  function changeCategory(next: string) {
    const params = new URLSearchParams(searchParams);
    params.delete('page');
    if (next) params.set('category', next);
    else params.delete('category');
    setSearchParams(params);
  }

  function goToPage(page: number) {
    if (page === currentPage || page < 1 || page > totalPages) return;
    const params = new URLSearchParams(searchParams);
    if (page === 1) params.delete('page');
    else params.set('page', String(page));
    setSearchParams(params);
    // Bring keyboard and screen-reader users back to the catalog heading.
    heading.current?.focus();
  }

  return (
    <>
      {(loading === 'loading' || loading === 'idle') && <p className="loading-state" aria-live="polite">{t("Loading videos...")}</p>}
      {loading === 'error' && <p role="alert">{message}</p>}
      {loading === 'success' && value.length === 0 && !query.trim() && (
        <p className="empty-state">{t("No videos yet. Upload your first video to get started.")}</p>
      )}
      <div className="discover-heading">
        <div>
          <span className="eyebrow">PROTUBE DISCOVER</span>
          <h1 ref={heading} tabIndex={-1} className="catalog-heading">
            {t("Explore videos")}<span className="heading-dot">.</span>
          </h1>
          <p>{t("Watch what creators are sharing.")}</p>
        </div>
        <span className="live-pill">
          <span className="live-dot" /> DISCOVER
        </span>
      </div>
      <div className="catalog-toolbar">
        <span className="section-title">{t("Latest uploads")}</span>
        <div className="catalog-filter">
          <label htmlFor="catalog-category">{t('Category')}</label>
          <select id="catalog-category" aria-label="Filter by category" value={category}
            onChange={event => changeCategory(event.target.value)}>
            <option value="">{t('All categories')}</option>
            {categories.map(name => <option key={name} value={name}>{name}</option>)}
          </select>
          <p>{filteredVideos.length} {t(filteredVideos.length === 1 ? 'video' : 'videos')}</p>
        </div>
      </div>
      {loading === 'success' && query.trim() && value.length === 0 && (
        <p className="empty-state">{t("No videos match your search. Try a different term.")}</p>
      )}
      {loading === 'success' && category && value.length > 0 && filteredVideos.length === 0 && (
        <p className="empty-state">{t('No videos match this category. Choose another category or All categories.')}</p>
      )}
      <CatalogGrid videos={visibleVideos} onWatch={openVideo} />
      {loading === 'success' && totalPages > 1 && (
        <nav className="catalog-pagination" aria-label="Catalog pagination">
          <p role="status" aria-live="polite">
            Showing {start + 1}–{end} of {filteredVideos.length} videos · Page {currentPage} of {totalPages}
          </p>
          <div className="catalog-page-buttons">
            <button type="button" onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1}>
              {t('Previous')}
            </button>
            {pageButtons.map(page => (
              <button type="button" key={page} aria-label={`Page ${page}`}
                aria-current={page === currentPage ? 'page' : undefined}
                onClick={() => goToPage(page)}>
                {page}
              </button>
            ))}
            <button type="button" onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages}>
              {t('Next')}
            </button>
          </div>
        </nav>
      )}
    </>
  );
}
