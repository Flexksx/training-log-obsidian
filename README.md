# Training Log

Training Log is an Obsidian plugin for recording gym sets in your notes and viewing your activity over time.
Your notes remain the source of truth. The dashboard shows consistency, weekly time and calories, and recent sessions.

## Get started

1. Install and enable Training Log from Obsidian's community plugins.
2. In the plugin settings, enter the folder containing your activity notes. Leave it empty to use the whole vault.
   Subfolders are included.
3. Open the training dashboard using the dumbbell ribbon icon. Select **Start today's workout** to create a workout
   note, then add exercises and log sets in the note.

To create a workout note by hand, add these properties:

```yaml
---
type: training-log-workout
date: 2026-10-01
---
```

The logger appears below the note Properties automatically. No code block is needed. Older notes with `type: workout` still
count toward your dashboard and workout history. To enable the logger in one, change its type to
`training-log-workout` and remove the old `workout-logger` block.

Add a `duration` property to workout notes to include their time in the dashboard.

## Training schedule

To plan a week, add a note anywhere in the activity folder with the `training-schedule` type:

```yaml
---
type: training-schedule
activity: capoeira
weekdays: Mon, Wed, Fri
---
```

`activity` names the activity. `weekdays` accepts day names in any case, as a comma-separated string or a YAML list.

The dashboard lists this week's planned sessions, with one slot per activity per date. **Attended** and **Skip** write
`status: attended` or `status: skipped` to an attendance note with type `training-schedule-<activity>`, for example
`training-schedule-capoeira`. Click the activity name to open the note. Skipped sessions stay out of the charts.
Workout notes do not mark planned activities as attended.

Open an attendance note in Reading view or Live Preview to see its date, status, and available actions below Properties.
You can also create one by hand with `type: training-schedule-capoeira` and a `date` property. Omit `status` to start
as planned. The note remains editable without a matching recurring schedule.

You can log attendance for today or a past date. Only today's activities can return to planned. Returning to planned
keeps the note but clears its attendance from the dashboard. Future activities have no attendance actions.

## Development

Install Nix, enter the project environment with `nix develop`, and run `pnpm install`. Run `just lint`,
`just test all`, and `just build all` to check and build the plugin. Run `just start training-log` to rebuild
on changes.
