import React from 'react';
import { Handle, Position } from '@xyflow/react';

function OutcomeNode({ data, selected }) {
  const statusClass = data.status || 'info';
  const statusIcon = {
    success: '✓',
    warning: '⚠',
    error: '✕',
    info: 'i',
  }[statusClass];
  const isDimmed = data?.isDimmed;
  const isHighlighted = data?.isHighlighted;

  return (
    <div className={`decision-node outcome-node outcome-${statusClass} ${selected ? 'selected' : ''} ${isDimmed ? 'dimmed' : ''} ${isHighlighted ? 'highlighted' : ''}`}>
      <Handle type="target" position={Position.Top} />
      <div className="node-header">
        <span className={`node-icon status-${statusClass}`}>{statusIcon}</span>
        <span className="node-title">{data.label}</span>
      </div>
      {data.description && (
        <div className="node-description">{data.description}</div>
      )}
    </div>
  );
}

export default OutcomeNode;
