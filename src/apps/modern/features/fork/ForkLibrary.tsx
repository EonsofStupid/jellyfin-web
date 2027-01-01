import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useApi } from 'hooks/useApi';
import { useUserViews } from 'hooks/api/useUserViews';
import useCurrentTab from 'hooks/useCurrentTab';

import { type ForkItem, getLibraryItems, imageUrl } from './api';
import MediaCard from './MediaCard';

import './fork.scss';

const LETTERS = [ '#', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('') ];
const SKELETON_KEYS = [ 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8' ];
const PAGE_SIZE = 40;

type ViewMode = 'poster' | 'thumbs' | 'list';

interface ForkLibraryProps {
    includeItemTypes: string
}

const ForkLibrary = ({ includeItemTypes }: ForkLibraryProps) => {
    const navigate = useNavigate();
    const { __legacyApiClient__, user } = useApi();
    const { libraryId } = useCurrentTab();
    const { data: views } = useUserViews();
    const [ items, setItems ] = useState<ForkItem[]>([]);
    const [ total, setTotal ] = useState(0);
    const [ loading, setLoading ] = useState(true);
    const [ sortBy, setSortBy ] = useState('SortName');
    const [ favoritesOnly, setFavoritesOnly ] = useState(false);
    const [ letter, setLetter ] = useState<string | undefined>();
    const [ view, setView ] = useState<ViewMode>('poster');
    const sentinel = useRef<HTMLDivElement>(null);

    const libraries = useMemo(
        () => (views?.Items || []).filter(entry => entry.CollectionType === 'movies' || entry.CollectionType === 'tvshows'),
        [ views ]
    );

    const load = useCallback(async (startIndex: number, replace: boolean) => {
        if (!__legacyApiClient__ || !user?.Id) return;
        setLoading(true);
        try {
            const result = await getLibraryItems(__legacyApiClient__, user.Id, {
                parentId: libraryId || undefined,
                includeItemTypes,
                startIndex,
                limit: PAGE_SIZE,
                sortBy,
                sortOrder: 'Ascending',
                nameStartsWith: letter && letter !== '#' ? letter : undefined,
                filters: favoritesOnly ? 'IsFavorite' : undefined
            });
            setTotal(result.total);
            setItems(current => replace ? result.items : [ ...current, ...result.items ]);
        } catch (err) {
            console.error('[ForkLibrary] failed to load', err);
        } finally {
            setLoading(false);
        }
    }, [ __legacyApiClient__, user?.Id, libraryId, includeItemTypes, sortBy, letter, favoritesOnly ]);

    useEffect(() => {
        void load(0, true);
    }, [ load ]);

    useEffect(() => {
        const node = sentinel.current;
        if (!node) return undefined;
        const observer = new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting) && !loading && items.length < total) {
                void load(items.length, false);
            }
        });
        observer.observe(node);
        return () => observer.disconnect();
    }, [ items.length, total, loading, load ]);

    const openItem = useCallback((item: ForkItem) => {
        if (item.Id) navigate(`/details?id=${item.Id}`);
    }, [ navigate ]);

    const onLibraryChange = useCallback((event: React.ChangeEvent<HTMLSelectElement>) => {
        const next = libraries.find(entry => entry.Id === event.target.value);
        if (!next) return;
        navigate(next.CollectionType === 'tvshows' ? `/tv?topParentId=${next.Id}` : `/movies?topParentId=${next.Id}`);
    }, [ libraries, navigate ]);

    const onSortChange = useCallback((event: React.ChangeEvent<HTMLSelectElement>) => {
        setSortBy(event.target.value);
    }, []);

    const toggleFavorites = useCallback(() => {
        setFavoritesOnly(current => !current);
    }, []);

    const showPoster = useCallback(() => setView('poster'), []);
    const showThumbs = useCallback(() => setView('thumbs'), []);
    const showList = useCallback(() => setView('list'), []);

    return (
        <div className='forkPage'>
            <div className='forkLibraryHeader'>
                <label>
                    Library
                    <select className='forkSelect forkFocus' value={libraryId || ''} onChange={onLibraryChange}>
                        {libraries.map(entry => (
                            <option key={entry.Id} value={entry.Id}>{entry.Name}</option>
                        ))}
                    </select>
                </label>
                <label>
                    Sort
                    <select className='forkSelect forkFocus' value={sortBy} onChange={onSortChange}>
                        <option value='SortName'>Title</option>
                        <option value='DateCreated'>Date added</option>
                        <option value='PremiereDate'>Release date</option>
                        <option value='CommunityRating'>Rating</option>
                    </select>
                </label>
                <button
                    type='button'
                    className={`forkChip forkFocus${favoritesOnly ? ' forkChipActive' : ''}`}
                    onClick={toggleFavorites}
                    aria-pressed={favoritesOnly}
                >
                    Favorites
                </button>
                <button type='button' className={`forkChip forkFocus${view === 'poster' ? ' forkChipActive' : ''}`} onClick={showPoster}>Posters</button>
                <button type='button' className={`forkChip forkFocus${view === 'thumbs' ? ' forkChipActive' : ''}`} onClick={showThumbs}>Thumbs</button>
                <button type='button' className={`forkChip forkFocus${view === 'list' ? ' forkChipActive' : ''}`} onClick={showList}>List</button>
            </div>

            <nav className='forkAlpha' aria-label='Jump to letter'>
                {LETTERS.map(value => (
                    <AlphaButton key={value} letter={value} active={letter === value} onSelect={setLetter} />
                ))}
            </nav>

            {view === 'list' ? (
                <div className='forkList'>
                    {items.map(item => (
                        <LibraryListRow key={item.Id} item={item} apiClient={__legacyApiClient__} onOpen={openItem} />
                    ))}
                </div>
            ) : (
                <div className={`forkGrid${view === 'thumbs' ? ' forkGridThumbs' : ''}`}>
                    {items.map(item => (
                        __legacyApiClient__ ? (
                            <MediaCard
                                key={item.Id}
                                item={item}
                                apiClient={__legacyApiClient__}
                                wide={view === 'thumbs'}
                                onOpen={openItem}
                            />
                        ) : null
                    ))}
                    {loading && SKELETON_KEYS.map(key => (
                        <div key={key} className='forkSkeleton' />
                    ))}
                </div>
            )}
            <div ref={sentinel} />
            {!loading && items.length === 0 && <p className='forkSection'>Nothing in this library yet.</p>}
        </div>
    );
};

