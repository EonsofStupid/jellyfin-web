import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import { playbackManager } from 'components/playback/playbackmanager';
import { useApi } from 'hooks/useApi';

import {
    type ForkItem,
    getEpisodes,
    getItem,
    getSeasons,
    getSimilar,
    imageUrl,
    progressPercent,
    ticksToMinutes
} from './api';
import MediaRow from './MediaRow';

import './fork.scss';

const ForkDetails = () => {
    const navigate = useNavigate();
    const [ params ] = useSearchParams();
    const itemId = params.get('id');
    const { __legacyApiClient__, user } = useApi();
    const [ item, setItem ] = useState<ForkItem | null>(null);
    const [ similar, setSimilar ] = useState<ForkItem[]>([]);
    const [ seasons, setSeasons ] = useState<ForkItem[]>([]);
    const [ seasonId, setSeasonId ] = useState<string>('');
    const [ episodes, setEpisodes ] = useState<ForkItem[]>([]);

    useEffect(() => {
        if (!__legacyApiClient__ || !user?.Id || !itemId) return undefined;
        let cancelled = false;
        Promise.all([
            getItem(__legacyApiClient__, user.Id, itemId),
            getSimilar(__legacyApiClient__, user.Id, itemId)
        ]).then(async ([ nextItem, nextSimilar ]) => {
            if (cancelled) return;
            setItem(nextItem);
            setSimilar(nextSimilar);
            if (nextItem.Type === 'Series' && nextItem.Id) {
                const nextSeasons = await getSeasons(__legacyApiClient__, user.Id!, nextItem.Id);
                if (cancelled) return;
                setSeasons(nextSeasons);
                setSeasonId(nextSeasons[0]?.Id || '');
            } else {
                setSeasons([]);
                setEpisodes([]);
            }
        }).catch(err => console.error('[ForkDetails] failed to load', err));
        return () => {
            cancelled = true;
        };
    }, [ __legacyApiClient__, user?.Id, itemId ]);

    useEffect(() => {
        if (!__legacyApiClient__ || !user?.Id || !item?.Id || item.Type !== 'Series' || !seasonId) return undefined;
        let cancelled = false;
        getEpisodes(__legacyApiClient__, user.Id, item.Id, seasonId).then(next => {
            if (!cancelled) setEpisodes(next);
        }).catch(err => console.error('[ForkDetails] episodes failed', err));
        return () => {
            cancelled = true;
        };
    }, [ __legacyApiClient__, user?.Id, item, seasonId ]);

    const play = useCallback(() => {
        if (!item?.Id) return;
        if (item.Type === 'Series') {
            const next = episodes.find(episode => !episode.UserData?.Played) || episodes[0];
            if (next?.Id) {
                void playbackManager.play({
                    ids: [ next.Id ],
                    serverId: next.ServerId || item.ServerId || __legacyApiClient__?.serverId()
                });
            }
            return;
        }
        void playbackManager.play({
            ids: [ item.Id ],
            serverId: item.ServerId || __legacyApiClient__?.serverId()
        });
    }, [ item, episodes, __legacyApiClient__ ]);

    const openItem = useCallback((next: ForkItem) => {
        if (next.Id) navigate(`/details?id=${next.Id}`);
    }, [ navigate ]);

    const onSeasonChange = useCallback((event: React.ChangeEvent<HTMLSelectElement>) => {
        setSeasonId(event.target.value);
    }, []);

    const badges = useMemo(() => {
        if (!item) return [];
        const streams = item.MediaStreams || item.MediaSources?.[0]?.MediaStreams || [];
        const video = streams.find(stream => stream.Type === 'Video');
        const audio = streams.find(stream => stream.Type === 'Audio');
        const list: string[] = [];
        if (item.ProductionYear) list.push(String(item.ProductionYear));
        if (item.CommunityRating) list.push(`★ ${item.CommunityRating.toFixed(1)}`);
        if (item.OfficialRating) list.push(item.OfficialRating);
        const runtime = ticksToMinutes(item.RunTimeTicks);
        if (runtime) list.push(runtime);
        if (video?.Height) {
            if (video.Height >= 2160) list.push('4K');
            else if (video.Height >= 1080) list.push('1080p');
            else list.push(`${video.Height}p`);
        }
        if (video?.VideoRange && video.VideoRange !== 'SDR') list.push(video.VideoRange);
        if (audio?.Codec) list.push(audio.Codec.toUpperCase());
        if (audio?.Channels) list.push(`${audio.Channels}.0`);
        return list;
    }, [ item ]);

    if (!item || !__legacyApiClient__) {
        return <div className='forkPage forkSection'>Loading details…</div>;
    }

    const backdrop = imageUrl(__legacyApiClient__, item.Id || undefined, 'Backdrop', 1920)
        || imageUrl(__legacyApiClient__, item.Id || undefined, 'Primary', 1200);
    const logo = item.ImageTags?.Logo ? imageUrl(__legacyApiClient__, item.Id || undefined, 'Logo', 800) : undefined;
    const cast = (item.People || []).filter(person => person.Type === 'Actor').slice(0, 16);
    const resume = Boolean(item.UserData?.PlaybackPositionTicks);

    return (
        <div className='forkPage'>
            <section className='forkHero' aria-label={item.Name || 'Details'}>
                {backdrop && <img className='forkHeroBackdrop' src={backdrop} alt='' />}
                <div className='forkHeroScrim' />
                <div className='forkHeroBody'>
                    {logo ? <img className='forkHeroLogo' src={logo} alt={item.Name || ''} /> : <h1 className='forkHeroTitle'>{item.Name}</h1>}
                    <div className='forkChips'>
                        {badges.map(badge => <span key={badge} className='forkBadge'>{badge}</span>)}
                    </div>
                    {item.Overview && <p className='forkHeroOverview'>{item.Overview}</p>}
                    <div className='forkActions'>
                        <button type='button' className='forkButton forkButtonPrimary forkFocus' onClick={play}>
                            {resume ? 'Resume' : 'Play'}
                        </button>
                    </div>
                </div>
            </section>

            {cast.length > 0 && (
                <section className='forkSection' aria-label='Cast'>
                    <h2 className='forkRowTitle'>Cast</h2>
                    <div className='forkCast'>
                        {cast.map(person => (
                            <CastPerson
                                key={`${person.Id || person.Name}-${person.Role || ''}`}
                                name={person.Name || 'Unknown'}
                                role={person.Role || undefined}
                                image={person.Id && person.PrimaryImageTag ? imageUrl(__legacyApiClient__, person.Id, 'Primary', 200) : undefined}
                            />
                        ))}
                    </div>
                </section>
            )}

            {item.Type === 'Series' && (
                <section className='forkSection' aria-label='Episodes'>
                    <div className='forkRowHeader'>
                        <h2 className='forkRowTitle'>Episodes</h2>
                        <select className='forkSelect forkFocus' value={seasonId} onChange={onSeasonChange} aria-label='Season'>
                            {seasons.map(season => (
                                <option key={season.Id} value={season.Id || ''}>{season.Name}</option>
                            ))}
                        </select>
                    </div>
                    {episodes.map(episode => (
                        <EpisodeRow key={episode.Id} episode={episode} apiClient={__legacyApiClient__} onPlay={playEpisode} />
                    ))}
                </section>
            )}

            <MediaRow title='More like this' items={similar} apiClient={__legacyApiClient__} onOpen={openItem} />
        </div>
    );
};

