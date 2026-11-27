export type DuplicateHandlingMode = 'allowed' | 'replace_individual' | 'replace_all' | 'remove';

export type LootDropType = 'main' | 'secondary' | 'filler';

/**
 * The root of the loot tables contains metadata about the "event" / "lootbox family" for this loot table, mostly for
 * documentation and archiving purposes.
 */
export interface LootTable {
    /**
     * Name of the game this loot table is for.
     */
    game: string;
    /**
     * Display name of the event/banner this loot table is for.
     * If there is no official name, make one of your own, as long as it is uniquely identifiable.
     * If the name is not unique, add a uniquely identifiable suffix, like a game version or date.
     * For example:
     * - "Operation Pandora 2025"
     * - "5.8 Phase 1 Ineffa"
     */
    eventName: string;
    /**
     * Starting date of the event, in YYYY-MM-DD format.
     */
    startDate: string;
    /**
     * Ending date of the event, in YYYY-MM-DD format.
     */
    endDate: string;
    /**
     * Whether this event uses a regular or recursive format for lootboxes (recursive lootboxes may contain other
     * lootboxes in their rewards).
     *
     * This field has no impact on the algorithm, it exists only for documentation purposes and loot table validation.
     */
    recursive: boolean;
    /**
     * Whether recursively-dropped lootboxes are auto-opened instantly.
     *
     * Can only be true if `recursive` is also true.
     *
     * If true, all non-purchasable lootboxes will be hidden from the UI, and all boxes will be auto-opened immediately
     * when dropped from another box (their resulting drops will be included as if they belong to the parent box, but
     * drops of the same item won't be combined into one).
     *
     * This can be used to hide logically-tiered lootboxes that only exist to represent deeper systems. For example,
     * Genshin Impact's 50/50 mechanic means the default lootbox's "5 star" (main prize) drop is a recursive lootbox, in
     * which two slots exist: secondary (permanent banner) rewards and main (event banner) rewards, with a hard pity of
     * 1.
     *
     * Note: This feature was not tested very thoroughly. It should work, but there may be edge cases or state
     *       corruptions that I didn't catch. Open an issue if you find a bug.
     */
    autoOpenRecursive: boolean;
    /**
     * The author of the loot table. So users know who spent their evening writing a json to open fake lootboxes online.
     */
    author: string;
    /**
     * The source used to create the loot table, ideally a URL to an official article by the game publisher.
     */
    source: string;
    /**
     * Extra info / comments about the loot table (i.e. justifying certain non-officially-confirmed stats).
     */
    notes?: string;
    /**
     * The list of lootboxes available in the event.
     *
     * For non-recursive events, should only contain one element.
     */
    lootboxes: Lootbox[];
}

/**
 * The core object of the loot table, it contains metadata about the lootbox itself, like its pity counter, duplicate
 * prevention rules, duplicate compensation rules, etc.
 */
