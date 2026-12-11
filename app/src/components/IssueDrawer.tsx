import { Drawer, DrawerHeader } from '@astryxdesign/core/Drawer';
import { Layout, LayoutContent } from '@astryxdesign/core/Layout';
import { Button } from '@astryxdesign/core/Button';
import { useStore } from '../state/store';
import { IssueDetail } from './IssueDetail';

export function IssueDrawer() {
  const { drawerIssue, openIssue, getIssue, persona, demo } = useStore();
  const issue = drawerIssue ? getIssue(drawerIssue) : undefined;
  const editorMode = !!issue && persona.id === 'P3' && issue.assignee === 'P3';
  return (
    <Drawer isOpen={!!issue} onOpenChange={o => !o && openIssue(null)} label="Issue detail" width={760} hasScrim={!demo} experimental={{ isFullWidthOnMobile: true }}>
      {issue && (
        <Layout
          header={<DrawerHeader title={editorMode ? 'Task · editor mode' : 'Issue detail'} subtitle="S04 · the agent’s reasoning" onOpenChange={o => !o && openIssue(null)} endContent={<Button size="sm" variant="ghost" label="Open full page" href={`#/issues/${issue.id}`} onClick={() => openIssue(null)} />} />}
          content={<LayoutContent><IssueDetail issue={issue} editorMode={editorMode} /></LayoutContent>}
        />
      )}
    </Drawer>
  );
}
