// which world is open: ?env=subah | deepotsav | globe
export const ENV = ['subah', 'deepotsav', 'globe'].find(e => e == new URLSearchParams(location.search).get('env')) || 'subah';
export const MODE = { subah: 'subh', deepotsav: 'tour', globe: 'globe' }[ENV];
