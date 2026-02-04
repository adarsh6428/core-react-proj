import type { Preview } from '@storybook/react-vite'

import { withProviders } from './decorators'

import '../src/index.css'

const preview: Preview = {
    globalTypes: {
        theme: {
            description: 'Theme for components',
            toolbar: {
                title: 'Theme',
                icon: 'sun',
                items: [
                    { value: 'light', icon: 'sun', title: 'Light' },
                    { value: 'dark', icon: 'moon', title: 'Dark' },
                ],
                dynamicTitle: true,
            },
        },
        locale: {
            description: 'Language for components',
            toolbar: {
                title: 'Language',
                icon: 'globe',
                items: [
                    { value: 'en', title: 'English' },
                    { value: 'hi', title: 'Hindi' },
                ],
                dynamicTitle: true,
            },
        },
    },
    initialGlobals: {
        theme: 'light',
        locale: 'en',
    },
    decorators: [withProviders],
    parameters: {
        controls: {
            matchers: {
                color: /(background|color)$/i,
                date: /Date$/i,
            },
        },
    },
}

export default preview
