import React from 'react';
import { Handle, Position } from '@xyflow/react';

function StartNode({ data, selected }) {
  // Determine flag based on label content
  const getFlag = () => {
    const label = data.label?.toLowerCase() || '';
    if (label.includes('hong kong')) return '🇭🇰';
    if (label.includes('france')) return '🇫🇷';
    if (label.includes('eu') || label.includes('european')) return '🇪🇺';
    return '🌍';
  };
  const isDimmed = data?.isDimmed;
  const isHighlighted = data?.isHighlighted;

  return (
    <div className={`decision-node start-node ${selected ? 'selected' : ''} ${isDimmed ? 'dimmed' : ''} ${isHighlighted ? 'highlighted' : ''}`}>
      <div className="node-header">
        <span className="node-icon">{getFlag()}</span>
        <span className="node-title">{data.label}</span>
      </div>
      {data.description && (
        <div className="node-description">{data.description}</div>
      )}
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

export default StartNode;
