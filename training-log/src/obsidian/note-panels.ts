import { MarkdownView, type Plugin, type TFile } from "obsidian";

const EDITOR_PROPERTIES =
  ":scope > .markdown-source-view.is-live-preview .cm-sizer > .metadata-container";
const READING_PROPERTIES =
  ":scope > .markdown-reading-view .markdown-preview-sizer > .mod-header > .metadata-container";

type PanelContent = {
  readonly destroy: () => void;
  readonly refresh?: () => void;
};

type MountedPanel = {
  readonly file: TFile;
  readonly key: string;
  readonly refresh: () => void;
  readonly destroy: () => void;
};

const mountPanel = (
  view: MarkdownView,
  file: TFile,
  key: string,
  mount: (file: TFile, target: HTMLElement) => PanelContent,
): MountedPanel => {
  const panel = view.contentEl.ownerDocument.createElement("div");
  panel.contentEditable = "false";
  const content = mount(file, panel);
  const placePanel = () => {
    const selector =
      view.getMode() === "source" ? EDITOR_PROPERTIES : READING_PROPERTIES;
    const properties = view.contentEl.querySelector(selector);
    if (!properties) {
      panel.remove();
    } else if (properties.nextElementSibling !== panel) {
      properties.after(panel);
    }
  };
  const observer = new MutationObserver(placePanel);
  let observedContent: HTMLElement | undefined;
  const attach = () => {
    if (observedContent !== view.contentEl) {
      observer.disconnect();
      observer.observe(view.contentEl, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["class"],
      });
      observedContent = view.contentEl;
    }
    placePanel();
  };
  attach();
  return {
    file,
    key,
    refresh: () => {
      attach();
      content.refresh?.();
    },
    destroy: () => {
      observer.disconnect();
      content.destroy();
      panel.remove();
    },
  };
};

export const registerNotePanel = (
  plugin: Plugin,
  keyFor: (file: TFile) => string | undefined,
  mount: (file: TFile, target: HTMLElement) => PanelContent,
): void => {
  const { workspace, metadataCache, vault } = plugin.app;
  const mounted = new Map<MarkdownView, MountedPanel>();
  let disposed = false;

  const sync = () => {
    if (disposed) {
      return;
    }
    const visibleViews = new Set<MarkdownView>();
    workspace.iterateAllLeaves(({ view }) => {
      if (!(view instanceof MarkdownView) || !view.file) {
        return;
      }
      const file = view.file;
      const key = keyFor(file);
      if (key === undefined) {
        return;
      }
      visibleViews.add(view);
      const current = mounted.get(view);
      if (current?.file === file && current.key === key) {
        current.refresh();
      } else {
        current?.destroy();
        mounted.set(view, mountPanel(view, file, key, mount));
      }
    });
    for (const [view, panel] of mounted) {
      if (!visibleViews.has(view)) {
        panel.destroy();
        mounted.delete(view);
      }
    }
  };

  plugin.registerEvent(workspace.on("layout-change", sync));
  plugin.registerEvent(workspace.on("active-leaf-change", sync));
  plugin.registerEvent(workspace.on("file-open", sync));
  plugin.registerEvent(metadataCache.on("changed", sync));
  plugin.registerEvent(vault.on("rename", sync));
  plugin.registerEvent(vault.on("delete", sync));
  plugin.register(() => {
    disposed = true;
    for (const panel of mounted.values()) {
      panel.destroy();
    }
    mounted.clear();
  });
  workspace.onLayoutReady(sync);
};
