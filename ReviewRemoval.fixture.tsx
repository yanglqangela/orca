import { MergedReviewActions } from '@/components/right-sidebar/hosted-review/provider-actions/HostedReviewStateActions'
import { TerminalSshReconnectOverlay } from '@/components/terminal-pane/pty-transport/recovery/ssh/TerminalSshReconnectOverlay'
import { setRendererUiLanguage } from '@/i18n/i18n'
import { defineFixture } from '../../../../component-fixtures/component-fixture'
import { ConfirmationDialogProvider } from '../../../dismiss/confirmation/confirmation-dialog'
import type { Repo } from '../../../../../../shared/repository/repo-types'
import type { Worktree } from '../../../../../../shared/worktree/types'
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

const root = {
  ...worktree,
  id: 'orca::/preview/orca',
  path: '/preview/orca',
  displayName: 'Review docs',
  isMainWorktree: true
}
const folder = { ...repo, kind: 'folder' as const }

function keyboardFixture(git: boolean) {
  const project = git ? repo : folder
  const primary = git ? root : { ...root, branch: '' }
  return defineFixture({
    width: 660,
    store: { repos: [project], worktreesByRepo: { [repo.id]: [primary] } },
    render: () => (
      <ConfirmationDialogProvider>
        <div className="h-[510px] bg-background p-4 text-foreground">
          <WorktreeContextMenu worktree={primary}>
            <div className="text-sm">{primary.displayName}</div>
          </WorktreeContextMenu>
        </div>
      </ConfirmationDialogProvider>
    ),
    interact: async (frame) => {
      await setRendererUiLanguage('en')
      const doc = frame.ownerDocument
      const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms))
      frame.querySelector('[data-worktree-context-menu-scope]')?.dispatchEvent(
        new MouseEvent('contextmenu', {
          bubbles: true,
          cancelable: true,
          clientX: 16,
          clientY: 62
        })
      )
      for (let tick = 0; tick < 100 && !doc.querySelector('[role="menuitem"]'); tick++)
        await wait(40)
      await wait(200)
      const item = (label: string) =>
        Array.from(doc.querySelectorAll<HTMLElement>('[role="menuitem"]')).find(
          (el) => el.textContent?.trim() === label
        )
      const target = item(git ? 'Delete Worktree' : 'Remove Workspace')
      const prev = item('Mute Notifications')
      if (!target || !prev)
        throw Error(
          'Missing item in menu ' +
            Array.from(doc.querySelectorAll('[role=menuitem]'))
              .map((i) => i.textContent)
              .join(' / ')
        )
      prev.focus()
      const press = async (key: string) => {
        doc.activeElement?.dispatchEvent(
          new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
        )
        await wait(110)
      }
      await press('ArrowDown')
      if (doc.activeElement !== target)
        throw Error(
          'ArrowDown skipped the primary action and landed on ' + doc.activeElement?.textContent
        )
      await wait(80)
      if (target.getAttribute('aria-disabled') !== 'true') throw Error('Missing disabled state')
      const described = () =>
        doc.getElementById(target.getAttribute('aria-describedby') ?? '')?.textContent
      if (!described()?.includes('project header'))
        throw Error('Missing keyboard explanation ' + described())
      for (const key of ['Enter', ' ']) {
        await press(key)
        if (doc.activeElement !== target || doc.querySelector('[role="dialog"]'))
          throw Error('Activated by ' + key)
      }
      await press('ArrowUp')
      if (doc.activeElement !== prev) throw Error('ArrowUp did not leave the action')
      await press('ArrowDown')
      await wait(80)
      if (!described()?.includes('project header'))
        throw Error('Missing description after returning')
      target.click()
      await wait(80)
      if (!target.isConnected || doc.querySelector('[role="dialog"]'))
        throw Error('Unexpected activation on click')
    }
  })
}

function recovery(isMainWorktree: boolean, runtime: boolean) {
  const hostId = runtime ? 'runtime:lab' : 'ssh:demo'
  const selected = { ...worktree, hostId, isMainWorktree } as Worktree
  const other = { ...worktree, hostId: 'local', isMainWorktree: !isMainWorktree } as Worktree
  return defineFixture({
    width: 650,
    store: { repos: [repo], worktreesByRepo: { [repo.id]: [other, selected] } },
    render: () => (
      <div className="relative h-[275px] bg-background p-4 text-foreground">
        <p className="pb-2 text-sm">
          {isMainWorktree ? 'Primary checkout' : 'Child worktree'} · merged review
        </p>
        <MergedReviewActions
          isMainWorktree={isMainWorktree}
          isDeletingWorktree={false}
          onDeleteWorktree={() => {
            throw Error('Unexpected activation')
          }}
        />
        <TerminalSshReconnectOverlay
          targetId="demo"
          targetLabel="Demo host"
          status="disconnected"
          targetRemoved
          worktreeId={selected.id}
          sshOwnerEnvironmentId={runtime ? 'lab' : null}
        />
      </div>
    ),
    interact: async (frame) => {
      await setRendererUiLanguage('en')
      await new Promise((ok) => setTimeout(ok, 160))
      const buttons = Array.from(frame.querySelectorAll('button')).map((b) => [
        b.textContent?.trim(),
        b.disabled
      ])
      if (isMainWorktree) {
        if (buttons.length || !frame.textContent?.includes('project header'))
          throw Error('Primary still exposes removal actions')
      } else if (
        JSON.stringify(buttons) !==
        JSON.stringify([
          ['Delete Workspace', false],
          ['Remove workspace', false]
        ])
      )
        throw Error('Unexpected child controls ' + JSON.stringify(buttons))
    }
  })
}
export const folderKeyboard = keyboardFixture(false)
export const gitKeyboard = keyboardFixture(true)
export const sshRoot = recovery(true, false)
export const sshChild = recovery(false, false)
export const runtimeRoot = recovery(true, true)
export const runtimeChild = recovery(false, true)
