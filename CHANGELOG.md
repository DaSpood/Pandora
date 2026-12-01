# v1.3.0

- Add loot table for WoT PC's Holiday Ops 2026 event
- Add bundles list to loot tables
    - "Budget" mode purchase modal now lets you quickly select a bundle instead of manually entering a number
    - If there are no bundles in the loot table, defaults to requiring the manual input like before
- Add option to open boxes in batches of 1, 5 and 10 in "unlimited" and "budget" modes
    - Results shown on screen combine all rewards of the same type when more than 1 box is opened at once
    - In "budget" modes, this also speeds up the auto-opening process
- Improve duplicate tracking
    - Results shown on screen now display the picture of the original price with the name of the substitute
        - Only when opening a single box to avoid aggregation problems
    - Stats now displays the number of duplicates for a prize in a separate counter
    - History now displays the name of the original price next to duplicate-compensation rewards

# v1.2.5

- Add loot table for WoT PC's Waffenträger: Genesis event
- Fix quartiles calculations in the simulation view

# v1.2.4

- Add loot table for WoT PC's ASIA-exclusive Vault Of Whispers event

# v1.2.3

- Add loot table for WoT PC's Last Stand Invasion event

# v1.2.2

- Add loot table for WoT PC's Glorious In Green event
- Upgrade dependencies

# v1.2.1

- Add loot table for WoT PC's Lunar Bounty event

# v1.2.0

- Add loot table for WoT PC's Holiday Ops 2025 event
- Store all assets locally to avoid relying on external CDNs

# v1.1.0

- Add `until` mode target: set amount of gold
- Fix picture urls for downed CDN's (WG's CDN remains flaky and pictures sometimes fail to load)

# v1.0.2

- Fix Universal Guide reward for Waffenträger: Paradox loot table

# v1.0.1

- Add loot table for WoT PC's Waffenträger: Paradox event
- Fix bug with simulate mode never ending in case some target prizes are also pre-owned

# v1.0.0

- Add `until` opening mode and associated settings
- Add JSON export / import of settings
    - Importing settings with a loot table checksum mismatch will cause a warning but won't block the import
    - Incompatible settings will simply be ignored. Re-exporting loaded settings will update them to "fit" the current
      loot table
- Add support for "logical" recursive boxes (auto-opening them immediately when dropped, and adding their content to the
  original box's result)
- Add loot table for WoT PC's Holiday Ops 2024 event
- Add loot table for WoT PC's Paint It GREEN! event
- Loot table format is now considered stable. If it needs to be modified, the modification should be new optional fields
  only, and breaking changes should be handled with backwards compatibility.

# v0.4.0

- Rework stats panel
    - Prettier layout with collapsable categories
        - Lootboxes stats: session state for each lootbox (pity, amount opened, amount purchased, amount in
          inventory...)
        - Obtained rewards: self-explanatory (can include unobtained rewards)
        - Opening history: self-explanatory
    - Button to download JSON containing a dump of the session state object, in case anyone would want it
- Remove history panel (merged with stats panel)
- Return github-redirect button to replace history panel button
- Fix opening history bug where the wrong box name was used
- Fix auto-open-everything bug where opening would end without looping back on "previous tier" boxes first

# v0.3.0

- Add purchase modal
    - User can "purchase" a set number of lootboxes when in `budget` opening mode
    - Purchased boxes will be added to the inventory for opening
    - User can choose to bypass loot table rules and still purchase non-purchasable boxes
- Add "Auto-open 1 by 1" and "Auto-open everything" options for `budget` opening mode
    - "Auto-open everything" will open the stats after completion, there is no special result screen for now

# v0.2.0

- Add settings modal
    - User can select opening mode
        - `budget` is available but purchase modal is not ready
        - `unlimited` is locked for now
    - User can select pre-owned prizes for which duplication rules will be pre-applied

# v0.1.1

- Display warning to low-width users because mobile browsers will fuck up the page.

# v0.1.0

- Default UI available
    - Can load loot tables from provided list or user upload. Validation errors will be listed
    - Default mode is "unlimited", no way to change currently
    - Can select which lootbox to open from bottom box list
    - Can open selected box from bottom-center button
    - Can reset session from bottom-right
    - Can show session stats from top-left button panel
    - Can access github repository from top-right button panel
    - Last opening result is displayed in the center
    - Pity countdown of currently selected box is displayed above the box selector
    - Names of game and event are displayed at the top
- Opening algorithm is pretty much complete
    - Still does not support "auto-open-recursive" scenarios