function playEpisode(episode: ForkItem) {
    if (episode.Id) {
        void playbackManager.play({
            ids: [ episode.Id ],
            serverId: episode.ServerId || undefined
        });
    }
}

interface CastPersonProps {
    name: string
    role?: string
    image?: string
}

const CastPerson = ({ name, role, image }: CastPersonProps) => (
    <div className='forkCastPerson'>
        {image ? <img src={image} alt='' /> : <div className='forkCastFallback' />}
        <div className='forkCardName'>{name}</div>
        {role && <div className='forkCardMeta'>{role}</div>}
    </div>
);

interface EpisodeRowProps {
    episode: ForkItem
    apiClient: NonNullable<ReturnType<typeof useApi>['__legacyApiClient__']>
    onPlay: (episode: ForkItem) => void
}

const EpisodeRow = ({ episode, apiClient, onPlay }: EpisodeRowProps) => {
    const handleClick = useCallback(() => onPlay(episode), [ episode, onPlay ]);
    const art = imageUrl(apiClient, episode.Id || undefined, episode.ImageTags?.Primary ? 'Primary' : 'Thumb', 480);
    const progress = progressPercent(episode);
    return (
        <button type='button' className='forkEpisode forkFocus' onClick={handleClick}>
            {art ? <img src={art} alt='' /> : <span className='forkCardArt' />}
            <span>
                <strong>{episode.IndexNumber ? `${episode.IndexNumber}. ` : ''}{episode.Name}</strong>
                <span className='forkCardMeta'>
                    {episode.UserData?.Played ? 'Watched' : 'Unwatched'}
                    {progress > 0 ? ` · ${progress}%` : ''}
                </span>
                {episode.Overview && <span className='forkCardMeta'>{episode.Overview}</span>}
            </span>
        </button>
    );
};

export default ForkDetails;