export interface Lootbox {
    /**
     * Display name of the box, needs to be unique.
     */
    name: string;
    /**
     * Url to an image that represents the lootbox.
     */
    pictureUrl?: string;
    /**
     * Whether this tier of lootboxes can be purchased. At least one lootbox in the table must be purchasable.
     *
     * By default, except in "unlimited" mode, the simulator will only let you open purchasable boxes, though you can
     * choose to bypass this restriction if wanted.
     *
     * In "until" mode, if multiple lootboxes are "purchasable", the simulator will use the first one it finds.
     * Note: this could probably be configurable, but I don't think there is any known game where a *single* loot table
     *       contains multiple purchasable boxes that aren't effectively the same with a minor difference that could be
     *       abstracted anyway (WoT holiday ops boxes with filler materials, Genshin "banner character"...).
     */
    purchasable: boolean;
    /**
     * A list of bundle sizes to allow quick-purchases in "budget" mode.
     */
    bundles: number[];
    /**
     * How many of this lootbox can the player open before they are guaranteed that the next one contains a drop from
     * the main prize slot.
     *
     * If provided, must be strictly positive.
     *
     * If missing, no pity will be registered (there is never a guarantee to get the main prize).
     */
    mainPrizeHardPity?: number;
    /**
     * How many of this lootbox can the player open before they are increasingly likely to get a drop from the main
     * prize slot. The drop rate increases linearly starting **at** (including) softPity, so that it reaches 100% at
     * hardPity.
     *
     * For example, if the base dropRate is 1%, softPity is at 65, and hardPity is at 90, it means the slot's dropRate
     * will be equal to 4.96% on box number 65, and will keep increasing by 3.96% (additively) every further box until
     * the main prize drops.
     *
     * If mainPrizeHardPity is not provided, this field is forbidden.
     *
     * If provided, must be strictly positive and strictly inferior to mainPrizeHardPity.
     *
     * If missing, no pity will be registered (the dropRate will remain the same until hardPity, if any).
     */
    mainPrizeSoftPity?: number;
    /**
     * Same mechanic as `mainPrizeHardPity` but applies to secondary prizes.
     *
     * If both main and secondary reward are part of the same Slot and reach hard pity at the same time, main prize will
     * take priority and secondary pity will be delayed until the next box (Genshin Impact handling).
     */
    secondaryPrizeHardPity?: number;
    /**
     * Same mechanic as `mainPrizeSoftPity` but applies to secondary prizes.
     */
    secondaryPrizeSoftPity?: number;
    /**
     * How to handle duplicates of the main prize slot (See `LootSlot structure` part of the documentation).
     *
     * For simplification reasons, duplicates are allowed for all items that are not in the main-prize slot. If your
     * specific use case requires duplicate handling for "filler" rewards, feel free to reconsider your life choices.
     * This should probably be LootTable-level already.
     *
     * If "allowed": no special handling, item can be obtained multiple times.
     *
     * If "replace_individual": future occurrences will be replaced with another item, defined per-item
     *                          (See `LootDrop structure` part of the documentation).
     *
     * If "replace_all": future occurrences will be replaced with another item, defined in the `mainPrizeSubstitute`
     *                   field.
     *
     * If "remove": once a LootDrop has dropped, it will be removed from the loot table and its drop rate will be
     *              redistributed to other items of the same group proportionally to their current drop rate
     *              (`See LootGroup structure` part of the documentation). Once all items are removed, any new
     *              main-prize drop will be replaced with `mainPrizeSubstitute` or the LootDrop's `substitute`.
     */
    mainPrizeDuplicates: DuplicateHandlingMode;
    /**
     * Same mechanic as `mainPrizeDuplicates` but applies to secondary prizes. Must exist even if there are no secondary
     * slots.
     */
    secondaryPrizeDuplicates: DuplicateHandlingMode;
    /**
     * The "compensation" / replacement drop after every LootDrop has been dropped already, if duplication is not
     * allowed.
     *
     * If `mainPrizeDuplicates` === 'replace_all', this field is mandatory.
     *
     * If `mainPrizeDuplicates` === 'remove', this field OR `LootDrop.substitute` are mandatory. Only one of the two can
     * exist simultaneously, and `LootDrop.substitute` must exist for all LootDrops if it is chosen (in case neither are
     * present, validation errors will mention `LootDrop.substitute`).
     */
    mainPrizeSubstitute?: LootDropSubstitute;
    /**
     * Same mechanic as `mainPrizeSubstitute` but applies to secondary prizes. Must exist even if there are no secondary
     * slots.
     */
    secondaryPrizeSubstitute?: LootDropSubstitute;
    /**
     * The list of loot "slots" available in the lootbox.
     */
    lootSlots: LootSlot[];
}

/**
 * LootSlots are reward slots that are rolled independently of each other. This means a single lootbox may drop multiple
 * slots.
 *
 * This is used to handle lootboxes that can contain multiple items, usually a guaranteed "baseline reward" item (a
 * token amount of currency), and one or more chance-based items (including the main prize): a single Lootbox can drop
 * as many slots are it contains in its `lootSlots` list.
 *
 * To avoid scenarios where a lootbox is empty, it is highly recommended (but not enforced, who knows what the game
 * industry is capable of, I didn't expect tiered lootboxes to be a thing in the first place...) that at least one of
 * the slots has a drop rate of 1.
 */
