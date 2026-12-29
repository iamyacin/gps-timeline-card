# GPS Timeline Card (Home Assistant)

[![Stable][releases-shield]][releases] ![Project Maintenance][maintenance-shield] [![GitHub Activity][commits-shield]][commits] [![License][license-shield]](LICENSE)

[commits-shield]: https://img.shields.io/github/commit-activity/y/iamyacin/gps-timeline-card.svg
[commits]: https://github.com/iamyacin/gps-timeline-card/commits/master
[license-shield]: https://img.shields.io/github/license/iamyacin/gps-timeline-card.svg
[maintenance-shield]: https://img.shields.io/maintenance/yes/2026.svg
[releases-shield]: https://img.shields.io/github/release/iamyacin/gps-timeline-card.svg
[releases]: https://github.com/iamyacin/gps-timeline-card/releases/latest

GPS Timeline Card is a custom Lovelace card that builds a **timeline–style day view** from the GPS history archived by the [GPS Timeline integration](https://github.com/iamyacin/gps-timeline). It turns raw GPS points into an easy-to-read daily story of where a person/device stayed and when they moved.

## What this card does

![Example](img/card_example.png)

- Reads location history from the GPS Timeline archive for a `device_tracker` or `person` entity
- Groups points into **stays** and **moves** using configurable thresholds
- Shows zone names when points are inside Home Assistant `zone.*` entities
- Supports reverse geocoding for stays outside zones
- Updates today's timeline and map live from the GPS Timeline archive every minute
- Keeps a per-day in-memory cache for snappy day-to-day navigation
- Draws the map with Home Assistant's own map engine, so it looks and behaves like HA's map card

Requires Home Assistant 2026.10 or newer and the [GPS Timeline integration](https://github.com/iamyacin/gps-timeline). On 2026.10 the current location markers don’t have rounded corners yet, this is fixed by updating to 2026.11.

## Installation

GPS Timeline Card is bundled with the [GPS Timeline integration](https://github.com/iamyacin/gps-timeline). Install GPS Timeline from the Marketplace (or HACS on Home Assistant 2026.10), add a config entry for each tracked entity, and the integration serves this card from its own static path and registers it as a dashboard resource automatically when dashboard resources use Home Assistant's storage mode (the default). Reload your browser to load the card.

If dashboard resources are managed in YAML, add the resource manually:

```yaml
resources:
  - url: /gps_timeline_card/gps-timeline-card.js
    type: module
```

No files are copied into `/config/www`. The built card is also published in this repository's releases, and the source remains here for development.

## Usage

Add the card in the Lovelace UI editor or with manual YAML. The custom element stays `custom:location-timeline-card` so existing dashboards keep working.

### Minimal setup

```yaml
type: custom:location-timeline-card
entities:
    - device_tracker.my_phone
```

The entity must expose latitude/longitude attributes and be tracked by the GPS Timeline integration. See [GPS Timeline integration](#gps-timeline-integration).

### Multiple tracked entities

```yaml
type: custom:location-timeline-card
entities:
    - person.alice
    - person.bob
```

When multiple entities are configured, the card renders all tracks on the map and adds a selector bar above the date controls.

### Panel view

In a [panel view](https://www.home-assistant.io/dashboards/panel/), the map fills the view and the timeline floats over it, as in Home Assistant's own map card: at the side on wide screens, at the bottom on narrow ones. On narrow screens, or with `collapsed` set, the collapse button folds the timeline down to its date controls.

## Configuration options

The options follow the sections of the visual editor.

| Name                        | Type    | Default      | Description                                                                                                                                                             |
|-----------------------------|---------|--------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `entities`                  | list    | **required** | One or more `device_tracker`/`person` entities to pull GPS history from the GPS Timeline archive, as ids or with [per-entity options](#per-entity-options).             |
| **Map display**             |         |              |                                                                                                                                                                         |
| `theme_mode`                | string  | `"auto"`     | Map theme: `auto` (follow the HA theme), `light`, or `dark`. As in HA's map card.                                                                                       |
| `map_style`                 | string  | `"default"`  | Map style, as in HA's map card: `default`, `colorful`, `natural`, `muted`, `gray` or `toner`, or a custom style.                                                        |
| `current_location_marker`   | string  | `"default"`  | With a single entity: `default` shows its current location as a blue dot, `entity` as HA's entity marker. Several entities always use entity markers.                   |
| `map_height_px`             | number  | `200`        | Height of the map area in pixels. Not used in a panel view.                                                                                                             |
| `default_zoom`              | number  | `14`         | Maximum zoom level when the map fits itself to a stay or a short track (1–20). Higher is closer.                                                                        |
| `default_fit`               | string  | `"current_location"`| Initial map fit when viewing today: `current_location` zooms to the current location, `path` fits the full path. Other days always fit the path.                        |
| `hide_current_location`     | boolean | `false`      | Hide the current location when viewing today.                                                                                                                           |
| `hide_unselected_on_map`    | boolean | `false`      | Fully hide non-selected entities' tracks/markers on the map instead of dimming them. Only the selected entity is shown.                                                 |
| `show_zones`                | boolean | `false`      | Draw all (non-passive) zones on the map, as HA's map card does.                                                                                                         |
| `fit_zones`                 | boolean | `false`      | Include the shown zones when the map fits the full path. Needs `show_zones`.                                                                                            |
| `cluster`                   | boolean | `true`       | Group nearby entity markers into one bubble, as HA's map card does. Can also be toggled with the button on the map.                                                     |
| `scale_ruler`               | boolean | `false`      | Show a scale ruler, in your unit system.                                                                                                                                |
| `animate_highlighted_path`  | boolean | `true`       | Animate ("marching ants") the currently-highlighted move segment to show direction of travel.                                                                           |
| **Timeline display**        |         |              |                                                                                                                                                                         |
| `distance_unit`             | string  | `"metric"`   | Distance unit for moving segments: `metric` (m, km) or `imperial` (ft, mi).                                                                                             |
| `hide_moving`               | boolean | `false`      | Hide moving rows and keep only stays.                                                                                                                                   |
| `reverse_timeline_order`    | boolean | `false`      | Show timeline items from latest to earliest within the selected day.                                                                                                    |
| `collapsed`                 | string  | `"none"`     | Start with the timeline or map collapsed: `none`, `timeline` or `map`. The collapse button toggles that part.                                                           |
| `timeline_use_entity_color` | boolean | `false`      | Use the active entity track color for the timeline spine/dots/text instead of always using HA `--primary-color`.                                                        |
| `activity_icon_map`         | object  | `{}`         | Icons per activity, for entities with an `activity_entity`. See [Activity icons](#activity-icons).                                                                      |
| **Location names**          |         |              | see [Location names and reverse geocoding](#location-names-and-reverse-geocoding) below                                                                                |
| `osm_api_key`               | string  | `null`       | Optional OSM Nominatim email address (used as API key) for reverse geocoding fallback.                                                                                  |
| **Advanced**                |         |              |                                                                                                                                                                         |
| `stay_radius_m`             | number  | `75`         | Radius (meters) used to detect a stay.                                                                                                                                  |
| `min_stay_minutes`          | number  | `10`         | Minimum duration (minutes) required to qualify as a stay.                                                                                                               |
| `max_reasonable_speed_kmh`  | number  | `300`        | Maximum plausible apparent speed (km/h) between GPS points. Removes one-point GPS jumps when the direct path around that point is within the limit. Set `0` to disable. |

## Per-entity options

Each entity can have its own options, with the same marker options as Home Assistant's map card. When specifying per-entity options, the entity id itself gets the key `entity: `. In the visual editor, use the pencil next to an entity.

```yaml
type: custom:location-timeline-card
entities:
    - entity: person.alice
      color: pink
      places_entity: sensor.places_alice
    - entity: device_tracker.bobs_car
      name: Car
      label_mode: icon
```

| Name              | Description                                                                                                             |
|-------------------|-------------------------------------------------------------------------------------------------------------------------|
| `entity`          | The `device_tracker`/`person` entity.                                                                                   |
| `name`            | Name on the marker, instead of the entity's initials.                                                                   |
| `color`           | Track and marker color: a theme color such as `pink`, or any CSS color. Without it, the card's default colors are used. |
| `label_mode`      | Marker content instead of the picture: `state`, `attribute` or `icon`, as in HA's map card.                             |
| `attribute`       | Attribute shown with `label_mode: attribute`.                                                                           |
| `unit`            | Unit after the attribute with `label_mode: attribute`.                                                                  |
| `places_entity`   | Main Places sensor for this entity (recommended), see [Location names](#location-names-and-reverse-geocoding).          |
| `activity_entity` | Activity sensor for this entity, see [Activity icons](#activity-icons).                                                 |

## Map interactions

- Hovering a timeline entry (desktop) highlights the matching segment on the map. A highlighted **move** segment animates ("marching ants") to show direction of travel when `animate_highlighted_path` is enabled (default).
- Clicking another entity's track, or its marker, selects that entity.
- The buttons under the zoom controls switch the map fit (full path, current location) and toggle marker grouping.

## Location names and reverse geocoding

For stays that are not clearly inside a Home Assistant zone, the card can resolve a human-friendly location name. This process is called **reverse geocoding**: converting latitude/longitude coordinates into an address or place label.

The GPS Timeline archive stores raw GPS coordinates from your tracker. If you want meaningful labels like "Starbucks" or "Main Street 12" instead of just coordinates, you need to configure one of the following options.

1. **Preferred:** configure the [Places integration](https://github.com/custom-components/places) and set `places_entity` on the entity.
    - Install the Places integration (via the Marketplace, or HACS on Home Assistant 2026.10) and configure it for your tracked entity.
    - Places v3 creates a main `sensor.places_*` sensor plus child sensors for the address fields (`place_name`, `city`, `street`, `street_number`, `postal_code`). Set the **main Places sensor** as the [`places_entity`](#per-entity-options) of the tracked entity, and select that same main sensor in the GPS Timeline config entry so the card's history is archived alongside the GPS points.
    - GPS Timeline archives the Places child sensors automatically when it sees the main sensor in the entity registry. Selecting the main sensor is recommended; an old configuration that points at a child sensor still works.
    - The card resolves a stay's title in this order:
        1. the Places `place_name` child sensor, when OpenStreetMap has a specific place/POI name
        2. the readable state of the configured Places sensor (for Places v2 or custom Places display options; raw Places display-option tokens are ignored)
        3. the Places `city` child sensor (city, town, village, ...)
        4. optional OSM Nominatim reverse geocoding below, otherwise **Unknown location**
    - `place_name` is `unknown` for most ordinary locations because OpenStreetMap only returns a specific name for some places (businesses, buildings, named POIs). The `city` sensor is filled from the address fields and is available for nearly all locations, so it provides the fallback title.
    - *Place Name* and *City* are enabled by default; enable *Street*, *Street Number* and *Postal Code* as well to show the address line below the title. Addresses and names are only available from the moment the sensors are enabled and archived.
    - This is recommended because Places writes location labels into sensor history. That means:
        - Labels are stored persistently.
        - Historic days load instantly without repeated API calls.
        - You get consistent naming over time.
    - Under the hood, Places uses the OpenStreetMap API to resolve coordinates into readable addresses or place names.

2. **Fallback:** configure `osm_api_key` with your **email address**.
    - Set `osm_api_key` to your email address (required by OpenStreetMap Nominatim usage policy).
    - The card will call OSM Nominatim directly from the frontend when no Places label is available.
    - Requests are rate-limited to at most one request per second to stay within OSM guidelines.
    - Responses are cached by the card (including "unknown" results) to avoid repeated lookups.
    - This is especially useful for resolving older historic stays if you have set up the Places entity later.
    - Note: Unlike Places, these labels are not written back into the GPS Timeline archive.

Example:

```yaml
type: custom:location-timeline-card
entities:
    - entity: device_tracker.my_phone
      places_entity: sensor.places_my_phone
osm_api_key: me@example.com
```

If `osm_api_key` is not set, unresolved stays remain **Unknown location**.

## Activity icons

When an entity has an `activity_entity`, the card shows the activity on its move segments. `activity_icon_map` sets the icon per activity: keys are the activity names as your sensor reports them, values are MDI icons. Without a match, the default icon is used.

```yaml
type: custom:location-timeline-card
entities:
    - entity: person.alice
      activity_entity: sensor.alice_activity
activity_icon_map:
    Walking: mdi:walk
    Running: mdi:run
    Cycling: mdi:bike
    "In car": mdi:car
```

## Base map

The map runs on Home Assistant's own map engine, taken from the Home Assistant frontend: the same vector map styles, controls, markers and clustering as HA's map card, rendered with MapLibre GL. Browsers without WebGL2 get HA's raster fallback through Home Assistant's tile proxy. Nothing is downloaded from a third party beyond what HA's own map loads.

## GPS Timeline integration

The card only reads history from the [GPS Timeline integration](https://github.com/iamyacin/gps-timeline), which archives GPS points from your tracker into a separate database that is never purged:

```yaml
type: custom:location-timeline-card
entities:
    - entity: device_tracker.my_phone
      places_entity: sensor.places_my_phone
```

- Install **GPS Timeline** via the Marketplace (or HACS on Home Assistant 2026.10) and add a config entry for each tracked entity. Select the same Places (and optionally activity) sensors there that you use in the card, so they are archived alongside the GPS points.
- The card keeps using the same entity IDs; every history query (tracker, Places, place-name and activity sensors) is read from the GPS Timeline archive.
- Entities that are not tracked by GPS Timeline return no history, so make sure every configured entity has a matching GPS Timeline entry.
- Only history archived so far is available. Run the `gps_timeline.backfill` service after installing to import the history still present in the Recorder.
- For Places v3, select the main Places sensor in the GPS Timeline entry. Recent GPS Timeline versions archive its child sensors (including `place_name` and `city`) automatically; older versions require selecting the `..._place_name` child instead.
- Today's data is refreshed from the archive every minute.
- If GPS Timeline is not installed or enabled, the card shows an error explaining that the integration is required.

## Migrating from Location Timeline Card

This project was renamed from Location Timeline Card and now requires the GPS Timeline integration instead of reading Home Assistant's Recorder:

- Install GPS Timeline and add a config entry for each tracked entity.
- The `history_source` option has been removed. The card always uses the GPS Timeline archive; an older config with `history_source: gps_timeline` still works, but you can remove the option.
- The card is now bundled with the GPS Timeline integration and served at `/gps_timeline_card/gps-timeline-card.js`; update GPS Timeline and remove any separately installed copy/resource of the card to avoid loading it twice.
- The card type remains `custom:location-timeline-card`, so existing dashboards do not need changes.
- The debug logger was renamed from `timeline_card` to `gps_timeline_card`.

## Upgrading from v1

v2 changed several options. See [`upgrading-from-v1.md`](upgrading-from-v1.md) for how to convert your configuration.

## Notes

- The card reads raw GPS history from the GPS Timeline archive.
- Zone labels are resolved from `zone.*` entities.
- All timeline processing happens in the browser.

## Debug mode
In some cases for me to properly debug issues, you will need to enable debug mode and send me the logs. If this is necessary, please follow these steps:
- Upgrade the card to the latest version from **Settings → Updates** (Marketplace) or HACS.
- Hard refresh your dashboard with `Shift+F5`
- Go to this card's configuration, switch to yaml mode, and add the option `debug: true` as a parameter
- Save the config, you will now see a debug icon appear next to the date picker
- The card now writes map events to the Home Assistant log, under the logger `gps_timeline_card`
- Navigate to a day where to issue occurs, and click the debug icon to also write that day's data to the log
- Go to Settings → System → Logs, open the ⋮ menu and choose Show raw logs (the regular view only keeps the last few messages), and search for `gps_timeline_card`
- Copy those lines into a file, and send it to me privately via [email](mailto:git@yassine.daouji.com)
  - Note that this log will contains your coordinates for that day, I'll handle them carefully and will only use it for debugging
- Please also share your full configuration

## License

GPS Timeline Card is licensed under GPL-3.0, see [LICENSE](LICENSE). It is a modified version of [Location Timeline Card](https://github.com/konewka17/timeline_card) by konewka17, modified by Yassine DAOUJI in 2026 to require the GPS Timeline integration and remove the Recorder history source. The files under `src/ha-frontend/` come from the [Home Assistant frontend](https://github.com/home-assistant/frontend) and are licensed under Apache-2.0, see [`src/ha-frontend/LICENSE.md`](src/ha-frontend/LICENSE.md).
