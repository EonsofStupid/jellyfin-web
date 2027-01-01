import { buildCustomColorScheme } from 'themes/utils';

import { token } from './tokens';

/** ColdLight dark-first color scheme mapped from vendored tokens. */
const theme = buildCustomColorScheme({
    palette: {
        mode: 'dark',
        primary: {
            main: token('theme.dark.primary'),
            contrastText: token('theme.dark.primary-foreground')
        },
        secondary: {
            main: token('media.focus.tv-ring'),
            contrastText: token('theme.dark.primary-foreground')
        },
        error: {
            main: token('theme.dark.destructive'),
            contrastText: token('theme.dark.destructive-foreground')
        },
        background: {
            default: token('media.surface.canvas'),
            paper: token('media.surface.raised')
        },
        text: {
            primary: token('theme.dark.foreground'),
            secondary: token('theme.dark.muted-foreground')
        },
        action: {
            focus: token('media.focus.ring'),
            hover: token('theme.dark.muted'),
            selectedOpacity: 0.2
        },
        divider: token('theme.dark.border'),
        starIcon: {
            main: token('color.yellow.400')
        },
        Alert: {
            infoFilledBg: token('theme.dark.info'),
            infoFilledColor: token('theme.dark.info-foreground')
        },
        AppBar: {
            defaultBg: token('media.surface.glass')
        },
        Button: {
            inheritContainedBg: token('theme.dark.secondary'),
            inheritContainedHoverBg: token('theme.dark.muted')
        },
        FilledInput: {
            bg: token('theme.dark.input')
        },
        SnackbarContent: {
            bg: token('theme.dark.popover'),
            color: token('theme.dark.popover-foreground')
        }
    }
});

export default theme;
