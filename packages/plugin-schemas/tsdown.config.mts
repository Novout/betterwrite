import { config } from '../../tsdown.base.mts'

// Milkdown must be a single instance shared with the app (ctx slices are
// identity-based), so never bundle it into the plugin.
export default config([/^@milkdown\//])
