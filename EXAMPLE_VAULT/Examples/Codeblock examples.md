# Codeblock examples

Heatmaps from the `heatmap-tracker` codeblock: a few lines of YAML, no JavaScript. They need the **Dataview** plugin. Use the edit button on any of them to change it in a form.

## Steps with a fixed scale

Everything below 2,000 gets the lightest color and everything above 12,000 the darkest, so one unusual day doesn't wash out the rest.

```heatmap-tracker
heatmapTitle: Steps
property: steps
path: daily notes
year: 2026
intensityConfig:
  scaleStart: 2000
  scaleEnd: 12000
```

## Two properties in one heatmap

Minutes of exercise and learning, added together for each day.

```heatmap-tracker
heatmapTitle: Exercise + learning
heatmapSubtitle: Minutes per day
property: [exercise, learning]
path: daily notes
year: 2026
```

## Only the days that match a condition

Steps on the days when mood was 5.

```heatmap-tracker
heatmapTitle: Steps on great days
property: steps
path: daily notes
year: 2026
filters:
  - property: mood
    operator: equals
    value: "5"
```

## One row per month, custom colors

```heatmap-tracker
heatmapTitle: Mood
heatmapSubtitle: From 1 (red) to 5 (green)
property: mood
path: daily notes
year: 2026
layout: monthly
colorScheme:
  customColors: ["#d73027", "#fc8d59", "#fee08b", "#91cf60", "#1a9850"]
intensityConfig:
  scaleStart: 1
  scaleEnd: 5
```

## A date range instead of a year

```heatmap-tracker
heatmapTitle: Summer 2026
property: steps
path: daily notes
startDate: "2026-06-01"
endDate: "2026-08-31"
```
