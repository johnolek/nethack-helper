<script lang="ts">
  import { priceSettings, setPriceSettings } from "../lib/price-settings.svelte";
  import { charismaBand } from "../lib/shop-prices";
</script>

<label title="Wearing a dunce cap, a Tourist below XL15, or a Hawaiian shirt or T-shirt with nothing over it"
  ><input
    type="checkbox"
    checked={priceSettings.sucker}
    onchange={(event) => setPriceSettings({ cha: charismaBand(priceSettings.cha), sucker: event.currentTarget.checked })}
  />Shopkeepers treat me as a tourist</label
>
