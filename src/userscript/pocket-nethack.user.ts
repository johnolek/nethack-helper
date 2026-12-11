// Runs on nethack.app. The build bundles this file and what it imports into one plain script.
import { startDiscoveriesButton } from "./discoveries-button";
import { startInventoryOdds } from "./inventory-odds";
import { startMonsterNames } from "./monster-names";

startDiscoveriesButton();
void startInventoryOdds();
void startMonsterNames();
