import { setRendererUiLanguage } from '@/i18n/i18n'
import { defineFixture } from '../../../../component-fixtures/component-fixture'
import { ConfirmationDialogProvider } from '../../../dismiss/confirmation/confirmation-dialog'
import type { Repo } from '../../../../../../shared/repository/repo-types'
import type { Worktree } from '../../../../../../shared/worktree/types'
import type { ProjectGroup } from '../../../../../../shared/project/groups/project-group-types'
import WorktreeContextMenu from './WorktreeContextMenu'

const repo: Repo = {
  id: 'orca',
  path: '/preview/orca',
  displayName: 'orca',
  badgeColor: '',
  addedAt: 1
}

const worktree: Worktree = {
  id: 'orca::/preview/orca/release',
  repoId: repo.id,
  hostId: 'local',
  instanceId: 'release-instance',
  path: '/preview/orca/release',
  displayName: 'Prepare the release',
  branch: 'release',
  head: 'abc123',
  isBare: false,
  isMainWorktree: false,
  comment: '',
  linkedIssue: null,
  linkedPR: null,
  linkedLinearIssue: null,
  isArchived: false,
  isUnread: false,
  isPinned: false,
  sortOrder: 0,
  lastActivityAt: 1
}

const childWorktree: Worktree = {
  ...worktree,
  id: 'orca::/preview/orca/release-notes',
  instanceId: 'release-notes-instance',
  path: '/preview/orca/release-notes',
  displayName: 'Write release notes',
  branch: 'release-notes'
}

function menuFixture(
  fixtureRepo: Repo,
  fixtureWorktree: Worktree = worktree,
  extra: { children?: Worktree[]; projectGroups?: ProjectGroup[] } = {}
) {
  const children = extra.children ?? []
  return defineFixture({
    width: extra.projectGroups ? 720 : 360,
    store: {
      repos: [fixtureRepo],
      projectGroups: extra.projectGroups ?? [],
      worktreesByRepo: { [fixtureRepo.id]: [fixtureWorktree, ...children] },
      worktreeLineageById: Object.fromEntries(
        children.map((child) => [
          child.id,
          {
            worktreeId: child.id,
            worktreeInstanceId: child.instanceId ?? '',
            parentWorktreeId: fixtureWorktree.id,
            parentWorktreeInstanceId: fixtureWorktree.instanceId ?? '',
            origin: 'manual' as const,
            capture: { source: 'manual-action' as const, confidence: 'explicit' as const },
            createdAt: 1
          }
        ])
      )
    },
    render: () => (
      <ConfirmationDialogProvider>
        <div className="h-[640px] bg-background p-4 text-foreground">
          <WorktreeContextMenu worktree={fixtureWorktree}>
            <div className="text-sm">{fixtureWorktree.displayName}</div>
          </WorktreeContextMenu>
        </div>
      </ConfirmationDialogProvider>
    ),
    interact: async (frame) => {
      await setRendererUiLanguage('en')
      frame.querySelector('[data-worktree-context-menu-scope]')?.dispatchEvent(
        new MouseEvent('contextmenu', {
          bubbles: true,
          cancelable: true,
          clientX: 16,
          clientY: 62
        })
      )
      for(let tick=0;tick<100 && !frame.ownerDocument.querySelector('[role="menuitem"]');tick++) {
        await new Promise((ok)=>setTimeout(ok,40))
      }
      if(!frame.ownerDocument.querySelector('[role="menuitem"]')) throw new Error('No menu for '+fixtureWorktree.displayName)
      await new Promise((ok)=>setTimeout(ok,240))
      if (extra.projectGroups) {
        await new Promise(requestAnimationFrame)
        const trigger = Array.from(
          frame.ownerDocument.querySelectorAll<HTMLElement>(
            '[data-slot="dropdown-menu-sub-trigger"]'
          )
        ).find((item) => item.textContent === 'Project Group')
        trigger?.focus()
        trigger?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
      }
    }
  })
}


const root = {
  ...worktree, id: 'orca::/preview/orca', path: '/preview/orca',
  displayName: 'Review docs', isMainWorktree: true
}
const folder = { ...repo, kind: 'folder' as const }
export const folderRoot = menuFixture(folder, { ...root, branch: '' })
export const primaryGit = menuFixture(repo, root)
export const child = menuFixture(folder, { ...worktree, id: 'folder:release' })
export const gitChild = menuFixture(repo)

