import React, { useState, useMemo } from 'react';
import { Layers } from 'lucide-react';
import CarLoader from '../components/CarLoader';
import { BRANDS } from '../data/cars';
import { getAllDealersInCity, getOpenState } from '../data/dealers';
import { useApp } from '../context/AppContext';
import BrandLogo from '../components/BrandLogo';
import CustomSelect from '../components/CustomSelect';
import DealerCard from '../components/DealerCard';
import { useInfiniteList, InfiniteLoader, repeatSlice } from '../components/InfiniteScroll';
import { useFilterLoading } from '../utils/useSimulatedLoad';
import { PageHeader } from '../components/SectionHeader';

export default function DealersPage() {
  const { city } = useApp();
  const [brandFilter, setBrandFilter] = useState('');

  const isFiltering = useFilterLoading(`${city}-${brandFilter}`, 300);

  const activeBrands = useMemo(() => BRANDS.filter((b) => !b.hidden), []);
  const dealers = useMemo(() => getAllDealersInCity(city, brandFilter), [city, brandFilter]);
  const hrs = getOpenState();

  const { visibleCount, hasMore, isLoadingMore, sentinelRef, totalItems } = useInfiniteList(dealers.length, {
    pageSize: 10,
    resetKey: `${city}-${brandFilter}`,
    repeatWhenExhausted: true,
  });

  const shownDealers = useMemo(() => repeatSlice(dealers, visibleCount), [dealers, visibleCount]);

  return (
    <div className="max-w-[1060px] mx-auto px-4 sm:px-6 py-8">
      <PageHeader
        title={
          <>
            Authorized car dealers in <span className="text-brand">{city}</span>
          </>
        }
        description="Verified showrooms near you with address, distance, opening hours & phone."
        right={
          <CustomSelect
            value={brandFilter}
            onChange={setBrandFilter}
            ariaLabel="Filter by brand"
            className="w-48"
            buttonClassName="py-2 bg-surface text-xs font-medium"
            options={[
              { value: '', label: 'All brands', icon: <Layers className="w-4 h-4 text-muted" /> },
              ...activeBrands.map((b) => ({
                value: b.slug,
                label: b.name,
                icon: <BrandLogo brand={b} size={20} />,
              })),
            ]}
          />
        }
      />

      {isFiltering ? (
        <div className="bg-surface border border-line rounded-3xl p-12 flex items-center justify-center">
          <CarLoader size="lg" label="Loading dealers..." />
        </div>
      ) : (
        <>
          <div className="space-y-6">
            {shownDealers.map((d, idx) => (
              <DealerCard key={`${d.brand.slug}-${d.id}-${idx}`} dealer={d} hrs={hrs} />
            ))}
          </div>

          <InfiniteLoader
            hasMore={hasMore}
            isLoadingMore={isLoadingMore}
            sentinelRef={sentinelRef}
            shownCount={shownDealers.length}
            totalCount={totalItems}
          />
        </>
      )}
    </div>
  );
}
