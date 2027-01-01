import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { playbackManager } from 'components/playback/playbackmanager';
import { useApi } from 'hooks/useApi';
import { useUserViews } from 'hooks/api/useUserViews';

import {
    type ForkItem,
    getFavorites,
    getLatest,
    getNextUp,
    getResume,
    getSpotlight
} from './api';
import HeroCarousel from './HeroCarousel';
import MediaRow from './MediaRow';

import './fork.scss';

interface HomeState {
    spotlight: ForkItem[]
    resume: ForkItem[]
    nextUp: ForkItem[]
    favorites: ForkItem[]
    latest: Array<{ id: string, name: string, items: ForkItem[] }>
    loading: boolean
}

const ForkHome = () => {
    const navigate = useNavigate();
    const { __legacyApiClient__, user } = useApi();
    const { data: views } = useUserViews();
    const [ state, setState ] = useState<HomeState>({
        spotlight: [],
        resume: [],
        nextUp: [],
        favorites: [],
        latest: [],
        loading: true
    });

    useEffect(() => {
        const apiClient = __legacyApiClient__;
        const userId = user?.Id;
        if (!apiClient || !userId) return undefined;
        let cancelled = false;

        const libraries = (views?.Items || []).filter(view => view.CollectionType === 'movies' || view.CollectionType === 'tvshows');

        Promise.all([
            getSpotlight(apiClient, userId),
            getResume(apiClient, userId),
            getNextUp(apiClient, userId),
            getFavorites(apiClient, userId),
            Promise.all(libraries.map(async view => ({
                id: view.Id || view.Name || 'library',
                name: view.Name || 'Library',
                items: view.Id ? await getLatest(apiClient, userId, view.Id) : []
            })))
        ]).then(([ spotlight, resume, nextUp, favorites, latest ]) => {
            if (cancelled) return;
            setState({ spotlight, resume, nextUp, favorites, latest, loading: false });
        }).catch(err => {
            console.error('[ForkHome] failed to load', err);
            if (!cancelled) setState(current => ({ ...current, loading: false }));
        });

        return () => {
            cancelled = true;
        };
    }, [ __legacyApiClient__, user?.Id, views ]);

    const openItem = useCallback((item: ForkItem) => {
        if (!item.Id) return;
        navigate(`/details?id=${item.Id}`);
    }, [ navigate ]);

    const playItem = useCallback((item: ForkItem) => {
        if (!item.Id) return;
        void playbackManager.play({
            ids: [ item.Id ],
            serverId: item.ServerId || __legacyApiClient__?.serverId()
        });
    }, [ __legacyApiClient__ ]);

    return (
        <div className='forkPage'>
            {state.loading && <div className='forkSection'>Loading home…</div>}
            {__legacyApiClient__ && (
                <HeroCarousel
                    items={state.spotlight}
                    apiClient={__legacyApiClient__}
                    onPlay={playItem}
                    onMore={openItem}
                />
            )}
            {__legacyApiClient__ && (
                <>
                    <MediaRow title='Continue Watching' items={state.resume} apiClient={__legacyApiClient__} wide onOpen={openItem} />
                    <MediaRow title='Up Next' items={state.nextUp} apiClient={__legacyApiClient__} wide onOpen={openItem} />
                    {state.latest.map(row => (
                        <MediaRow
                            key={row.id}
                            title={`Recently Added in ${row.name}`}
                            items={row.items}
                            apiClient={__legacyApiClient__}
                            onOpen={openItem}
                        />
                    ))}
                    <MediaRow title='Favorites' items={state.favorites} apiClient={__legacyApiClient__} onOpen={openItem} />
                </>
            )}
        </div>
    );
};

export default ForkHome;
