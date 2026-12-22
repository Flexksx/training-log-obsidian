<script lang="ts">
  import Pips from "../../design-system/Pips.svelte";
  import StatTile from "../../design-system/StatTile.svelte";
  import type { ActivityDays } from "../../domains/activity/consistency.ts";
  import type { IsoDate } from "../../domains/activity/iso-date.ts";
  import type { Visit } from "../../domains/activity/visit.ts";
  import { summarizeTiles } from "./summary-tiles.ts";

  let { days, today, visits }: { days: ActivityDays; today: IsoDate; visits: readonly Visit[] } = $props();

  const tiles = $derived(summarizeTiles(days, today, visits));
</script>


<div class="tiles">
  <StatTile {...tiles.week}>
    <Pips filled={tiles.pips} />
  </StatTile>
  <StatTile {...tiles.streak} />
  <StatTile {...tiles.lookback} />
  <StatTile {...tiles.lastSession} />
</div>

<style>
  .tiles {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: var(--ds-space-s);
  }
  @container (min-width: 620px) {
    .tiles {
      grid-template-columns: repeat(4, 1fr);
    }
  }
</style>
