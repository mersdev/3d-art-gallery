# Mallway · Mid Valley Megamall, Kuala Lumpur

A standalone static directory. Open `index.html`, or serve this folder with any static HTTP server. The directory itself has no build steps or network dependency; opening the official plan or Google Maps does require a connection. This is an independent demo, not an official mall service.

## Directory snapshot

Checked 16 December 2026 against the [mall directory](https://www.midvalley.com.my/shop/directory/) (561 floor-index rows) and the [F&B directory](https://www.midvalley.com.my/food/directory/) (141 rows), and cross-checked each lot with its linked tenant page. The combined snapshot has **560 unique listing IDs**; 143 listings are tagged as food or drink by the mall's classifications across the two indexes. Same-name branches at different lots remain separate. UNIQLO is one listing shown under both Ground and 1F, each with its own published lot. AEON's named departments remain separate at their listed floors. The LG/P1/P2 parent grouping is narrowed using published floor/lot codes and [facilities notes](https://www.midvalley.com.my/about/services-facilities/). This is a snapshot of public listings, not a guarantee that every door or kiosk on-site is represented or currently open.

`directory-data.js` stores ids, names, official source URLs, floor/lot facts and categories. Shop descriptions, photos, proprietary plans, and ratings are not bundled. To refresh, recheck both indexes against each linked tenant page. Merge by the directory's tenant UUID. Retain distinct outlets and any separately published floors/units.

## Facilities and map

There are 23 facility references: 14 toilet-zone records (each can represent multiple amenities), the 2F and 3F surau, three aggregate lift zones, a nursing room, and three information counters. Toilets and lift zones are approximate readings of the [official floor plans](https://www.midvalley.com.my/pdf/shop-mall-map.pdf). The upper cinema and bowling area and prayer rooms are supported by the [official surau map](https://www.midvalley.com.my/img/static/map-surau.jpg); the mall lists them as on the second and third floors. Nursing room and information counters are linked to the mall's own documentation. The website does not assert precise positions, traversable indoor paths, real-time service status, lift floor coverage, or accessibility. The official PDF is fetched from the mall only when a visitor opens it; the modal includes a direct open-in-new-tab fallback.

## From the 2D plan to 3D

[**MallDash**](https://www.malldash.com.my/) lists Mid Valley and shows a search-first floor map in its public app preview. It informed the interaction design only. No MallDash map, artwork, software or undocumented endpoint was used. No licensed MallDash floor data was found.

`geometry.js` is an original, manually simplified vector interpretation of the [official Mid Valley Megamall wayfinding PDF](https://www.midvalley.com.my/pdf/shop-mall-map.pdf). It preserves published relative features: the South/Centre/North court sequence, the Ground Floor West and East entrances, first/second-floor branches and rear parking edges, the lower-ground Gardens link and anchor wings, the split upper cinema area, and basement A/C divisions. Per-floor silhouettes and anchor masses are independently redrawn from those geographic facts before orthographic extrusion. The PDF itself is linked, never bundled. This is not a survey or CAD reconstruction; widths, heights, room boundaries and shop doors are not verified.

The map is the default view, with one search and seven floor buttons. Searching switches to the correct floor, highlights a verified approximate group (when uniquely matched), and shows the official lot and supported nearby blocks. Unresolved locations show the official floor and lot without a pin. Swipe horizontally to rotate, or use the map buttons; vertical swipes still scroll. Open the official plan when looking for exact signposted directions.

## Lot groups, nearby numbers and parking in 3D

`lot-data.js` transcribes 55 **published lot groups** from the mall's official floor plan. It uses room/lot numbers, the order of groups on the same printed row, and labels from named courts, parking zones and landmarks. It does not trace or embed the publisher's drawing. At the time of this snapshot, 351 of the 560 listings have a single matched group on at least one listed floor; 27 match multiple candidate blocks on a floor. A group match is approximate, not a surveyed entrance or shortest path. Unclear locations, including overlapping main/upper 3F ranges T061–T069, are left unplaced. Every listing remains searchable by name and lot.

In the default **3D map** view, search for **UNIQLO**, **G-JA1C**, **GSC** or **T-017**. Select a group to see its published lot ranges, listed tenants within the group and any immediately next **group on the same printed row**. These are not claims that the doors are side-by-side. Pick a documented starting landmark for same-floor orientation. Follow signage and use the official floor plan where you need an exact path. Supplemental references include transport, the Gardens links, EV charging and designated parking. Exact locations or operations are not inferred.

Parking: see [the mall parking page](https://www.midvalley.com.my/locate/by-car/) for current details. P1/P2 Zones A and C are marked on the official floor plans; 1F–3F show upper parking connection labels G/H, which do not establish served floors or guarantee access. Ladies parking is listed as P1 Zone A and P2 Zone B; the latter is not plotted on the 3D P2 model. Parking availability, rates and lift operation are not cached or inferred. Browse straight to [P2 parking](./index.html#map3d=1&floor=P2&layer=parking).

## Google Maps ratings (optional)

Without configuration, shop details show that live ratings are not enabled and give a Google Maps query for the shop, lot and KL mall. The query is not a guaranteed Place ID. When the Places API can match one exact branch, the link includes its Place ID; ambiguous, unmatched, or unavailable venues do not display a score. Opening a shop with ratings enabled calls Google Places to request the rating and rating count; they are not written to disk or bundled. Attribution is shown with the returned data.

1. Follow [Google Maps JavaScript API key setup](https://developers.google.com/maps/documentation/javascript/get-api-key). For production, enable Maps JavaScript API and Places API (New), set billing/quota limits as appropriate, and apply website referrer and API restrictions. A Google demo key may be suitable for private testing.
2. Open **Google ratings setup** in this page's footer and enable the restricted key. Enter it only into this browser's settings, not in a chat, URL, or commit. It stays in the tab's memory; refresh to clear it or change key after loading Maps.
3. Open a listing like UNIQLO or GSC. If a branch cannot be matched, use the Google Maps link. No Google service is called for ratings if the key is off. The site does not send favourites or mall search terms to Google; with ratings on, it sends the selected shop and KL location as the place lookup.

Privacy: favourites remain in the browser's local storage and can be removed with the heart buttons. When you open the official PDF your browser contacts the mall's website. Optional ratings interact with Google Maps Platform under [Google's terms](https://policies.google.com/terms) and [privacy policy](https://policies.google.com/privacy).

## Quick checks

- `UNIQLO`: one record, lot G-JA1C (Ground) and F-JA2A (1F).
- `Watsons`: separate outlet records. A Google result without the expected lot is not used for duplicate names.
- `surau`, `lift`, `toilet`, `tandas`, or `厕所`: facility results. Click the level filters to narrow results.
- Open an official plan in the modal or in a new tab. Share a store to open the same detail directly.
