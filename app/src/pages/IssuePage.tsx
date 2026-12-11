import { useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Button } from '@astryxdesign/core/Button';
import { useStore } from '../state/store';
import { IssueDetail } from '../components/IssueDetail';

export default function IssuePage() {
  const { issueId = '' } = useParams();
  const { getIssue, persona } = useStore();
  const issue = getIssue(issueId);
  const back = persona.homeRoute;

  if (!issue) {
    return (
      <div className="page">
        <div className="panel panel-pad">
          <EmptyState title={`Issue ${issueId} not found`} description="It may have been merged into a global issue by the planner." actions={<Button label="Back to Action Queue" href="#/queue" />} />
        </div>
      </div>
    );
  }

  const editorMode = persona.id === 'P3' && issue.assignee === 'P3';
  return (
    <div className="page" style={{ maxWidth: 980 }}>
      <a className="link" href={`#${back}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
        <ArrowLeft size={14} /> Back to {persona.homeLabel}
      </a>
      <span className="eyebrow">S04 · Issue detail{editorMode ? ' · editor mode' : ''}</span>
      <div className="panel" style={{ padding: '20px 24px' }}>
        <IssueDetail issue={issue} editorMode={editorMode} />
      </div>
    </div>
  );
}
