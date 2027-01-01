import tokenMap from './tokens.json';

/** Vendored ColdLight token map. Values are compat colours (hex/rgba) plus raw CSS for non-colours. */
export const coldlightTokens: Record<string, string> = tokenMap;

export function token(name: string): string {
    const value = coldlightTokens[name];
    if (!value) {
        throw new Error(`Missing ColdLight token: ${name}`);
    }
    return value;
}
