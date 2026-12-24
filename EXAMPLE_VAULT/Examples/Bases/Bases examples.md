# Bases examples

A heatmap as a view of an Obsidian [base](https://obsidian.md/help/bases). **No Dataview needed**, but you do need Obsidian 1.10 or later with the **Bases** core plugin turned on.

The base's filters choose the notes. The view's options choose the value, the date, the layout and the palette.

## One property from daily notes

The date comes from the note's name.

```base
filters: file.inFolder("daily notes")
views:
  - type: heatmap-tracker
    name: Steps
    valueProperty: note.steps
```

## Text that starts with a number

`exercise: 28 minutes` counts as 28.

```base
filters: file.inFolder("daily notes")
views:
  - type: heatmap-tracker
    name: Exercise
    valueProperty: note.exercise
```

## Days that reached a goal

There is no value here, so every note that passes the filter counts as 1. Change `8000` to your own goal.

```base
filters:
  and:
    - file.inFolder("daily notes")
    - steps >= 8000
views:
  - type: heatmap-tracker
    name: 8,000 steps reached
```

## A value computed by a formula

Steps turned into kilometers, with 0.75 m per step.

```base
filters:
  and:
    - file.inFolder("daily notes")
    - steps > 0
formulas:
  distance: steps * 0.75 / 1000
views:
  - type: heatmap-tracker
    name: Distance, km
    valueProperty: formula.distance
```

## Dates from a property

These notes are named after books, not days. The date comes from `finished`. The sample notes are in the `Books` folder next to this file.

![[Reading log.base]]

## Several heatmaps in one base

Open [[Bases heatmap.base]] and switch between its views from the view menu.