export interface LootSlot {
    /**
     * An internal name used to more easily identify the loot slot for debugging.
     */
    alias: string;
    /**
     * The drop rate of the slot. 0 < dropRate <= 1.
     *
     * For example: `0.055` would mean this slot has a 5.5% chance of dropping.
     */
    dropRate: number;
    /**
     * A tag to help the algorithm identify special slots to handle duplicates, pity and recursive boxes.
     *
     * If not provided here, must be provided in every LootGroup. The two are mutually exclusive.
     *
     * It **CANNOT** be provided at the LootGroup level if both main and secondary prizes have a soft pity because I
     * do NOT want to deal with keeping track of the drop rates in this scenario. Do that in your own fork if you must.
     *
     * "main": the slot contains the main prizes of this lootbox. Exactly one LootSlot per Lootbox should have this
     *         contentType value.
     *
     * "secondary": the slot contains a secondary prize, also subject to anti-duplication and pity but separate from the
     *              main prize. Zero or one (for now) LootSlot per Lootbox should have this contentType value.
     *              If no specific handling of duplicates or pity is required, **prefer using "filler" instead**,
     *              regardless of the perceived value of the drop, this label is mostly here for technical reasons.
     *              If you just want a special highlight for a drop in the UI use `LootDrop.overrideRarityInUi` instead.
     *
     * "filler": the slot contains filler rewards that require no special handling.
     */
    contentType?: LootDropType;
    /**
     * The list of loot "groups" available in the slot.
     *
     * In most cases, one LootSlot should only contain a single LootGroup, but it may be useful to include multiple
     * groups of similar value inside a single slot.
     *
     * If the value of `contentType` is either "main" or "secondary", this list must only contain a single entry
     * (otherwise it becomes too painful to keep track of dropRates during duplication handling, please have mercy).
     */
    lootGroups: LootGroup[];
}

/**
 * LootGroups are reward groups contained within a slot.
 *
 * A single LootSlot can only drop a single LootGroup. This means the sum of the `dropRate` field of each LootGroup in a
 * LootSlot MUST equal 1.
 */
export interface LootGroup {
    /**
     * An internal name used to more easily identify the loot group for debugging.
     */
    alias: string;
    /**
     * The drop rate of the slot. 0 < dropRate <= 1.
     *
     * For example: `0.055` would mean this group has a 5.5% chance of dropping.
     *
     * The sum of the dropRates of all groups contained in a single LootSlot must equal 1.
     */
    dropRate: number;
    /**
     * A tag to help the algorithm identify special slots to handle duplicates, pity and recursive boxes.
     *
     * If not provided here, must be provided in the parent LootSlot. The two are mutually exclusive.
     *
     * It **CANNOT** be provided at the LootGroup level if both main and secondary prizes have a soft pity because I
     * do NOT want to deal with keeping track of the drop rates in this scenario. Do that in your own fork if you must.
     *
     * "main": the slot contains the main prizes of this lootbox. Exactly one LootSlot per Lootbox should have this
     *         contentType value.
     *
     * "secondary": the slot contains a secondary prize, also subject to anti-duplication and pity but separate from the
     *              main prize. Zero or one (for now) LootSlot per Lootbox should have this contentType value.
     *              If no specific handling of duplicates or pity is required, **prefer using "filler" instead**,
     *              regardless of the perceived value of the drop, this label is mostly here for technical reasons.
     *              If you just want a special highlight for a drop in the UI use `LootDrop.overrideRarityInUi` instead.
     *
     * "filler": the slot contains filler rewards that require no special handling.
     */
    contentType?: LootDropType;
    /**
     * The list of items available in this group. Items should be of the same nature.
     */
    lootDrops: LootDrop[];
}

/**
 * LootDrops are the final layer of the loot table and represent the actual reward.
 *
 * A single LootGroup can only drop a single LootDrop. This means the sum of the `droprate` field of each LootDrop in a
 * LootGroup MUST equal 1.
 *
 * Note that a LootDrop describes a unique drop, not a unique item. In case your lootbox may drop multiple
 * amounts of the same resource, for example, either 1000 gold or 2000 gold, you would have a single LootGroup
 * encompassing all "gold" drops, and one LootDrop for each gold amount available (same `name`, different `mount` and
 * `droprate`).
 */
