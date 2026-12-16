# Chrome Web Store Listing — NewsMinus

> Last Updated: 2026-12-15

## Store Listing

**Extension Name**
NewsMinus

**Short Description**
News without video autoplay and self-ads

**Detailed Description**
Even though I pay for NYTimes, they keep popping up Ads for their Family Plan, etc. Also, I dislike distracting videos that automatically play. This extension stops both on NYTimes, as well as The Washington Post, The Guardian and The Epoch Times.

(Source of truth for this text: `scripts/store-listing.txt`.)

**Category**
News & Weather

**Single Purpose**
Stops videos from playing automatically and hides the news sites' own subscription and newsletter promos on supported news sites.

**Primary Language**
English

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|-------|-----------|--------|----------|
| Store Icon | 128×128 PNG | ✅ Ready | icons/icon128.png |
| Screenshot 1 | 1280×800 or 640×400 | 🟡 Needs update (no Washington Post screenshot yet) | images/ |
| Small Promo Tile | 440×280 | ⬜ Not created | |

### Screenshot Notes
A Washington Post homepage screenshot showing the lead video paused (not autoplaying) would reflect the 3.0.8 addition.

## Permissions Justification

| Permission | Type | Justification |
|------------|------|---------------|
| storage | permissions | Saves the two on/off settings in the popup ("No autoplay" and "NoTimesAds") on the user's device. |
| https://nytimes.com/*, https://*.nytimes.com/* | host_permissions | Pauses autoplaying videos and carousels and hides The New York Times' own subscription upsell messages on its pages. |
| https://theguardian.com/*, https://*.theguardian.com/* | host_permissions | Pauses The Guardian's card videos that start playing on their own when scrolled into view. |
| https://theepochtimes.com/*, https://*.theepochtimes.com/* | host_permissions | Pauses The Epoch Times videos that start playing on their own. |
| https://washingtonpost.com/*, https://*.washingtonpost.com/* | host_permissions | Pauses The Washington Post's lead homepage video that starts playing on its own, and hides The Post's in-page subscribe boxes, newsletter sign-up cards and brand-promo modules. |

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** No

The extension stores only its own two settings locally. It makes no network requests of its own, has no analytics, and does not read or transmit page content or browsing history.

### Data Use Certification
- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

## Privacy Policy

**Privacy Policy URL**
Source: `docs/privacy.md` (hosted URL not recorded here). Lists all four supported sites as of 3.0.8.

## Distribution

**Visibility**: Public
**Regions**: All regions

## Developer Info

**Publisher Name**
Allen Cypher

**Support URL**
https://github.com/acypher/NYTimesCleaner/issues

## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 3.0.10 | 2026-12-16 | Repository only: added App Store screenshots (images/appstore/). No behavior change. | Draft |
| 3.0.9 | 2026-12-15 | Documentation only: setup steps and store text list all four supported sites (NYTimes, Washington Post, Guardian, Epoch Times); removed Ground News, which is not supported. No behavior change. | Draft |
| 3.0.8 | 2026-12-15 | Added The Washington Post: stops the homepage lead video from autoplaying; hides The Post's subscribe boxes, newsletter sign-up cards and brand-promo modules (controlled by the existing NoTimesAds setting). New host permission for washingtonpost.com. | Draft |
| 3.0.7 | (earlier) | Previous release. | (status not recorded) |

## Review Notes

### Known Issues / Limitations
- New host permission (washingtonpost.com) in 3.0.8 may trigger a fresh review and a permission prompt for existing users.
- The Washington Post header "Subscribe" link is intentionally left visible.
