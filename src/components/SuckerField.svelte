<script lang="ts">
  import { priceSettings, setPriceSettings } from "../lib/price-settings.svelte";
  import { charismaBand } from "../lib/shop-prices";
</script>

<label
  ><input
    type="checkbox"
    checked={priceSettings.sucker}
    onchange={(event) => setPriceSettings({ cha: charismaBand(priceSettings.cha), sucker: event.currentTarget.checked })}
  />Tourist, dunce cap or visible shirt</label
>
