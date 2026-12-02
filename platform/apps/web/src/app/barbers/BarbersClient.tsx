'use client';

import { useEffect, useState } from 'react';
import { BarberStudioSection } from './BarberStudioSection';
import { BarbersMasterclassVIPShowcase } from './BarbersMasterclassVIPShowcase';
import { BarbersHeader } from './BarbersHeader';
import { BarbersEmptyState } from './BarbersEmptyState';
import { BarberBreadcrumb } from './BarberBreadcrumb';
import {
  ALL_SPECIALTIES,
  filterBarbers,
  filterStudiosByCode,
  isBarberFilter,
  specialtyOptions,
  type BarberFilter,
} from './barbers-filter';
import { trackEvent } from '@/lib/analytics/analytics-core';
import type { StudioRoster } from '@/lib/api/studio-directory';

// T-4852a: довідник — це мережа, а не перша студія. Кожна студія з людьми має
// свій заголовок; людина з двома призначеннями показується один раз і називає
// обидві студії. Порожня (або відфільтрована) студія заголовка не отримує.

interface BarbersClientProps {
  studios: StudioRoster[];
  /** Стан із адреси (`?filter=top&q=іван&studio=kyiv`), щоб вид можна було надіслати. */
  initialFilter?: BarberFilter | undefined;
  initialQuery?: string | undefined;
  initialStudio?: string | undefined;
}

export function BarbersClient({
  studios,
  initialFilter = 'all',
  initialQuery = '',
  initialStudio = 'all',
}: BarbersClientProps) {
  const [activeFilter, setActiveFilter] = useState<BarberFilter>(
    isBarberFilter(initialFilter) ? initialFilter : 'all'
  );
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  // Одна студія з мережі або вся мережа; фільтр лише вибирає групи.
  const [studioCode, setStudioCode] = useState(initialStudio);

  // Restore filters from URL on browser back/forward.
  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const filter = params.get('filter');
      const q = params.get('q');
      const studio = params.get('studio');
      setActiveFilter(isBarberFilter(filter) ? (filter as BarberFilter) : 'all');
      setSearchQuery(q || '');
      setStudioCode(studio || 'all');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const everyone = studios.flatMap((studio) => studio.barbers);
  // T-4853a: набір чипів — «Усі» плюс спеціалізації завантажених майстрів.
  // Значення з адреси, якого немає в наборі, не лишає порожній екран.
  const specialties = specialtyOptions(everyone);
  const activeSpecialty = specialties.includes(activeFilter) ? activeFilter : ALL_SPECIALTIES;
  const groups = filterStudiosByCode(studios, studioCode)
    .map((studio) => ({
      ...studio,
      barbers: filterBarbers(studio.barbers, activeSpecialty, searchQuery),
    }))
    .filter((studio) => studio.barbers.length > 0);

  // Вид довідника живе в адресі: посилання на добірку не втрачає фільтр, а
  // оновлення сторінки повертає той самий список.
  useEffect(() => {
    const params = new URLSearchParams();
    if (activeSpecialty !== ALL_SPECIALTIES) params.set('filter', activeSpecialty);
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (studioCode !== 'all') params.set('studio', studioCode);
    const query = params.toString();
    window.history.replaceState(
      null,
      '',
      query ? `${window.location.pathname}?${query}` : window.location.pathname
    );
  }, [activeSpecialty, searchQuery, studioCode]);

  // Воронка довідника: скільки людей і студій гість справді отримав.
  useEffect(() => {
    trackEvent('barber_directory_viewed', {
      studio_count: studios.length,
      barber_count: studios.reduce((total, studio) => total + studio.barbers.length, 0),
    });
  }, [studios]);

  const resetFilters = () => {
    setActiveFilter(ALL_SPECIALTIES);
    setSearchQuery('');
    setStudioCode('all');
  };

  const filteredCount = groups.reduce((sum, g) => sum + g.barbers.length, 0);
  const filterParts: string[] = [];
  if (activeSpecialty !== ALL_SPECIALTIES) filterParts.push(`категорія «${activeSpecialty}»`);
  if (searchQuery.trim()) filterParts.push(`пошук «${searchQuery.trim()}»`);
  if (studioCode !== 'all') filterParts.push('студія');
  const filterText = filterParts.length > 0 ? `Фільтри: ${filterParts.join(', ')}. ` : '';
  const statusText = filteredCount === 0
    ? 'майстрів не знайдено'
    : `${filterText}Показано майстрів: ${filteredCount}`;

  return (
    <div className="mx-auto flex max-w-container flex-col gap-14 px-4 py-16 md:py-24">
      <span role="status" aria-live="polite" className="sr-only">
        {statusText}
      </span>
      <BarberBreadcrumb />
      <BarbersHeader
        activeFilter={activeSpecialty}
        onFilterChange={setActiveFilter}
        specialties={specialties}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        barberCount={everyone.length}
        studioCount={studios.length}
        studios={studios.map(({ code, name }) => ({ code, name }))}
        activeStudio={studioCode}
        onStudioChange={setStudioCode}
      />

      {groups.length === 0 && !studios.some((s) => s.error) ? (
        <BarbersEmptyState onReset={resetFilters} />
      ) : (
        <>
          {studios
            .filter((studio) => studio.error && studio.barbers.length === 0)
            .map((studio) => (
              <section
                key={studio.code}
                aria-labelledby={`studio-${studio.code}`}
                className="flex flex-col gap-4 rounded-card border border-line bg-surface-sunken p-6"
              >
                <h2 id={`studio-${studio.code}`} className="font-display text-h4 font-bold text-fg">
                  {studio.name}
                  {studio.city ? <span className="ml-3 text-body font-normal text-fg-secondary">{studio.city}</span> : null}
                </h2>
                <p className="text-body text-fg-secondary">
                  Не вдалося завантажити майстрів цієї студії. Спробуйте ще раз.
                </p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="inline-flex h-10 items-center justify-center rounded-input bg-accent px-4 font-text text-body font-medium text-accent-fg transition-colors hover:bg-fg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
                >
                  Спробувати ще раз
                </button>
              </section>
            ))}
          {groups.map((studio) => (
            <BarberStudioSection
              key={studio.code}
              code={studio.code}
              name={studio.name}
              city={studio.city}
              barbers={studio.barbers}
            />
          ))}
        </>
      )}

      <BarbersMasterclassVIPShowcase />
    </div>
  );
}
