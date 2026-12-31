import {
  type App,
  debounce,
  ItemView,
  Notice,
  Platform,
  type Plugin,
  type WorkspaceLeaf,
} from "obsidian";
import { mount, unmount } from "svelte";
import { type Readable, writable } from "svelte/store";
import { IsoDate } from "../domains/shared/iso-date.ts";
import type { ActivityFolder } from "../obsidian/activity-folder.ts";
import {
  type Activity,
  activityForAttendance,
  type ActivityAttendanceStatus,
  logAttendance,
  returnToPlanned,
} from "../scheduled-activity/core/index.ts";
import { saveActivityStatusIn } from "../scheduled-activity/obsidian/index.ts";
import { type Dashboard as DashboardData, loadDashboard } from "./core/index.ts";
import { createDashboardSource, startWorkoutNote } from "./obsidian/index.ts";
import { Dashboard, type DashboardProps, type DashboardState } from "./ui/index.ts";

const DASHBOARD_VIEW_TYPE = "training-log-dashboard";
const DASHBOARD_TITLE = "Training dashboard";
const DASHBOARD_ICON = "dumbbell";
const OPEN_DASHBOARD_LABEL = "Open training dashboard";
const RELOAD_DELAY_MILLISECONDS = 1000;
const HEATMAP_WEEKS_DESKTOP = 26;
const HEATMAP_WEEKS_MOBILE = 15;
const NO_SOURCE_NOTE = "";

type DashboardViewState = {
  readonly view: Readable<DashboardState>;
  readonly refresh: () => void;
  readonly destroy: () => void;
};

const notify = (error: Error) => new Notice(`Training Log: ${error.message}`);

const dashboardViewState = (app: App, folder: ActivityFolder): DashboardViewState => {
  const view = writable<DashboardState>({ kind: "loading" });
  let pending: Promise<DashboardData> | undefined;

  const refresh = () => {
    const request = loadDashboard(
      createDashboardSource(app, folder.getSnapshot()),
      IsoDate.today(),
    );
    pending = request;
    const complete = (result: DashboardState) => {
      if (pending === request) {
        view.set(result);
      }
    };
    void request.then(
      dashboard => complete({ kind: "ready", dashboard }),
      (error: Error) => complete({ kind: "failed", error }),
    );
  };

  const onMetadataChange = debounce(refresh, RELOAD_DELAY_MILLISECONDS, true);
  const reference = app.metadataCache.on("changed", onMetadataChange);
  const unsubscribe = folder.subscribe(() => {
    onMetadataChange.cancel();
    refresh();
  });
  refresh();

  return {
    view,
    refresh,
    destroy: () => {
      pending = undefined;
      unsubscribe();
      app.metadataCache.offref(reference);
      onMetadataChange.cancel();
    },
  };
};

const changeSessionAttendance = async (
  app: App,
  folder: ActivityFolder,
  activity: Activity,
  status: ActivityAttendanceStatus,
): Promise<void> => {
  const session = activityForAttendance(activity, IsoDate.today());
  const save = saveActivityStatusIn(app, folder.getSnapshot());
  if (status === "planned") {
    if (session.day !== "today") {
      new Notice("Training Log: Only today's sessions can return to planned.");
      return;
    }
    await returnToPlanned(session, save);
    return;
  }
  if (session.day === "future") {
    new Notice("Training Log: This session is not due yet.");
    return;
  }
  await logAttendance(session, status, save);
};

const dashboardProps = (
  app: App,
  folder: ActivityFolder,
  state: DashboardViewState,
): DashboardProps => ({
  view: state.view,
  heatmapWeeks: Platform.isMobile ? HEATMAP_WEEKS_MOBILE : HEATMAP_WEEKS_DESKTOP,
  onOpenNote: notePath =>
    void app.workspace.openLinkText(notePath, NO_SOURCE_NOTE, "tab"),
  onStartWorkout: today => {
    void startWorkoutNote(app, folder.getSnapshot(), today).catch(notify);
  },
  onChangeAttendance: (activity, status) => {
    void changeSessionAttendance(app, folder, activity, status).then(
      state.refresh,
      notify,
    );
  },
});

class DashboardView extends ItemView {
  readonly #folder: ActivityFolder;

  constructor(leaf: WorkspaceLeaf, folder: ActivityFolder) {
    super(leaf);
    this.#folder = folder;
  }

  override getViewType(): string {
    return DASHBOARD_VIEW_TYPE;
  }

  override getDisplayText(): string {
    return DASHBOARD_TITLE;
  }

  override getIcon(): string {
    return DASHBOARD_ICON;
  }

  override onOpen(): Promise<void> {
    const app = this.app;
    const folder = this.#folder;
    const state = dashboardViewState(app, folder);
    const dashboard = mount(Dashboard, {
      target: this.contentEl,
      props: dashboardProps(app, folder, state),
    });
    this.register(() => {
      state.destroy();
      void unmount(dashboard);
    });
    return Promise.resolve();
  }
}

const openDashboard = (plugin: Plugin): Promise<void> => {
  const { workspace } = plugin.app;
  const [openLeaf] = workspace.getLeavesOfType(DASHBOARD_VIEW_TYPE);
  if (openLeaf) {
    return workspace.revealLeaf(openLeaf);
  }
  return workspace
    .getLeaf("tab")
    .setViewState({ type: DASHBOARD_VIEW_TYPE, active: true });
};

export const registerDashboard = (plugin: Plugin, folder: ActivityFolder): void => {
  plugin.registerView(DASHBOARD_VIEW_TYPE, leaf => new DashboardView(leaf, folder));
  plugin.addRibbonIcon(DASHBOARD_ICON, OPEN_DASHBOARD_LABEL, () => {
    void openDashboard(plugin);
  });
  plugin.addCommand({
    id: "open-dashboard",
    name: "Open Dashboard",
    callback: () => {
      void openDashboard(plugin);
    },
  });
};