export interface LootDrop {
    /**
     * Display name of the dropped item.
     *
     * All items of the same nature MUST share the same name, for example all tier 1 boxes, all tier 2 boxes, all
     * "gold" drops, etc.
     *
     * This will be important to properly aggregate results in the final recap of the simulator (one single "1000 gold"
     * line instead of ten "100 gold" ones).
     *
     * This will also be used to properly handle recursive lootbox drops, as each lootbox is identified by its `name`.
     * So be careful with typos and case sensitivity !
     *
     * The only fields that should change between multiple LootDrop and LootDropSubstitute of the same name are
     * `dropRate`, `overrideRarityInUi`, `amount` and `substitute`. Everything else should be the same, or risk being
     * overridden in the cache.
     */
    name: string;
    /**
     * A number describing the priority of the drop in lists, strictly positive integer.
     *
     * Higher priority drops will be displayed above lower priority drops.
     *
     * If two items have the same priority, alphabetical order of the `name` field will be used instead.
     *
     * If missing, will default to 0. Leave empty if order does not matter.
     */
    displayPriority?: number;
    /**
     * Url to an image that represents the dropped item.
     */
    pictureUrl?: string;
    /**
     * Override the LootDropType to allow for a different visual highlight in the UI. This is purely visual and does
     * not impact anything else.
     *
     * Example use case: the slot is neither main nor secondary, but one of the drops contained in that slow is a
     * rare-enough or important-enough to warrant highlighting it like a main or secondary prize anyway.
     */
    overrideRarityInUi?: LootDropType;
    /**
     * The drop rate of the slot. 0 < dropRate <= 1.
     *
     * For example: `0.055` would mean this item has a 5.5% chance of dropping.
     *
     * The sum of the dropRates of all items contained in a single LootGroup must equal 1.
     */
    dropRate: number;
    /**
     * How many of the item is included in a drop, strictly positive integer.
     */
    amount: number;
    /**
     * The "compensation" / replacement drop after every LootDrop has been dropped already, if duplication is not
     * allowed.
     *
     * If not part of the "main" or "secondary" sots, this field is **not** mandatory.
     *
     * If `*PrizeDuplicates` === 'replace_individual', this field is mandatory.
     *
     * If `Lootbox.*PrizeDuplicates` === 'remove', this field OR `Lootbox.*PrizeSubstitute` are mandatory. Only one of
     * the two can exist simultaneously, and `substitute` must exist for all LootDrops in order to be valid (in case
     * none are present, validation errors will mention `substitute`).
     *
     * In all cases where `substitute` is not mandatory, it is forbidden.
     */
    substitute?: LootDropSubstitute;

    // The following field(s) are set by the duplicate handling to keep track of the original drops after substitution.
    // They are not to be filled by the Loot Table.

    /**
     * The name of the original drop, before substitution.
     *
     * If this field is defined, it means the drop is currently a substitute. If it is undefined, the drop is in its
     * original state.
     */
    preSubstitutionName?: string;
}

/**
 * LootDropSubstitutes are identical to LootDrops, except they are "fixed": they do not drop randomly and do not contain
 * another substitute.
 */
export interface LootDropSubstitute {
    /**
     * Display name of the dropped item.
     *
     * All items of the same nature MUST share the same name, for example all tier 1 boxes, all tier 2 boxes, all
     * "gold" drops, etc.
     *
     * This will be important to properly aggregate results in the final recap of the simulator (one single "1000 gold"
     * line instead of ten "100 gold" ones).
     *
     * This will also be used to properly handle recursive lootbox drops, as each lootbox is identified by its `name`.
     * So be careful with typos and case sensitivity !
     */
    name: string;
    /**
     * A number describing the priority of the drop in lists, strictly positive integer.
     *
     * Higher priority drops will be displayed above lower priority drops.
     *
     * If two items have the same priority, alphabetical order of the `name` field will be used instead.
     *
     * If missing, will default to 0. Leave empty if order does not matter.
     */
    displayPriority?: number;
    /**
     * Url to an image that represents the dropped item.
     */
    pictureUrl?: string;
    /**
     * Override the LootDropType to allow for a different visual highlight in the UI. This is purely visual and does
     * not impact anything else.
     *
     * Example use case: the slot is neither main nor secondary, but one of the drops contained in that slow is a
     * rare-enough or important-enough to warrant highlighting it like a main or secondary prize anyway.
     */
    overrideRarityInUi?: LootDropType;
    /**
     * How many of the item is included in a drop, strictly positive integer.
     */
    amount: number;
}