interface AlphaButtonProps {
    letter: string
    active: boolean
    onSelect: (letter: string | undefined) => void
}

const AlphaButton = ({ letter, active, onSelect }: AlphaButtonProps) => {
    const handleClick = useCallback(() => {
        onSelect(active ? undefined : letter);
    }, [ active, letter, onSelect ]);
    return (
        <button type='button' className='forkFocus' aria-pressed={active} onClick={handleClick}>
            {letter}
        </button>
    );
};

interface LibraryListRowProps {
    item: ForkItem
    apiClient: ReturnType<typeof useApi>['__legacyApiClient__']
    onOpen: (item: ForkItem) => void
}

const LibraryListRow = ({ item, apiClient, onOpen }: LibraryListRowProps) => {
    const handleClick = useCallback(() => onOpen(item), [ item, onOpen ]);
    const art = apiClient && item.Id ? imageUrl(apiClient, item.Id, 'Primary', 120) : undefined;
    return (
        <button type='button' className='forkListRow forkFocus' onClick={handleClick}>
            {art ? <img src={art} alt='' /> : <span />}
            <span>
                <strong>{item.Name}</strong>
                <span className='forkCardMeta'>{item.ProductionYear}</span>
            </span>
            <span className='forkCardMeta'>{item.CommunityRating ? item.CommunityRating.toFixed(1) : ''}</span>
        </button>
    );
};

export default ForkLibrary;
