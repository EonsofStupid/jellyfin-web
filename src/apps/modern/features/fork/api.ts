import type { ApiClient } from 'jellyfin-apiclient';

import type { ItemDto } from 'types/base/models/item-dto';

export type ForkItem = ItemDto;

const ITEM_FIELDS = [
    'Overview',
    'Genres',
    'People',
    'MediaSources',
    'MediaStreams',
    'PrimaryImageAspectRatio',
    'ChildCount',
    'RecursiveItemCount'
].join(',');

export function imageUrl(
    apiClient: ApiClient,
    itemId: string | undefined,
    type: 'Primary' | 'Backdrop' | 'Logo' | 'Thumb',
    maxWidth: number
): string | undefined {
    if (!itemId) return undefined;
    return apiClient.getScaledImageUrl(itemId, {
        type,
        maxWidth
    });
}

export async function getResume(apiClient: ApiClient, userId: string): Promise<ForkItem[]> {
    const result = await apiClient.getResumableItems(userId, {
        Limit: 16,
        Fields: ITEM_FIELDS,
        MediaTypes: 'Video',
        EnableImageTypes: 'Primary,Backdrop,Thumb,Logo'
    });
    return result.Items || [];
}

export async function getNextUp(apiClient: ApiClient, userId: string): Promise<ForkItem[]> {
    const result = await apiClient.getNextUpEpisodes({
        UserId: userId,
        Limit: 16,
        Fields: ITEM_FIELDS,
        EnableImageTypes: 'Primary,Backdrop,Thumb'
    });
    return result.Items || [];
}

export async function getLatest(apiClient: ApiClient, userId: string, parentId: string): Promise<ForkItem[]> {
    return apiClient.getLatestItems({
        userId,
        parentId,
        Limit: 16,
        Fields: ITEM_FIELDS,
        EnableImageTypes: 'Primary,Backdrop,Thumb,Logo',
        ImageTypeLimit: 1
    });
}

export async function getFavorites(apiClient: ApiClient, userId: string): Promise<ForkItem[]> {
    const result = await apiClient.getItems(userId, {
        Filters: 'IsFavorite',
        Recursive: true,
        Limit: 16,
        SortBy: 'SortName',
        Fields: ITEM_FIELDS,
        IncludeItemTypes: 'Movie,Series',
        EnableImageTypes: 'Primary,Backdrop,Thumb'
    });
    return result.Items || [];
}

export async function getSpotlight(apiClient: ApiClient, userId: string): Promise<ForkItem[]> {
    const result = await apiClient.getItems(userId, {
        Recursive: true,
        Limit: 8,
        SortBy: 'DateCreated',
        SortOrder: 'Descending',
        IncludeItemTypes: 'Movie,Series',
        Fields: ITEM_FIELDS,
        ImageTypes: 'Backdrop',
        EnableImageTypes: 'Primary,Backdrop,Logo'
    });
    return result.Items || [];
}

export interface LibraryQuery {
    parentId?: string
    includeItemTypes: string
    startIndex: number
    limit: number
    sortBy: string
    sortOrder: 'Ascending' | 'Descending'
    nameStartsWith?: string
    filters?: string
}

export async function getLibraryItems(
    apiClient: ApiClient,
    userId: string,
    query: LibraryQuery
): Promise<{ items: ForkItem[], total: number }> {
    const result = await apiClient.getItems(userId, {
        ParentId: query.parentId,
        IncludeItemTypes: query.includeItemTypes,
        Recursive: true,
        StartIndex: query.startIndex,
        Limit: query.limit,
        SortBy: query.sortBy,
        SortOrder: query.sortOrder,
        NameStartsWith: query.nameStartsWith || undefined,
        Filters: query.filters || undefined,
        Fields: ITEM_FIELDS,
        EnableImageTypes: 'Primary,Backdrop,Thumb',
        ImageTypeLimit: 1
    });
    return {
        items: result.Items || [],
        total: result.TotalRecordCount || 0
    };
}

export async function getItem(apiClient: ApiClient, userId: string, itemId: string): Promise<ForkItem> {
    return apiClient.getItem(userId, itemId);
}

export async function getSimilar(apiClient: ApiClient, userId: string, itemId: string): Promise<ForkItem[]> {
    const result = await apiClient.getSimilarItems(itemId, {
        userId,
        Limit: 12,
        Fields: ITEM_FIELDS
    });
    return result.Items || [];
}

export async function getSeasons(apiClient: ApiClient, userId: string, seriesId: string): Promise<ForkItem[]> {
    const result = await apiClient.getSeasons(seriesId, { userId, Fields: ITEM_FIELDS });
    return result.Items || [];
}

export async function getEpisodes(
    apiClient: ApiClient,
    userId: string,
    seriesId: string,
    seasonId: string
): Promise<ForkItem[]> {
    const result = await apiClient.getEpisodes(seriesId, {
        userId,
        seasonId,
        Fields: ITEM_FIELDS,
        EnableImageTypes: 'Primary,Thumb'
    });
    return result.Items || [];
}

export function ticksToMinutes(ticks?: number | null): string | undefined {
    if (!ticks) return undefined;
    const totalSeconds = Math.round(ticks / 10000000);
    if (totalSeconds < 60) return `${totalSeconds} sec`;
    const minutes = Math.round(totalSeconds / 60);
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

export function progressPercent(item: ForkItem): number {
    const position = item.UserData?.PlaybackPositionTicks || 0;
    const runtime = item.RunTimeTicks || 0;
    if (!position || !runtime) return 0;
    return Math.min(100, Math.round((position / runtime) * 100));
}
