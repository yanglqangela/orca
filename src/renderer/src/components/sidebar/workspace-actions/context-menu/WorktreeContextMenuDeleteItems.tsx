import { Trash2 } from 'lucide-react'
import { DropdownMenuItem, DropdownMenuShortcut } from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useOptionalShortcutLabel } from '@/lib/keyboard/useShortcutLabel'
import { useTranslate } from '@/i18n/use-translate'
import { isGitRepoKind } from '../../../../../../shared/repository/repo-kind'
import type { WorktreeContextMenuModel } from './use-worktree-context-menu-model'
import { shouldShowWorktreeContextMenuDeleteShortcut } from './use-worktree-context-menu-delete-shortcut'

export function WorktreeContextMenuDeleteItems({ model }: { model: WorktreeContextMenuModel }) {
  const t = useTranslate()
  const deleteShortcut = useOptionalShortcutLabel('workspace.delete')
  const {
    batchDeleteWorktrees,
    contextDeletePending,
    deleteLabel,
    folderWorkspaceId,
    handleDelete,
    isMultiContext,
    lineageDescendantCount,
    repo,
    worktree
  } = model
  const primary = !isMultiContext && worktree.isMainWorktree
  const projectMissing = primary && !repo
  if (primary && repo) {
    const git = isGitRepoKind(repo)
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuItem
            variant="destructive"
            disabled
            className="data-[disabled]:pointer-events-auto"
          >
            <Trash2 className="size-3.5" />
            {git
              ? t('auto.components.sidebar.WorktreeContextMenu.deleteWorktree', 'Delete Worktree')
              : t('auto.components.sidebar.WorktreeContextMenu.250de158fd', 'Remove Workspace')}
          </DropdownMenuItem>
        </TooltipTrigger>
        <TooltipContent side="right" sideOffset={8} className="max-w-[200px]">
          {git
            ? t(
                'auto.components.sidebar.WorktreeContextMenu.primaryDeleteDisabled',
                "Primary worktree — can't be deleted. Remove the project instead."
              )
            : t(
                'auto.components.sidebar.DeleteWorktreeDialog.removeFolderProjectInstead',
                'Remove the folder project instead of deleting this workspace.'
              )}
        </TooltipContent>
      </Tooltip>
    )
  }
  const label = contextDeletePending
    ? t('auto.components.sidebar.WorktreeContextMenu.b42391d8bf', 'Deleting…')
    : isMultiContext
      ? deleteLabel
      : folderWorkspaceId
        ? t('auto.components.sidebar.WorktreeContextMenu.250de158fd', 'Remove Workspace')
        : lineageDescendantCount > 0
          ? t(
              'auto.components.sidebar.WorktreeContextMenu.deleteWithDescendants',
              'Delete with Descendants…'
            )
          : t('auto.components.sidebar.WorktreeContextMenu.f4475537d8', 'Delete')
  return (
    <DropdownMenuItem
      variant="destructive"
      onSelect={handleDelete}
      disabled={
        contextDeletePending ||
        projectMissing ||
        (isMultiContext && batchDeleteWorktrees.length === 0)
      }
      title={
        projectMissing
          ? t(
              'auto.components.sidebar.WorktreeContextMenu.e091caab15',
              'The project could not be found'
            )
          : undefined
      }
    >
      <Trash2 className="size-3.5" />
      {label}
      {shouldShowWorktreeContextMenuDeleteShortcut({
        isMultiContext,
        worktree,
        batchDeleteCount: batchDeleteWorktrees.length
      }) && deleteShortcut ? (
        <DropdownMenuShortcut>{deleteShortcut}</DropdownMenuShortcut>
      ) : null}
    </DropdownMenuItem>
  )
}
