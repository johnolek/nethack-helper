<script lang="ts">
  import { priceSettings, setPriceSettings } from "../lib/price-settings.svelte";
  import { charismaBand } from "../lib/shop-prices";
</script>

<label data-tip="A Tourist below experience level 15, or anyone wearing a dunce cap or a shirt with nothing over it"
  ><input
    type="checkbox"
    checked={priceSettings.sucker}
    onchange={(event) => setPriceSettings({ cha: charismaBand(priceSettings.cha), sucker: event.currentTarget.checked })}
  />Shopkeepers charge me a third more</label
>
