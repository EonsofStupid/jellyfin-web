import React, { type FC, useCallback, useEffect, useState } from 'react';

import type { ApiClient } from 'jellyfin-apiclient';

import { type ForkItem, imageUrl } from './api';

interface HeroCarouselProps {
    items: ForkItem[]
    apiClient: ApiClient
    onPlay: (item: ForkItem) => void
    onMore: (item: ForkItem) => void
}

const HeroCarousel: FC<HeroCarouselProps> = ({ items, apiClient, onPlay, onMore }) => {
    const [ index, setIndex ] = useState(0);
    const item = items[index];

    useEffect(() => {
        if (items.length < 2) return undefined;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
        const timer = window.setInterval(() => {
            setIndex(current => (current + 1) % items.length);
        }, 8000);
        return () => window.clearInterval(timer);
    }, [ items.length ]);

    const play = useCallback(() => {
        if (item) onPlay(item);
    }, [ item, onPlay ]);

    const more = useCallback(() => {
        if (item) onMore(item);
    }, [ item, onMore ]);

    const select = useCallback((next: number) => {
        setIndex(next);
    }, []);

    if (!item) return null;

    const backdrop = imageUrl(apiClient, item.Id || undefined, 'Backdrop', 1920)
        || imageUrl(apiClient, item.Id || undefined, 'Primary', 1200);
    const logo = item.ImageTags?.Logo ? imageUrl(apiClient, item.Id || undefined, 'Logo', 800) : undefined;
    const resume = Boolean(item.UserData?.PlaybackPositionTicks);

    return (
        <section className='forkHero' aria-roledescription='carousel' aria-label='Spotlight'>
            {backdrop && <img className='forkHeroBackdrop' src={backdrop} alt='' />}
            <div className='forkHeroScrim' />
            <div className='forkHeroBody'>
                {logo ? (
                    <img className='forkHeroLogo' src={logo} alt={item.Name || ''} />
                ) : (
                    <h1 className='forkHeroTitle'>{item.Name}</h1>
                )}
                {item.Overview && <p className='forkHeroOverview'>{item.Overview}</p>}
                <div className='forkActions'>
                    <button type='button' className='forkButton forkButtonPrimary forkFocus' onClick={play}>
                        {resume ? 'Resume' : 'Play'}
                    </button>
                    <button type='button' className='forkButton forkFocus' onClick={more}>
                        More Info
                    </button>
                </div>
            </div>
            {items.length > 1 && (
                <div className='forkHeroDots'>
                    {items.map((entry, entryIndex) => (
                        <HeroDot
                            key={entry.Id}
                            index={entryIndex}
                            active={entryIndex === index}
                            label={entry.Name || `Slide ${entryIndex + 1}`}
                            onSelect={select}
                        />
                    ))}
                </div>
            )}
        </section>
    );
};

interface HeroDotProps {
    index: number
    active: boolean
    label: string
    onSelect: (index: number) => void
}

const HeroDot: FC<HeroDotProps> = ({ index, active, label, onSelect }) => {
    const handleClick = useCallback(() => onSelect(index), [ index, onSelect ]);
    return (
        <button
            type='button'
            className={`forkHeroDot forkFocus${active ? ' forkHeroDotActive' : ''}`}
            aria-label={label}
            aria-current={active}
            onClick={handleClick}
        />
    );
};

export default HeroCarousel;
