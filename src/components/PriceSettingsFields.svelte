<script lang="ts">
  import { priceSettings, setPriceSettings } from "../lib/price-settings.svelte";
  import { CHARISMA_BANDS, charismaBand } from "../lib/shop-prices";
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
<label title="Wearing a dunce cap, a Tourist below XL15, or a Hawaiian shirt or T-shirt with nothing over it"
  ><input
    type="checkbox"
    checked={priceSettings.sucker}
    onchange={(event) => setPriceSettings({ cha: charismaBand(priceSettings.cha), sucker: event.currentTarget.checked })}
  />Shopkeepers treat me as a tourist</label
>
