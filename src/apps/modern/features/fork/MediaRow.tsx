import React, { type FC, useCallback, useRef } from 'react';

import type { ApiClient } from 'jellyfin-apiclient';

import type { ForkItem } from './api';
import MediaCard from './MediaCard';

interface MediaRowProps {
    title: string
    items: ForkItem[]
    apiClient: ApiClient
    wide?: boolean
    onOpen: (item: ForkItem) => void
}

const MediaRow: FC<MediaRowProps> = ({ title, items, apiClient, wide = false, onOpen }) => {
    const scroller = useRef<HTMLDivElement>(null);

    const scrollBy = useCallback((direction: number) => {
        const node = scroller.current;
        if (!node) return;
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        node.scrollBy({ left: direction * Math.max(280, node.clientWidth * 0.8), behavior: reduce ? 'auto' : 'smooth' });
    }, []);

    const scrollPrev = useCallback(() => scrollBy(-1), [ scrollBy ]);
    const scrollNext = useCallback(() => scrollBy(1), [ scrollBy ]);

    if (!items.length) return null;

    return (
        <section className='forkRow' aria-label={title}>
            <div className='forkRowHeader'>
                <h2 className='forkRowTitle'>{title}</h2>
                <div className='forkRowNav'>
                    <button type='button' className='forkIconButton forkFocus' onClick={scrollPrev} aria-label={`Scroll ${title} left`}>‹</button>
                    <button type='button' className='forkIconButton forkFocus' onClick={scrollNext} aria-label={`Scroll ${title} right`}>›</button>
                </div>
            </div>
            <div className='forkScroller' ref={scroller}>
                {items.map(item => (
                    <MediaCard
                        key={item.Id}
                        item={item}
                        apiClient={apiClient}
                        wide={wide}
                        onOpen={onOpen}
                    />
                ))}
            </div>
        </section>
    );
};

export default MediaRow;
