/* Build-time constants injected by scripts/build.mjs. */
export const CLIENT_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'dev'
export const BUILD_TIME = typeof __BUILD_TIME__ !== 'undefined' ? __BUILD_TIME__ : ''
export const BUILD_COMMIT = typeof __BUILD_COMMIT__ !== 'undefined' ? __BUILD_COMMIT__ : 'local'
export const SHORT_COMMIT = BUILD_COMMIT === 'local' ? 'local' : BUILD_COMMIT.slice(0, 7)
