# Workspace removal on a renamed primary card

[Orca #86191](https://github.com/stablyai/orca/pull/86191) · [Issue #86178](https://github.com/stablyai/orca/issues/86178)

| Fixture | [Before](https://github.com/stablyai/orca/commit/0d435faf87bcf8b7925f51dab9f692b89235e647) | [After](https://github.com/yanglqangela/orca/commit/cf78afa056b3b33cceee4ccfe065d4a77331ca14) |
| --- | --- | --- |
| Folder root named “Review docs” | [Remove Project from Orca](folderRoot-before.png) | [Remove Workspace, disabled](folderRoot-after.png) |
| Primary Git checkout | [Delete Worktree disabled, Remove Project from Orca active](primaryGit-before.png) | [Only the disabled Delete Worktree remains](primaryGit-after.png) |
| Child folder | [Remove Workspace](child-before.png) | [Unchanged](child-after.png) |
| Child Git worktree | [Delete](gitChild-before.png) | [Unchanged](gitChild-after.png) |

Both child pairs are byte-identical. The screenshots show the real WorktreeContextMenu in the component fixture renderer on Windows, with synthetic workspace data, dark theme and English labels. No project was removed.

## Replay

Use a disposable checkout of each revision with its workspace dependencies installed. Copy [RemovalProof.fixture.tsx](RemovalProof.fixture.tsx) next to `WorktreeContextMenu.fixture.tsx` in `src/renderer/src/components/sidebar/workspace-actions/context-menu/`. The fixture opens the context menu on each card. With `ORCA_BACKGROUND_LAUNCH=1` set, run the following commands at each revision.

```sh
pnpm fixtures:shot sidebar/workspace-actions/context-menu/RemovalProof --theme dark --scale 2
pnpm fixtures:shot --stop
```

The same synthetic root has a task name on both revisions. Compare its project-level action with the child action. A separate direct call to `runWorktreeDelete` with the target resolving to a primary workspace and a modal spy recorded `confirm-remove-folder` before the fix. The fixed code showed the no-deletable-workspaces notice and opened no modal. A multi-selection with one eligible child still showed “Delete 1”.

## Checks

At `cf78afa056b3b33cceee4ccfe065d4a77331ca14`, the native runtime probe passed and [all 54 checks passed](check-changed.txt), including type checking, formatting, localization and unit tests. The temporary screenshot fixture was outside the checkout for these checks.

```sh
node config/scripts/native-build/node-addons/ensure-native-runtime.mjs --runtime=node
pnpm check:changed --maxWorkers=2 --timeout=8
```

The run used Windows x64. It did not exercise a packaged desktop app or macOS keyboard input. In an ungrouped sidebar, switch to grouping by project to reach the project header menu.
