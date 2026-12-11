<script lang="ts">
  import { priceSettings, setPriceSettings } from "../lib/price-settings.svelte";
  import { CHARISMA_BANDS, charismaBand } from "../lib/shop-prices";
  import SuckerField from "./SuckerField.svelte";
</script>

<label
  >Charisma<select
    aria-label="Charisma"
    value={charismaBand(priceSettings.cha)}
    onchange={(event) => setPriceSettings({ cha: Number(event.currentTarget.value), sucker: priceSettings.sucker })}
  >
    {#each CHARISMA_BANDS as band}
      <option value={band.value}>{band.range} ({band.effect})</option>
    {/each}
  </select></label
>
<SuckerField />
