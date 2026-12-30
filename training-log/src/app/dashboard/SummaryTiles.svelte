<script lang="ts">
  import Pips from "../../design-system/Pips.svelte";
  import StatTile from "../../design-system/StatTile.svelte";
  import type { ActivityDays } from "../../domains/activity/consistency.ts";
  import type { Visit } from "../../domains/activity/visit.ts";
  import type { IsoDate } from "../../domains/shared/iso-date.ts";
  import { summarizeTiles } from "./summary-tiles.ts";

  type Props = {
    days: ActivityDays;
    today: IsoDate;
    visits: readonly Visit[];
  };

  let { days, today, visits }: Props = $props();
  const tiles = $derived(summarizeTiles(days, today, visits));
</script>

<div class="app-summary-tiles">
  <StatTile {...tiles.week}>
    <Pips filled={tiles.pips} />
  </StatTile>
  <StatTile {...tiles.streak} />
  <StatTile {...tiles.lookback} />
  <StatTile {...tiles.lastSession} />
</div>
