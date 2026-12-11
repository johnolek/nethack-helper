<script module lang="ts">
  export const title = "Options";
  export const summary = "Every option, what each value does, and the config file lines for the ones you set";
</script>

<script lang="ts">
  import GuidePage from "../components/GuidePage.svelte";
  import OptionLines from "../components/OptionLines.svelte";
  import OptionRows from "../components/OptionRows.svelte";
</script>

<GuidePage {title} glyph="O" color="gray">
  {#snippet lead()}Every option of NetHack 5.0. Set the ones you want, then copy the lines into your config file.{/snippet}

<ul>
<li>Hover or focus an option's name, or one of its values, to read what it does.</li>
<li>A green border marks the value the game starts with.</li>
<<<<<<< HEAD
<li>Reset leaves the option out of the file, and the game uses the value it starts with.</li>
<li>Import reads a config file you paste and sets the options it names. A line with no option here to set it is kept and written after the others.</li>
=======
<li>Reset leaves the option out of the file. The game then uses the value it starts with.</li>
>>>>>>> 7a93452 (NET-10: Shorten the travel cell and write the Commands and Options notes in full sentences)
<li>On Unix, Linux and macOS the config file is <code>.nethackrc</code> in your home directory. On Windows it is <code>.nethackrc</code> in <code>%USERPROFILE%\NetHack</code>.</li>
<li>This site orders the options by its own judgment of how often config files set each one.</li>
</ul>
<p class="src">doc/Guidebook.mn Customization options · doc/Guidebook.mn it is \(lq.nethackrc\(rq in the user's home directory · src/options.c parseoptions()</p>

<h2>Set in most config files</h2>
<OptionRows tier="most" />
<p class="src">include/optlist.h NHOPTB(autopickup · src/options.c optfn_pickup_types() · src/options.c optfn_number_pad() · src/options.c paranoia[] · src/options.c optfn_msg_window() · src/cfgfiles.c config_line_stmt[] · doc/Guidebook.mn Configuring Autopickup Exceptions · doc/Guidebook.mn Configuring Menu Colors · dat/symbols start: DECgraphics · src/role.c races[]</p>

<h2>Often set</h2>
<OptionRows tier="often" />
<p class="src">include/optlist.h NHOPTB(hitpointbar · src/options.c optfn_autounlock() · src/options.c optfn_menustyle() · src/options.c optfn_pickup_burden() · src/options.c optfn_runmode() · src/options.c optfn_disclose() · src/do.c cmd_safety_prevention() · doc/Guidebook.mn MSGTYPE=type "pattern"</p>

<h2>Set now and then</h2>
<OptionRows tier="sometimes" />
<p class="src">include/optlist.h NHOPTB(showscore · src/options.c optfn_versinfo() · src/options.c optfn_whatis_coord() · src/options.c optfn_menu_objsyms() · src/options.c optfn_sortvanquished() · src/windows.c menuitem_invert_test() · src/eat.c lesshungry() · src/end.c done()</p>

<h2>Rarely set</h2>
<OptionRows tier="rarely" />
<p class="src">include/optlist.h NHOPTC(menu_select_all · doc/Guidebook.mn Crash Report Options</p>

<h2>For one interface or platform</h2>
<OptionRows tier="interface" />
<p class="src">include/optlist.h NHOPTC(align_message · doc/Guidebook.mn Window Port Customization options · doc/Guidebook.mn Platform-specific Customization options</p>

<h2>Nothing to set</h2>
<p>Each of these is an entry in the game's options menu for lines set in another section, a name that stands for a family of options, or an option that works only in debug mode.</p>
<OptionRows tier="elsewhere" />
<p class="src">include/optlist.h NHOPTO("status highlight rules" · include/global.h enum optset_restrictions</p>
<OptionLines />
</GuidePage>
