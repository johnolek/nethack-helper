// Runs on nethack.app. The build bundles this file and what it imports into one plain script.
import { startCorpseNotes } from "./corpse-notes";
import { startDiscoveriesButton } from "./discoveries-button";
import { startDiscoveriesFilter } from "./discoveries-filter";
import { startReadKeyGuard } from "./discoveries-list";
import { startInventoryOdds } from "./inventory-odds";
import { startInventorySlots } from "./inventory-slots";
import { startInventoryWeights } from "./inventory-weights";
import { startItemMessageNotes } from "./item-message-notes";
import { startKeyboardShortcuts } from "./keyboard-shortcuts";
import { startModalKeyGuard } from "./modal";
import { startMonsterNames } from "./monster-names";
import { startSettingsTab } from "./settings-tab";
import { startXpBar } from "./xp-bar";

startKeyboardShortcuts();
startModalKeyGuard();
startReadKeyGuard();
startSettingsTab();
startDiscoveriesButton();
startDiscoveriesFilter();
void startInventoryOdds();
void startInventoryWeights();
startInventorySlots();
void startMonsterNames();
void startCorpseNotes();
void startItemMessageNotes();
startXpBar();
