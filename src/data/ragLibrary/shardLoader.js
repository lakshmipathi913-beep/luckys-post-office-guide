// Auto-generated offline lexical search shard loader for Ask the Manuals.
export async function loadRagShard(shardId) {
  switch (shardId) {
    case 'acts-manuals':
      return (await import('./shards/shard_acts-manuals.js')).default;
    case 'ip-reckoner':
      return (await import('./shards/shard_ip-reckoner.js')).default;
    case 'pli-rpli':
      return (await import('./shards/shard_pli-rpli.js')).default;
    case 'posb-2026':
      return (await import('./shards/shard_posb-2026.js')).default;
    case 'sb-orders-legacy':
      return (await import('./shards/shard_sb-orders-legacy.js')).default;
    default:
      return [];
  }
}
