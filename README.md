# Training Log

Training Log is an Obsidian plugin for recording gym sets in your notes and viewing your activity over time.
Your notes remain the source of truth. The dashboard shows consistency, weekly time and calories, muscle volume,
and exercise progress.

## Get started

1. Install and enable Training Log from Obsidian's community plugins.
2. In the plugin settings, enter the folder containing your activity notes. Leave it empty to use the whole vault.
   Subfolders are included.
3. Open the training dashboard using the dumbbell ribbon icon. Select **Start today's workout** to create a workout
   note, then add exercises and log sets in the note.

Workout notes use the `workout` type and a date property. The dashboard also recognises notes with the `capoeira`
type. Add `duration` and `kcal` properties to activity notes to include their time and calories in the dashboard.

## Training schedule

To plan a week, add a note anywhere in the activity folder with the `training-schedule` type:

```yaml
---
type: training-schedule
activity: capoeira
weekdays: Mon, Wed, Fri
fields: duration, kcal
---
```

`activity` is `gym` or `capoeira`. `weekdays` takes day names in any case and either a comma separated string or a
YAML list. `fields` lists the properties a session records: `duration` and `kcal` are supported today.

The dashboard then lists this week's planned sessions. **Did it** creates that day's note with an empty property for
each declared field, and **Skipped** creates it with `skipped: true`, which keeps the day out of the charts. Open the
note to fill in its time and calories. Several schedule notes are allowed, one per activity and weekday set.

## Development

Install Nix and enter the project environment with `nix develop`. Run `just lint`, `just test all`, and
`just build all` to check and build the plugin. Run `just start training-log` to rebuild on changes.
