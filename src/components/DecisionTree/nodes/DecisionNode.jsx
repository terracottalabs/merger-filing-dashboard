import React from 'react';
import { Handle, Position } from '@xyflow/react';

function DecisionNode({ data, selected }) {
  const isDimmed = data?.isDimmed;
  const isHighlighted = data?.isHighlighted;

  return (
    <div className={`decision-node question-node ${selected ? 'selected' : ''} ${isDimmed ? 'dimmed' : ''} ${isHighlighted ? 'highlighted' : ''}`}>
      <Handle type="target" position={Position.Top} />
      <div className="node-header">
        <span className="node-icon">?</span>
        <span className="node-title">{data.label}</span>
      </div>
      {data.description && (
        <div className="node-description">{data.description}</div>
      )}
      {data.options && (
        <div className="node-options">
          {data.options.map((opt, i) => (
            <span key={i} className="node-option">{opt}</span>
          ))}
        </div>
      )}
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

export default DecisionNode;
