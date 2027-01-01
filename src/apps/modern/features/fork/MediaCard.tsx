import React, { type FC, useCallback } from 'react';

import type { ApiClient } from 'jellyfin-apiclient';

import { type ForkItem, imageUrl, progressPercent } from './api';

interface MediaCardProps {
    item: ForkItem
    apiClient: ApiClient
    wide?: boolean
    onOpen: (item: ForkItem) => void
}

const MediaCard: FC<MediaCardProps> = ({ item, apiClient, wide = false, onOpen }) => {
    let artType: 'Primary' | 'Backdrop' | 'Thumb' = 'Primary';
    if (wide && item.BackdropImageTags?.length) {
        artType = 'Backdrop';
    } else if (item.ImageTags?.Thumb) {
        artType = 'Thumb';
    }
    const art = imageUrl(apiClient, item.Id || undefined, artType, wide ? 640 : 400);
    const progress = progressPercent(item);

    const handleClick = useCallback(() => {
        onOpen(item);
    }, [ item, onOpen ]);

    return (
        <button
            type='button'
            className={`forkCard forkFocus${wide ? ' forkCardWide' : ''}`}
            onClick={handleClick}
            aria-label={item.Name || 'Media'}
        >
            {art ? (
                <img className='forkCardArt' src={art} alt='' />
            ) : (
                <span className='forkCardArt' />
            )}
            {progress > 0 && (
                <span className='forkProgress' aria-hidden='true'>
                    <span className='forkProgressBar' style={{ width: `${progress}%` }} />
                </span>
            )}
            <span className='forkCardPanel'>
                <span className='forkCardMeta'>{item.ProductionYear || item.SeriesName || ''}</span>
            </span>
            <span className='forkCardName'>{item.Name}</span>
            <span className='forkCardMeta'>
                {item.Type === 'Episode' ? item.SeriesName : item.ProductionYear}
            </span>
        </button>
    );
};

export default MediaCard;
